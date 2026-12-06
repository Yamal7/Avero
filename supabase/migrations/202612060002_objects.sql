-- M1.1 (KRA-48): Obiekty = locations z numerem OB-, nazwą, rodzajem i archiwum.
-- Istniejące lokalizacje dostają numer i nazwę z adresu (bez utraty wierszy).

alter table public.locations
  add column if not exists object_number bigint,
  add column if not exists name text,
  add column if not exists kind text not null default 'other'
    check (kind = any (array['hotel','restaurant','office','retail','residential','industrial','healthcare','other']::text[])),
  add column if not exists access_notes text not null default '',
  add column if not exists archived_at timestamptz;

-- Backfill nazwy i numeru w obrębie firmy (kolejność utworzenia).
with numbered as (
  select id, org_id,
    row_number() over (partition by org_id order by created_at, id) as n,
    coalesce(nullif(trim(name), ''), nullif(trim(address), ''), 'Obiekt') as nm
  from public.locations
)
update public.locations l
set object_number = numbered.n,
    name = numbered.nm
from numbered
where l.id = numbered.id and l.object_number is null;

alter table public.locations
  alter column object_number set not null,
  alter column name set not null;

alter table public.locations
  drop constraint if exists locations_object_number_key,
  add constraint locations_object_number_key unique (org_id, object_number);

alter table public.locations
  drop constraint if exists locations_name_check,
  add constraint locations_name_check check (length(trim(name)) between 1 and 160 and name = trim(name));

alter table public.locations
  drop constraint if exists locations_access_notes_check,
  add constraint locations_access_notes_check check (length(access_notes) <= 4000);

-- Liczniki: ostatni numer per firma.
insert into public.org_doc_counters(org_id, kind, period, last)
select org_id, 'object', '', coalesce(max(object_number), 0)
from public.locations
group by org_id
on conflict (org_id, kind, period) do update
set last = greatest(public.org_doc_counters.last, excluded.last);

create trigger locations_object_number
  before insert on public.locations
  for each row execute function public.assign_org_number('object', 'object_number');

comment on column public.locations.object_number is 'Numer obiektu OB-n w firmie.';
comment on column public.locations.name is 'Nazwa obiektu (np. Hotel Oliwski · kuchnia).';
comment on column public.locations.kind is 'Rodzaj obiektu (rdzeń).';
comment on column public.locations.access_notes is 'Dostęp: wjazd, klucze, godziny — tekst wolny do M3.x.';
comment on column public.locations.archived_at is 'Archiwum obiektu (ukrycie na liście aktywnych).';

create or replace function public.object_directory(
  p_search text default '',
  p_view text default 'all',
  p_page integer default 1,
  p_sort text default 'name',
  p_group text default 'none',
  p_kinds text[] default '{}'
) returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  result jsonb;
  page_size int := 25;
begin
  if not public.is_staff() then
    raise exception 'Objects access denied' using errcode = '42501';
  end if;
  if p_search is null or length(p_search) > 200
    or p_view is null or p_view not in ('all', 'archived')
    or p_page is null or p_page not between 1 and 100000
    or p_sort is null or p_sort not in ('name', 'customer', 'devices', 'city')
    or p_group is null or p_group not in ('none', 'kind', 'city')
    or p_kinds is null or cardinality(p_kinds) > 20
  then
    raise exception 'Invalid object filter' using errcode = '22023';
  end if;
  if exists (
    select 1 from unnest(p_kinds) k
    where k is null or k not in ('hotel','restaurant','office','retail','residential','industrial','healthcare','other')
  ) then
    raise exception 'Invalid object filter' using errcode = '22023';
  end if;

  with base as (
    select
      l.id,
      l.object_number,
      l.name,
      l.kind,
      l.address,
      l.city,
      l.postal_code,
      l.customer_id,
      c.name as customer_name,
      l.archived_at,
      (select count(*)::int from public.installations i
        join public.devices d on d.installation_id = i.id
        where i.location_id = l.id and i.status <> 'archived') as device_count,
      (select count(*)::int from public.installations i where i.location_id = l.id) as installation_count,
      (select count(*)::int from public.service_tickets t
        join public.installations i on i.id = t.installation_id
        where i.location_id = l.id and t.status <> 'closed') as open_tickets,
      case
        when p_group = 'kind' then l.kind
        when p_group = 'city' then lower(l.city)
        else ''
      end as group_key,
      case
        when p_group = 'kind' then l.kind
        when p_group = 'city' then l.city
        else null
      end as group_label
    from public.locations l
    join public.customers c on c.id = l.customer_id
    where public.can_read_internal_customer(c.id)
      and ((p_view = 'all' and l.archived_at is null) or (p_view = 'archived' and l.archived_at is not null))
      and (cardinality(p_kinds) = 0 or l.kind = any (p_kinds))
      and (
        trim(p_search) = ''
        or strpos(lower(concat_ws(' ', l.name, l.address, l.city, c.name, l.object_number::text)), lower(trim(p_search))) > 0
      )
  ),
  ordered as (
    select b.*,
      row_number() over (
        order by
          case when p_group = 'kind' then b.kind end,
          case when p_group = 'city' then lower(b.city) end,
          case when p_sort = 'name' then lower(b.name) end,
          case when p_sort = 'customer' then lower(b.customer_name) end,
          case when p_sort = 'city' then lower(b.city) end,
          case when p_sort = 'devices' then b.device_count end desc,
          b.object_number,
          b.id
      ) as rn
    from base b
  ),
  page as (
    select * from ordered where rn > (p_page - 1) * page_size and rn <= p_page * page_size
  ),
  groups as (
    select group_key as key,
      max(group_label) as label,
      count(*)::int as count
    from base
    where p_group <> 'none'
    group by group_key
  )
  select jsonb_build_object(
    'total', (select count(*)::int from base),
    'groups', case when p_group = 'none' then '[]'::jsonb else coalesce((
      select jsonb_agg(jsonb_build_object('key', g.key, 'label', g.label, 'count', g.count) order by g.label, g.key)
      from groups g
    ), '[]'::jsonb) end,
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', p.id,
        'number', p.object_number,
        'code', 'OB-' || lpad(p.object_number::text, 4, '0'),
        'name', p.name,
        'kind', p.kind,
        'address', p.address,
        'city', p.city,
        'postalCode', p.postal_code,
        'customerId', p.customer_id,
        'customerName', p.customer_name,
        'deviceCount', p.device_count,
        'installationCount', p.installation_count,
        'openTickets', p.open_tickets,
        'archivedAt', p.archived_at,
        'tCo2e', null,
        'group', case when p_group = 'none' then null else p.group_key end
      ) order by p.rn)
      from page p
    ), '[]'::jsonb)
  ) into result;
  return result;
end;
$$;

comment on function public.object_directory(text, text, integer, text, text, text[]) is 'Lista obiektów (locations) na silniku kolekcji M1.1.';
alter function public.object_directory(text, text, integer, text, text, text[]) owner to avero_rpc;
revoke all on function public.object_directory(text, text, integer, text, text, text[]) from public, anon, authenticated;
grant execute on function public.object_directory(text, text, integer, text, text, text[]) to authenticated;

create or replace function public.object_detail(p_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  loc public.locations;
  result jsonb;
begin
  if not public.is_staff() then
    raise exception 'Objects access denied' using errcode = '42501';
  end if;
  if p_id is null then
    raise exception 'Invalid object' using errcode = '22023';
  end if;
  select * into loc from public.locations where id = p_id;
  if loc.id is null or not public.can_read_internal_customer(loc.customer_id) then
    raise exception 'Object unavailable' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'id', loc.id,
    'number', loc.object_number,
    'code', 'OB-' || lpad(loc.object_number::text, 4, '0'),
    'name', loc.name,
    'kind', loc.kind,
    'address', loc.address,
    'city', loc.city,
    'postalCode', loc.postal_code,
    'accessNotes', loc.access_notes,
    'archivedAt', loc.archived_at,
    'customerId', loc.customer_id,
    'customerName', (select c.name from public.customers c where c.id = loc.customer_id),
    'tCo2e', null,
    'installations', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', i.id,
        'type', i.type,
        'status', i.status,
        'installedOn', i.installed_on,
        'devices', coalesce((
          select jsonb_agg(jsonb_build_object(
            'id', d.id,
            'manufacturer', d.manufacturer,
            'model', d.model,
            'serialNumber', d.serial_number,
            'warrantyUntil', d.warranty_until
          ) order by d.created_at, d.id)
          from public.devices d where d.installation_id = i.id
        ), '[]'::jsonb)
      ) order by i.created_at, i.id)
      from public.installations i where i.location_id = loc.id
    ), '[]'::jsonb),
    'openTickets', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', t.id,
        'number', t.ticket_number,
        'code', 'ZG-' || t.ticket_number::text,
        'subject', t.subject,
        'status', t.status,
        'priority', t.priority,
        'createdAt', t.created_at
      ) order by t.created_at desc)
      from public.service_tickets t
      join public.installations i on i.id = t.installation_id
      where i.location_id = loc.id and t.status <> 'closed'
    ), '[]'::jsonb)
  ) into result;
  return result;
end;
$$;

comment on function public.object_detail(uuid) is 'Karta obiektu z instalacjami, urządzeniami i otwartymi zgłoszeniami.';
alter function public.object_detail(uuid) owner to avero_rpc;
revoke all on function public.object_detail(uuid) from public, anon, authenticated;
grant execute on function public.object_detail(uuid) to authenticated;

-- Zapis lokalizacji z formularza CRM (address/city) nadal działa: uzupełnij nazwę z adresu.
create or replace function public.locations_default_name() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.name is null or length(trim(new.name)) = 0 then
    new.name := left(trim(new.address), 160);
  else
    new.name := trim(new.name);
  end if;
  if new.kind is null or new.kind = '' then
    new.kind := 'other';
  end if;
  if new.access_notes is null then
    new.access_notes := '';
  end if;
  return new;
end;
$$;
revoke all on function public.locations_default_name() from public, anon, authenticated;
alter function public.locations_default_name() owner to avero_rpc;
create trigger locations_default_name
  before insert or update on public.locations
  for each row execute function public.locations_default_name();
