-- M1.3 (KRA-34): karta urządzenia — dane F-gaz / CRO (pakiet HVACR), device_detail, pola zablokowane.

-- Opcjonalny numer UR-n w obrębie firmy.
alter table public.devices
  add column if not exists device_number bigint;

with numbered as (
  select id, org_id,
    row_number() over (partition by org_id order by created_at, id) as n
  from public.devices
)
update public.devices d
set device_number = numbered.n
from numbered
where d.id = numbered.id and d.device_number is null;

insert into public.org_doc_counters(org_id, kind, period, last)
select org_id, 'device', '', coalesce(max(device_number), 0)
from public.devices
group by org_id
on conflict (org_id, kind, period) do update
set last = greatest(public.org_doc_counters.last, excluded.last);

create trigger devices_device_number
  before insert on public.devices
  for each row execute function public.assign_org_number('device', 'device_number');

alter table public.devices
  drop constraint if exists devices_device_number_key,
  add constraint devices_device_number_key unique (org_id, device_number);

comment on column public.devices.device_number is 'Numer urządzenia UR-n w firmie (opcjonalny przy imporcie — wyzwalacz nadaje przy INSERT).';

-- Funkcje pomocnicze F-gaz (pakiet HVACR, ale w schemacie public do testów SQL).
create or replace function public.hvacr_refrigerant_natural(p_refrigerant text)
returns boolean
language sql
immutable
parallel safe
set search_path = ''
as $$
  select upper(trim(regexp_replace(coalesce(p_refrigerant, ''), '^R', 'R', 'i'))) in ('R290', 'R600A', 'R744', 'R717');
$$;

create or replace function public.hvacr_t_co2e(p_charge_kg numeric, p_gwp int)
returns numeric
language sql
immutable
parallel safe
set search_path = ''
as $$
  select case
    when p_charge_kg is null or p_gwp is null or p_charge_kg <= 0 or p_gwp <= 0 then 0::numeric
    else round(p_charge_kg * p_gwp / 1000.0, 4)
  end;
$$;

create or replace function public.hvacr_leak_interval_months(
  p_t_co2e numeric,
  p_natural boolean,
  p_leak_detection boolean
)
returns int
language plpgsql
immutable
parallel safe
set search_path = ''
as $$
declare base int;
begin
  if p_natural or p_t_co2e is null or p_t_co2e < 5 then
    return null;
  end if;
  if p_t_co2e < 50 then
    base := 12;
  elsif p_t_co2e < 500 then
    base := 6;
  else
    base := 3;
  end if;
  if coalesce(p_leak_detection, false) then
    base := base * 2;
  end if;
  return base;
end;
$$;

create or replace function public.hvacr_installation_heat_pump(p_installation_type text)
returns boolean
language sql
immutable
parallel safe
set search_path = ''
as $$
  select coalesce(
    lower(trim(p_installation_type)) ~ '(pomp|ciepł)',
    false
  );
$$;

create or replace function public.hvacr_cro_eval(
  p_t_co2e numeric,
  p_natural boolean,
  p_hermetic boolean,
  p_heat_pump boolean
)
returns jsonb
language plpgsql
immutable
parallel safe
set search_path = ''
as $$
declare threshold numeric;
begin
  if p_natural then
    return jsonb_build_object(
      'applicable', false,
      'reason', 'Czynnik naturalny — rejestracja w CRO nie dotyczy.'
    );
  end if;
  if not coalesce(p_heat_pump, false) then
    return jsonb_build_object(
      'applicable', false,
      'reason', 'CRO dotyczy głównie pomp ciepła — dla tej instalacji nie wymaga rejestracji.'
    );
  end if;
  threshold := case when coalesce(p_hermetic, false) then 10 else 5 end;
  if p_t_co2e is null or p_t_co2e < threshold then
    return jsonb_build_object(
      'applicable', false,
      'reason',
        case
          when coalesce(p_hermetic, false)
            then format('Poniżej %s t CO₂e dla monobloku hermetycznego — CRO nie dotyczy.', threshold)
          else format('Poniżej %s t CO₂e dla pompy split — CRO nie dotyczy.', threshold)
        end
    );
  end if;
  return jsonb_build_object(
    'applicable', true,
    'reason', format('Ładunek ≥ %s t CO₂e — wymagana rejestracja w Centralnym Rejestrze Operatorów.', threshold)
  );
end;
$$;

revoke all on function public.hvacr_refrigerant_natural(text) from public, anon, authenticated;
revoke all on function public.hvacr_t_co2e(numeric, int) from public, anon, authenticated;
revoke all on function public.hvacr_leak_interval_months(numeric, boolean, boolean) from public, anon, authenticated;
revoke all on function public.hvacr_installation_heat_pump(text) from public, anon, authenticated;
revoke all on function public.hvacr_cro_eval(numeric, boolean, boolean, boolean) from public, anon, authenticated;
grant execute on function public.hvacr_refrigerant_natural(text) to authenticated, avero_rpc;
grant execute on function public.hvacr_t_co2e(numeric, int) to authenticated, avero_rpc;
grant execute on function public.hvacr_leak_interval_months(numeric, boolean, boolean) to authenticated, avero_rpc;
grant execute on function public.hvacr_installation_heat_pump(text) to authenticated, avero_rpc;
grant execute on function public.hvacr_cro_eval(numeric, boolean, boolean, boolean) to authenticated, avero_rpc;

create table public.hvacr_device_fgas (
  device_id uuid primary key references public.devices(id) on delete cascade,
  org_id uuid not null default public.org_default() references public.organizations(id),
  refrigerant text not null default '' check (length(refrigerant) <= 40),
  charge_kg numeric(12, 3) not null default 0 check (charge_kg >= 0 and charge_kg <= 100000),
  gwp int not null default 0 check (gwp >= 0 and gwp <= 50000),
  hermetic boolean not null default false,
  leak_detection boolean not null default false,
  interval_months int check (interval_months is null or interval_months between 1 and 240),
  next_due date,
  cro_applicable boolean not null default false,
  cro_reason text not null default '' check (length(cro_reason) <= 500),
  updated_at timestamptz not null default now()
);

comment on table public.hvacr_device_fgas is 'Dane F-gaz urządzenia (P:HVACR). Pola ładunku zmienia wyłącznie dokument (RPC apply_device_fgas_from_document).';
create index hvacr_device_fgas_org_id_idx on public.hvacr_device_fgas(org_id);

alter table public.hvacr_device_fgas enable row level security;
revoke all on public.hvacr_device_fgas from public, anon, authenticated;
grant select, insert, update, delete on public.hvacr_device_fgas to avero_rpc;
create policy org_isolation on public.hvacr_device_fgas as restrictive for all to public
  using (org_id = (select public.current_org_id()))
  with check (org_id = (select public.current_org_id()));
create policy rpc_access on public.hvacr_device_fgas for all to avero_rpc using (true) with check (true);

create or replace function public.hvacr_device_fgas_sync_org() returns trigger
language plpgsql security definer set search_path = '' as $$
declare dev_org uuid;
begin
  select d.org_id into dev_org from public.devices d where d.id = new.device_id;
  if dev_org is null then
    raise exception 'Device unavailable' using errcode = '23503';
  end if;
  new.org_id := dev_org;
  return new;
end;
$$;

create trigger hvacr_device_fgas_sync_org
  before insert or update of device_id on public.hvacr_device_fgas
  for each row execute function public.hvacr_device_fgas_sync_org();

create or replace function public.hvacr_device_fgas_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and current_setting('avero.fgas_apply', true) is distinct from '1' then
    if old.refrigerant is distinct from new.refrigerant
      or old.charge_kg is distinct from new.charge_kg
      or old.gwp is distinct from new.gwp
      or old.interval_months is distinct from new.interval_months
      or old.hermetic is distinct from new.hermetic
      or old.leak_detection is distinct from new.leak_detection
      or old.cro_applicable is distinct from new.cro_applicable
      or old.cro_reason is distinct from new.cro_reason then
      raise exception 'Pola F-gaz zmienia wyłącznie dokument' using errcode = '42501';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger hvacr_device_fgas_guard
  before update on public.hvacr_device_fgas
  for each row execute function public.hvacr_device_fgas_guard();

create or replace function public.apply_device_fgas_from_document(
  p_device_id uuid,
  p_refrigerant text,
  p_charge_kg numeric,
  p_gwp int,
  p_hermetic boolean default false,
  p_leak_detection boolean default false,
  p_next_due date default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  inst_type text;
  is_natural boolean;
  t_co2e numeric;
  interval_m int;
  cro jsonb;
begin
  if not public.is_staff() then
    raise exception 'Device F-gas access denied' using errcode = '42501';
  end if;
  if not public.org_package_enabled('hvacr') then
    raise exception 'HVACR package disabled' using errcode = '42501';
  end if;
  if p_device_id is null
    or p_refrigerant is null or length(trim(p_refrigerant)) > 40
    or p_charge_kg is null or p_charge_kg < 0 or p_charge_kg > 100000
    or p_gwp is null or p_gwp < 0 or p_gwp > 50000 then
    raise exception 'Invalid F-gas payload' using errcode = '22023';
  end if;

  select i.type into inst_type
  from public.devices d
  join public.installations i on i.id = d.installation_id
  join public.locations l on l.id = i.location_id
  where d.id = p_device_id
    and public.can_read_internal_customer(l.customer_id);

  if inst_type is null then
    raise exception 'Device unavailable' using errcode = '42501';
  end if;

  is_natural := public.hvacr_refrigerant_natural(p_refrigerant);
  t_co2e := public.hvacr_t_co2e(p_charge_kg, p_gwp);
  interval_m := public.hvacr_leak_interval_months(t_co2e, is_natural, coalesce(p_leak_detection, false));
  cro := public.hvacr_cro_eval(
    t_co2e,
    is_natural,
    coalesce(p_hermetic, false),
    public.hvacr_installation_heat_pump(inst_type)
  );

  perform set_config('avero.fgas_apply', '1', true);

  insert into public.hvacr_device_fgas(
    device_id, refrigerant, charge_kg, gwp, hermetic, leak_detection,
    interval_months, next_due, cro_applicable, cro_reason
  ) values (
  p_device_id,
    trim(p_refrigerant),
    p_charge_kg,
    p_gwp,
    coalesce(p_hermetic, false),
    coalesce(p_leak_detection, false),
    interval_m,
    p_next_due,
    (cro->>'applicable')::boolean,
    coalesce(cro->>'reason', '')
  )
  on conflict (device_id) do update set
    refrigerant = excluded.refrigerant,
    charge_kg = excluded.charge_kg,
    gwp = excluded.gwp,
    hermetic = excluded.hermetic,
    leak_detection = excluded.leak_detection,
    interval_months = excluded.interval_months,
    next_due = coalesce(excluded.next_due, public.hvacr_device_fgas.next_due),
    cro_applicable = excluded.cro_applicable,
    cro_reason = excluded.cro_reason,
    updated_at = now();

  return jsonb_build_object(
    'deviceId', p_device_id,
    'refrigerant', trim(p_refrigerant),
    'chargeKg', p_charge_kg,
    'gwp', p_gwp,
    'tCo2e', t_co2e,
    'hermetic', coalesce(p_hermetic, false),
    'leakDetection', coalesce(p_leak_detection, false),
    'intervalMonths', interval_m,
    'nextDue', p_next_due,
    'croApplicable', (cro->>'applicable')::boolean,
    'croReason', cro->>'reason'
  );
end;
$$;

comment on function public.apply_device_fgas_from_document(uuid, text, numeric, int, boolean, boolean, date)
  is 'Zapis ładunku/czynnika z dokumentu (RW/protokół). Jedyna ścieżka zmiany pól zablokowanych.';
alter function public.apply_device_fgas_from_document(uuid, text, numeric, int, boolean, boolean, date) owner to avero_rpc;
revoke all on function public.apply_device_fgas_from_document(uuid, text, numeric, int, boolean, boolean, date) from public, anon, authenticated;
grant execute on function public.apply_device_fgas_from_document(uuid, text, numeric, int, boolean, boolean, date) to authenticated;

create or replace function public.device_detail(p_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  row record;
  fgas jsonb;
  status_label text;
begin
  if not public.is_staff() then
    raise exception 'Device access denied' using errcode = '42501';
  end if;
  if p_id is null then
    raise exception 'Invalid device' using errcode = '22023';
  end if;

  select
    d.id,
    d.device_number,
    d.manufacturer,
    d.model,
    d.serial_number,
    d.status,
    d.warranty_until,
    d.installed_on,
    i.id as installation_id,
    i.type as installation_type,
    i.installed_on as installation_installed_on,
    l.id as location_id,
    l.object_number,
    l.name as location_name,
    l.city as location_city,
    l.address as location_address,
    l.customer_id,
    c.name as customer_name
  into row
  from public.devices d
  join public.installations i on i.id = d.installation_id
  join public.locations l on l.id = i.location_id
  join public.customers c on c.id = l.customer_id
  where d.id = p_id
    and public.can_read_internal_customer(l.customer_id);

  if row.id is null then
    raise exception 'Device unavailable' using errcode = '42501';
  end if;

  status_label := case row.status
    when 'ok' then 'Sprawne'
    when 'fault' then 'Awaria'
    when 'off' then 'Wyłączone'
    else row.status
  end;

  fgas := null;
  if public.org_package_enabled('hvacr') then
    select jsonb_build_object(
      'refrigerant', coalesce(f.refrigerant, ''),
      'chargeKg', coalesce(f.charge_kg, 0),
      'gwp', coalesce(f.gwp, 0),
      'tCo2e', public.hvacr_t_co2e(coalesce(f.charge_kg, 0), coalesce(f.gwp, 0)),
      'hermetic', coalesce(f.hermetic, false),
      'leakDetection', coalesce(f.leak_detection, false),
      'intervalMonths', f.interval_months,
      'nextDue', f.next_due,
      'croApplicable', coalesce(f.cro_applicable, false),
      'croReason', coalesce(f.cro_reason, ''),
      'leakCheckApplies', f.interval_months is not null,
      'updatedAt', f.updated_at
    )
    into fgas
    from public.hvacr_device_fgas f
    where f.device_id = p_id;
    if fgas is null then
      fgas := jsonb_build_object(
        'refrigerant', '',
        'chargeKg', 0,
        'gwp', 0,
        'tCo2e', 0,
        'hermetic', false,
        'leakDetection', false,
        'intervalMonths', null,
        'nextDue', null,
        'croApplicable', false,
        'croReason', '',
        'leakCheckApplies', false,
        'updatedAt', null
      );
    end if;
  end if;

  return jsonb_build_object(
    'id', row.id,
    'number', row.device_number,
    'code', case
      when row.device_number is not null then 'UR-' || row.device_number::text
      else null
    end,
    'manufacturer', row.manufacturer,
    'model', coalesce(row.model, ''),
    'serialNumber', coalesce(row.serial_number, ''),
    'status', row.status,
    'statusLabel', status_label,
    'warrantyUntil', row.warranty_until,
    'installedOn', row.installed_on,
    'installation', jsonb_build_object(
      'id', row.installation_id,
      'type', row.installation_type,
      'installedOn', row.installation_installed_on
    ),
    'location', jsonb_build_object(
      'id', row.location_id,
      'code', 'OB-' || lpad(row.object_number::text, 4, '0'),
      'name', row.location_name,
      'city', row.location_city,
      'address', row.location_address
    ),
    'customer', jsonb_build_object(
      'id', row.customer_id,
      'name', row.customer_name
    ),
    'fgas', fgas
  );
end;
$$;

comment on function public.device_detail(uuid) is 'Karta urządzenia (rdzeń); sekcja fgas tylko przy włączonym pakiecie HVACR.';
alter function public.device_detail(uuid) owner to avero_rpc;
revoke all on function public.device_detail(uuid) from public, anon, authenticated;
grant execute on function public.device_detail(uuid) to authenticated;

-- Katalog urządzeń klienta: numer UR- zamiast skrótu z modelu.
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
      d.device_number,
      i.id as installation_id,
      i.type as installation_type,
      l.id as location_id,
      l.object_number,
      l.name as location_name,
      l.city as location_city,
      coalesce(
        case when d.device_number is not null then 'UR-' || d.device_number::text end,
        nullif(upper(trim(d.model)), ''),
        nullif(upper(trim(left(d.serial_number, 12))), ''),
        '—'
      ) as device_code,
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
          l.object_number::text,
          d.device_number::text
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
        'number', p.device_code,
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

alter function public.customer_device_directory(uuid, text, text, text, integer) owner to avero_rpc;