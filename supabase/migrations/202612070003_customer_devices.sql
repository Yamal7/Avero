-- M1.2 (KRA-64): stan urządzenia, katalog urządzeń klienta, lokalizacje na karcie firmy,
-- filtrowanie umów po kliencie oraz alert o wygasającej umowie.

alter table public.devices
  add column if not exists status text not null default 'ok'
    check (status = any (array['ok', 'fault', 'off']::text[]));

comment on column public.devices.status is 'Stan eksploatacji: ok=sprawne, fault=awaria, off=wyłączone.';

create or replace function public.customer_location_list(p_customer uuid, p_page integer default 1) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.assert_customer_workspace(p_customer);
  if p_page is null or p_page not between 1 and 100000 then
    raise exception 'Invalid page' using errcode = '22023';
  end if;
  return jsonb_build_object(
    'total', (select count(*)::int from public.locations l where l.customer_id = p_customer),
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', x.id,
        'number', x.object_number,
        'code', 'OB-' || lpad(x.object_number::text, 4, '0'),
        'name', x.name,
        'kind', x.kind,
        'address', x.address,
        'city', x.city,
        'postalCode', x.postal_code,
        'installationCount', x.installation_count,
        'deviceCount', x.device_count,
        'archivedAt', x.archived_at
      ) order by x.object_number, x.id)
      from (
        select
          l.id,
          l.object_number,
          l.name,
          l.kind,
          l.address,
          l.city,
          l.postal_code,
          l.archived_at,
          (select count(*)::int from public.installations i where i.location_id = l.id) as installation_count,
          (select count(*)::int from public.devices d
            join public.installations i on i.id = d.installation_id
            where i.location_id = l.id) as device_count
        from public.locations l
        where l.customer_id = p_customer
        order by l.object_number, l.id
        limit 50 offset (p_page - 1) * 50
      ) x
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.customer_device_directory(
  p_customer uuid,
  p_search text default '',
  p_status text default 'all',
  p_type text default '',
  p_page integer default 1
) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  page_size int := 40;
  result jsonb;
begin
  perform public.assert_customer_workspace(p_customer);
  if p_search is null or length(p_search) > 200
    or p_status is null or p_status not in ('all', 'ok', 'fault', 'off')
    or p_type is null or length(p_type) > 80
    or p_page is null or p_page not between 1 and 100000 then
    raise exception 'Invalid device directory filter' using errcode = '22023';
  end if;

  with base as (
    select
      d.id,
      d.status,
      d.manufacturer,
      d.model,
      d.serial_number,
      i.id as installation_id,
      i.type as installation_type,
      l.id as location_id,
      l.object_number,
      l.name as location_name,
      l.city as location_city,
      coalesce(nullif(upper(trim(d.model)), ''), nullif(upper(trim(left(d.serial_number, 12))), ''), '—') as device_number,
      l.object_number as sort_object,
      l.name as sort_location,
      d.created_at,
      d.id as sort_id
    from public.devices d
    join public.installations i on i.id = d.installation_id
    join public.locations l on l.id = i.location_id
    where l.customer_id = p_customer
      and (p_status = 'all' or d.status = p_status)
      and (trim(p_type) = '' or lower(i.type) = lower(trim(p_type)))
      and (
        trim(p_search) = ''
        or strpos(lower(concat_ws(
          ' ',
          d.manufacturer,
          d.model,
          d.serial_number,
          i.type,
          l.name,
          l.address,
          l.city,
          l.object_number::text
        )), lower(trim(p_search))) > 0
      )
  ),
  ordered as (
    select b.*,
      row_number() over (order by sort_object, sort_location, installation_type, sort_id) as rn
    from base b
  ),
  page as (
    select * from ordered
    where rn > (p_page - 1) * page_size and rn <= p_page * page_size
  ),
  groups as (
    select
      location_id as key,
      max('OB-' || lpad(object_number::text, 4, '0') || ' · ' || location_name) as label,
      count(*)::int as count
    from base
    group by location_id, object_number, location_name
  )
  select jsonb_build_object(
    'total', (select count(*)::int from base),
    'groups', coalesce((
      select jsonb_agg(jsonb_build_object('key', g.key, 'label', g.label, 'count', g.count) order by g.label, g.key)
      from groups g
    ), '[]'::jsonb),
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', p.id,
        'number', p.device_number,
        'manufacturer', p.manufacturer,
        'model', coalesce(p.model, ''),
        'serialNumber', coalesce(p.serial_number, ''),
        'status', p.status,
        'installationId', p.installation_id,
        'installationType', p.installation_type,
        'locationId', p.location_id,
        'locationCode', 'OB-' || lpad(p.object_number::text, 4, '0'),
        'locationName', p.location_name,
        'locationCity', p.location_city,
        'group', p.location_id
      ) order by p.rn)
      from page p
    ), '[]'::jsonb),
    'types', coalesce((
      select jsonb_agg(jsonb_build_object('type', t.installation_type, 'count', t.n) order by lower(t.installation_type))
      from (
        select installation_type, count(*)::int as n
        from base
        group by installation_type
      ) t
    ), '[]'::jsonb)
  ) into result;

  return result;
end;
$$;

create or replace function public.customer_contract_expiring(p_customer uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Europe/Warsaw')::date;
  horizon date := today + 60;
begin
  perform public.assert_customer_workspace(p_customer);
  if not public.can_manage_crm() then
    return null;
  end if;
  return (
    select jsonb_build_object(
      'id', c.id,
      'code', public.service_contract_code(c.contract_number, c.starts_on),
      'title', c.title,
      'endsOn', c.ends_on,
      'daysRemaining', c.ends_on - today
    )
    from public.service_contracts c
    where c.customer_id = p_customer
      and c.status = 'active'
      and c.ends_on >= today
      and c.ends_on <= horizon
    order by c.ends_on, c.contract_number
    limit 1
  );
end;
$$;

drop function if exists public.list_service_contracts(text, text, integer);

create or replace function public.list_service_contracts(
  p_search text default '',
  p_status text default 'open',
  p_page integer default 1,
  p_customer uuid default null
) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare today date := (now() at time zone 'Europe/Warsaw')::date; result jsonb;
begin
 if not public.can_manage_crm() then raise exception 'Service contract access denied' using errcode = '42501'; end if;
 if p_search is null or length(p_search) > 200 or p_status is null
  or p_status not in ('open', 'draft', 'active', 'cancelled', 'expired', 'all')
  or p_page is null or p_page not between 1 and 100000
  or (p_customer is not null and not public.can_read_internal_customer(p_customer)) then
  raise exception 'Invalid service contract filter' using errcode = '22023'; end if;
 with base as (
  select c.id, c.contract_number, c.customer_id, c.title, c.status, c.starts_on, c.ends_on, c.annual_fee_cents,
   c.reaction_hours, c.interval_months, c.scope_note, c.version, c.created_at, c.updated_at,
   cu.name as customer_name,
   public.service_contract_code(c.contract_number, c.starts_on) as code,
   case when c.status = 'active' and c.ends_on < today then 'expired' else c.status end as display_status,
   (select count(*)::int from public.service_contract_installations sci where sci.contract_id = c.id) as installation_count
  from public.service_contracts c
  join public.customers cu on cu.id = c.customer_id
  where public.can_read_internal_customer(cu.id)
   and (p_customer is null or c.customer_id = p_customer)
   and (trim(p_search) = '' or strpos(lower(concat_ws(' ', c.title, cu.name, public.service_contract_code(c.contract_number, c.starts_on), c.scope_note)), lower(trim(p_search))) > 0)
 ), filtered as (
  select * from base
  where p_status = 'all'
   or (p_status = 'open' and display_status in ('draft', 'active'))
   or display_status = p_status
 )
 select jsonb_build_object(
  'today', today,
  'total', (select count(*) from filtered),
  'summary', jsonb_build_object(
   'draft', (select count(*) from base where display_status = 'draft'),
   'active', (select count(*) from base where display_status = 'active'),
   'expired', (select count(*) from base where display_status = 'expired'),
   'cancelled', (select count(*) from base where display_status = 'cancelled')),
  'items', coalesce((select jsonb_agg(jsonb_build_object(
    'id', id, 'contractNumber', contract_number, 'code', code, 'customerId', customer_id, 'customerName', customer_name,
    'title', title, 'status', display_status, 'startsOn', starts_on, 'endsOn', ends_on, 'annualFeeCents', annual_fee_cents,
    'reactionHours', reaction_hours, 'intervalMonths', interval_months, 'scopeNote', scope_note, 'version', version,
    'installationCount', installation_count, 'createdAt', created_at, 'updatedAt', updated_at
   ) order by ends_on, contract_number, id)
   from (select * from filtered order by (display_status = 'cancelled'), (display_status = 'expired'), ends_on, contract_number, id
    limit 25 offset (p_page - 1) * 25) rows), '[]'::jsonb)
 ) into result;
 return result;
end;
$$;

comment on function public.customer_location_list(uuid, integer) is 'Obiekty (locations) przypisane do klienta na karcie firmy.';
comment on function public.customer_device_directory(uuid, text, text, text, integer) is 'Urządzenia klienta pogrupowane po obiekcie — karta firmy M1.2.';
comment on function public.customer_contract_expiring(uuid) is 'Aktywna umowa kończąca się w 60 dni — alert na Przeglądzie.';

alter function public.customer_location_list(uuid, integer) owner to avero_rpc;
alter function public.customer_device_directory(uuid, text, text, text, integer) owner to avero_rpc;
alter function public.customer_contract_expiring(uuid) owner to avero_rpc;
alter function public.list_service_contracts(text, text, integer, uuid) owner to avero_rpc;

revoke all on function public.customer_location_list(uuid, integer) from public, anon, authenticated;
revoke all on function public.customer_device_directory(uuid, text, text, text, integer) from public, anon, authenticated;
revoke all on function public.customer_contract_expiring(uuid) from public, anon, authenticated;
revoke all on function public.list_service_contracts(text, text, integer, uuid) from public, anon, authenticated;

grant execute on function public.customer_location_list(uuid, integer) to authenticated;
grant execute on function public.customer_device_directory(uuid, text, text, text, integer) to authenticated;
grant execute on function public.customer_contract_expiring(uuid) to authenticated;
grant execute on function public.list_service_contracts(text, text, integer, uuid) to authenticated;