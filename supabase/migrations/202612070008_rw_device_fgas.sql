-- M1.4 / KRA-35: RW czynnika → ładunek urządzenia, dziennik F-gaz, GWP świeży/regenerowany, korekta RW.
-- Pakiet HVACR: egzekucja tylko gdy org_package_enabled('hvacr'); rdzeń magazynu działa bez pakietu.

-- 1) Atrybut świeży / regenerowany na pozycji magazynowej (P:HVACR; puste = nie dotyczy).
alter table public.stock_items
  add column if not exists grade text not null default ''
  check (grade in ('', 'fresh', 'reclaimed'));

comment on column public.stock_items.grade is
  'HVACR: fresh=świeży, reclaimed=regenerowany; puste dla pozycji bez czynnika.';

-- 2) Korekta dokumentu magazynowego (jeden storno na oryginał).
alter table public.stock_documents
  add column if not exists corrects_id uuid references public.stock_documents(id);

create unique index if not exists stock_documents_corrects_uidx
  on public.stock_documents(corrects_id)
  where corrects_id is not null;

-- 3) Dziennik operacji F-gaz (ładunek + CO₂e) powiązany z dokumentem RW / korektą.
create table if not exists public.hvacr_fgas_journal (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null default public.org_default() references public.organizations(id),
  device_id uuid not null references public.devices(id),
  document_id uuid references public.stock_documents(id) on delete set null,
  document_number text not null default '' check (length(document_number) <= 40),
  operation text not null check (operation in ('fill', 'topup', 'other', 'correction')),
  delta_kg numeric(12, 3) not null check (delta_kg <> 0 and abs(delta_kg) <= 100000),
  charge_before numeric(12, 3) not null check (charge_before >= 0),
  charge_after numeric(12, 3) not null check (charge_after >= 0),
  refrigerant text not null check (length(refrigerant) between 1 and 40),
  gwp integer not null check (gwp between 0 and 50000),
  t_co2e_delta numeric(12, 4) not null,
  t_co2e_after numeric(12, 4) not null,
  cro_applicable boolean not null default false,
  cro_reason text not null default '' check (length(cro_reason) <= 400),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create index hvacr_fgas_journal_org_id_idx on public.hvacr_fgas_journal(org_id);
create index hvacr_fgas_journal_device_idx on public.hvacr_fgas_journal(device_id, created_at desc);
create index hvacr_fgas_journal_document_idx on public.hvacr_fgas_journal(document_id)
  where document_id is not null;

comment on table public.hvacr_fgas_journal is
  'Dziennik F-gaz: delta ładunku i CO₂e z dokumentów RW (P:HVACR).';

alter table public.hvacr_fgas_journal enable row level security;
revoke all on public.hvacr_fgas_journal from public, anon, authenticated;
grant select, insert, update, delete on public.hvacr_fgas_journal to avero_rpc;

create policy org_isolation on public.hvacr_fgas_journal as restrictive for all to public
  using (org_id = (select public.current_org_id()))
  with check (org_id = (select public.current_org_id()));
create policy rpc_access on public.hvacr_fgas_journal for all to avero_rpc using (true) with check (true);

create or replace function public.hvacr_fgas_journal_sync_org() returns trigger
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

create trigger hvacr_fgas_journal_sync_org
  before insert or update of device_id on public.hvacr_fgas_journal
  for each row execute function public.hvacr_fgas_journal_sync_org();

revoke all on function public.hvacr_fgas_journal_sync_org() from public, anon, authenticated;

-- 4) Blokada GWP > 2500 w serwisie (świeży zawsze; regenerowany do końca 2029).
create or replace function public.hvacr_gwp_service_allowed(
  p_gwp integer,
  p_grade text,
  p_as_of date default ((now() at time zone 'Europe/Warsaw')::date)
) returns boolean
language sql
immutable
set search_path = ''
as $$
  select case
    when p_gwp is null or p_gwp <= 2500 then true
    when coalesce(nullif(trim(p_grade), ''), 'fresh') = 'reclaimed'
      and p_as_of is not null
      and p_as_of <= date '2029-12-31' then true
    else false
  end;
$$;

revoke all on function public.hvacr_gwp_service_allowed(integer, text, date) from public, anon, authenticated;
grant execute on function public.hvacr_gwp_service_allowed(integer, text, date) to authenticated, avero_rpc;

create or replace function public.hvacr_assert_service_gwp(
  p_gwp integer,
  p_grade text,
  p_as_of date default ((now() at time zone 'Europe/Warsaw')::date)
) returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.hvacr_gwp_service_allowed(p_gwp, p_grade, p_as_of) then
    raise exception 'Fresh refrigerant with GWP > 2500 is banned in service; reclaimed allowed until 2029'
      using errcode = '22023';
  end if;
end;
$$;

alter function public.hvacr_assert_service_gwp(integer, text, date) owner to avero_rpc;
revoke all on function public.hvacr_assert_service_gwp(integer, text, date) from public, anon, authenticated;
grant execute on function public.hvacr_assert_service_gwp(integer, text, date) to authenticated;

-- 5) Delta ładunku z dokumentu (RW / korekta) + wpis dziennika.
create or replace function public.apply_device_fgas_delta_from_document(
  p_device_id uuid,
  p_delta_kg numeric,
  p_refrigerant text,
  p_gwp integer,
  p_document_id uuid,
  p_document_number text,
  p_operation text
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  inst_type text;
  is_natural boolean;
  prev public.hvacr_device_fgas%rowtype;
  charge_before numeric(12, 3);
  charge_after numeric(12, 3);
  hermetic boolean;
  leak_det boolean;
  t_after numeric;
  interval_m int;
  cro jsonb;
  t_delta numeric;
begin
  if not public.is_staff() then
    raise exception 'Device F-gas access denied' using errcode = '42501';
  end if;
  if not public.org_package_enabled('hvacr') then
    raise exception 'HVACR package disabled' using errcode = '42501';
  end if;
  if p_device_id is null
    or p_delta_kg is null or p_delta_kg = 0 or abs(p_delta_kg) > 100000 or p_delta_kg <> round(p_delta_kg, 3)
    or p_refrigerant is null or length(trim(p_refrigerant)) = 0 or length(trim(p_refrigerant)) > 40
    or p_gwp is null or p_gwp < 0 or p_gwp > 50000
    or p_operation is null or p_operation not in ('fill', 'topup', 'other', 'correction')
    or length(coalesce(p_document_number, '')) > 40 then
    raise exception 'Invalid F-gas delta' using errcode = '22023';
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

  select * into prev from public.hvacr_device_fgas where device_id = p_device_id;
  charge_before := coalesce(prev.charge_kg, 0);
  charge_after := charge_before + p_delta_kg;
  if charge_after < 0 then
    raise exception 'Device charge cannot go negative' using errcode = '23514';
  end if;
  hermetic := coalesce(prev.hermetic, false);
  leak_det := coalesce(prev.leak_detection, false);

  is_natural := public.hvacr_refrigerant_natural(p_refrigerant);
  t_after := public.hvacr_t_co2e(charge_after, p_gwp);
  t_delta := public.hvacr_t_co2e(abs(p_delta_kg), p_gwp) * case when p_delta_kg < 0 then -1 else 1 end;
  interval_m := public.hvacr_leak_interval_months(t_after, is_natural, leak_det);
  cro := public.hvacr_cro_eval(
    t_after,
    is_natural,
    hermetic,
    public.hvacr_installation_heat_pump(inst_type)
  );

  perform set_config('avero.fgas_apply', '1', true);

  insert into public.hvacr_device_fgas(
    device_id, refrigerant, charge_kg, gwp, hermetic, leak_detection,
    interval_months, cro_applicable, cro_reason
  ) values (
    p_device_id,
    trim(p_refrigerant),
    charge_after,
    p_gwp,
    hermetic,
    leak_det,
    interval_m,
    (cro->>'applicable')::boolean,
    coalesce(cro->>'reason', '')
  )
  on conflict (device_id) do update set
    refrigerant = excluded.refrigerant,
    charge_kg = excluded.charge_kg,
    gwp = excluded.gwp,
    interval_months = excluded.interval_months,
    cro_applicable = excluded.cro_applicable,
    cro_reason = excluded.cro_reason,
    updated_at = now();

  insert into public.hvacr_fgas_journal(
    device_id, document_id, document_number, operation, delta_kg,
    charge_before, charge_after, refrigerant, gwp, t_co2e_delta, t_co2e_after,
    cro_applicable, cro_reason, created_by
  ) values (
    p_device_id, p_document_id, coalesce(p_document_number, ''), p_operation, p_delta_kg,
    charge_before, charge_after, trim(p_refrigerant), p_gwp, t_delta, t_after,
    (cro->>'applicable')::boolean, coalesce(cro->>'reason', ''), auth.uid()
  );

  return jsonb_build_object(
    'deviceId', p_device_id,
    'deltaKg', p_delta_kg,
    'chargeBefore', charge_before,
    'chargeAfter', charge_after,
    'refrigerant', trim(p_refrigerant),
    'gwp', p_gwp,
    'tCo2eDelta', t_delta,
    'tCo2eAfter', t_after,
    'intervalMonths', interval_m,
    'croApplicable', (cro->>'applicable')::boolean,
    'croReason', cro->>'reason'
  );
end;
$$;

alter function public.apply_device_fgas_delta_from_document(uuid, numeric, text, integer, uuid, text, text) owner to avero_rpc;
revoke all on function public.apply_device_fgas_delta_from_document(uuid, numeric, text, integer, uuid, text, text)
  from public, anon, authenticated;
grant execute on function public.apply_device_fgas_delta_from_document(uuid, numeric, text, integer, uuid, text, text)
  to authenticated;

-- 6) save_stock_item + grade grade
drop function if exists public.save_stock_item(uuid, text, text, text, text, numeric, text, text, integer, text);
create function public.save_stock_item(
  p_id uuid,
  p_code text,
  p_name text,
  p_category text,
  p_unit text,
  p_min numeric,
  p_bin text,
  p_class text,
  p_gwp integer,
  p_container text,
  p_grade text default ''
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare g text := coalesce(nullif(trim(p_grade), ''), '');
begin
  if not public.can_manage_crm() then raise exception 'Office required' using errcode = '42501'; end if;
  if p_category = 'refrigerant' and g = '' then g := 'fresh'; end if;
  if p_category <> 'refrigerant' then g := ''; end if;
  if p_id is null or p_code is null or p_code !~ '^[A-Z0-9][A-Z0-9-]{0,31}$'
    or p_name is null or length(trim(p_name)) not between 1 and 160
    or p_category not in ('refrigerant', 'parts', 'materials', 'other')
    or p_unit not in ('kg', 'szt.', 'm', 'l', 'kpl')
    or p_min is null or p_min < 0
    or length(coalesce(p_bin, '')) > 20
    or length(coalesce(p_class, '')) > 20
    or length(coalesce(p_container, '')) > 40
    or (p_gwp is not null and p_gwp not between 0 and 30000)
    or g not in ('', 'fresh', 'reclaimed') then
    raise exception 'Invalid stock item' using errcode = '22023';
  end if;
  if exists(select 1 from public.stock_items where id = p_id and unit <> p_unit)
    and exists(select 1 from public.stock_moves where item_id = p_id) then
    raise exception 'Unit locked after first movement' using errcode = '22023';
  end if;
  insert into public.stock_items(
    id, code, name, category, unit, min_quantity, bin, refrigerant_class, gwp, container, grade
  ) values (
    p_id, p_code, trim(p_name), p_category, p_unit, p_min, coalesce(p_bin, ''),
    coalesce(p_class, ''), p_gwp, coalesce(p_container, ''), g
  )
  on conflict (id) do update set
    code = excluded.code,
    name = excluded.name,
    category = excluded.category,
    unit = excluded.unit,
    min_quantity = excluded.min_quantity,
    bin = excluded.bin,
    refrigerant_class = excluded.refrigerant_class,
    gwp = excluded.gwp,
    container = excluded.container,
    grade = excluded.grade;
  return p_id;
exception when unique_violation then
  raise exception 'Code already used' using errcode = '23505';
end;
$$;

alter function public.save_stock_item(uuid, text, text, text, text, numeric, text, text, integer, text, text) owner to avero_rpc;
revoke all on function public.save_stock_item(uuid, text, text, text, text, numeric, text, text, integer, text, text)
  from public, anon, authenticated;
grant execute on function public.save_stock_item(uuid, text, text, text, text, numeric, text, text, integer, text, text)
  to authenticated;

-- 7) stock_overview / stock_item_list: pole grade
create or replace function public.stock_overview() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not public.stock_is_staff() then raise exception 'Staff required' using errcode='42501';end if;
 return jsonb_build_object(
  'canManage',public.can_manage_crm(),
  'viewerId',auth.uid(),
  'locations',coalesce((select jsonb_agg(jsonb_build_object('id',l.id,'kind',l.kind,'name',l.name,'technicianId',l.technician_id,'technicianLabel',case when l.technician_id is null then null else public.crm_staff_label(l.technician_id) end,'plate',l.plate) order by l.kind desc,l.name) from public.stock_locations l where l.active),'[]'),
  'drafts',coalesce((select jsonb_agg(jsonb_build_object('id',d.id,'kind',d.kind,'payload',d.payload,'updatedAt',d.updated_at) order by d.updated_at desc) from public.stock_drafts d where d.created_by=auth.uid()),'[]'),
  'items',coalesce((select jsonb_agg(jsonb_build_object(
    'id',i.id,'code',i.code,'name',i.name,'category',i.category,'unit',i.unit,'minQuantity',i.min_quantity,'bin',i.bin,'refrigerantClass',i.refrigerant_class,'gwp',i.gwp,'container',i.container,'grade',i.grade,
    'unitLocked',exists(select 1 from public.stock_moves m where m.item_id=i.id),
    'levels',coalesce((select jsonb_object_agg(x.location_id,x.q) from(select location_id,sum(delta) q from public.stock_moves where item_id=i.id group by location_id having sum(delta)<>0) x),'{}'),
    'vehicleMins',coalesce((select jsonb_object_agg(v.location_id,v.min_quantity) from public.stock_vehicle_minimums v where v.item_id=i.id),'{}'),
    'reserved',coalesce((select sum(quantity) from public.stock_reservations r where r.item_id=i.id and r.closed_at is null),0),
    'reservations',coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'ticketId',r.ticket_id,'ticketNumber',t.ticket_number,'taskId',r.task_id,'taskNumber',k.number,'taskCustomerId',k.customer_id,'quantity',r.quantity) order by r.created_at) from public.stock_reservations r left join public.service_tickets t on t.id=r.ticket_id left join public.crm_tasks k on k.id=r.task_id where r.item_id=i.id and r.closed_at is null),'[]'),
    'lastMove',(select jsonb_build_object('at',m.created_at,'delta',m.delta) from public.stock_moves m where m.item_id=i.id order by m.created_at desc,m.id limit 1)
   ) order by i.category,i.code) from public.stock_items i where i.active),'[]'));
end;$$;
alter function public.stock_overview() owner to avero_rpc;

create or replace function public.stock_item_list(p_view text default 'all',p_search text default '',p_categories text[] default '{}',p_sort text default 'code',p_group text default 'category',p_page integer default 1) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare term text:=lower(trim(coalesce(p_search,'')));cats text[]:=array['refrigerant','parts','materials','other'];result jsonb;begin
 if not public.stock_is_staff() then raise exception 'Staff required' using errcode='42501';end if;
 if p_view is null or p_view not in('all','refrigerant','below') or length(term)>200 or p_categories is null or cardinality(p_categories)>4 or not p_categories<@cats
  or p_sort is null or p_sort not in('code','name','available','last_move') or p_group is null or p_group not in('category','none')
  or p_page is null or p_page not between 1 and 100000 then raise exception 'Invalid stock query' using errcode='22023';end if;
 with base as materialized(
  select i.*,
   coalesce((select sum(m.delta) from public.stock_moves m where m.item_id=i.id),0) on_hand,
   coalesce((select sum(r.quantity) from public.stock_reservations r where r.item_id=i.id and r.closed_at is null),0) reserved_qty,
   (select max(m.created_at) from public.stock_moves m where m.item_id=i.id) last_move_at
  from public.stock_items i where i.active
 ),counted as materialized(
  select b.*,b.on_hand-b.reserved_qty available,(b.min_quantity>0 and b.on_hand-b.reserved_qty<b.min_quantity) is_below from base b
 ),filtered as materialized(
  select c.* from counted c
  where (p_view<>'refrigerant' or c.category='refrigerant') and (p_view<>'below' or c.is_below)
   and (cardinality(p_categories)=0 or c.category=any(p_categories))
   and (term='' or strpos(lower(concat_ws(' ',c.code,c.name,c.bin,c.refrigerant_class,c.container)),term)>0)
 ),ordered as materialized(
  select f.*,row_number() over(order by
   case when p_group='category' then array_position(cats,f.category) end,
   case when p_sort='name' then lower(f.name) end,
   case when p_sort='available' then f.available end,
   case when p_sort='last_move' then f.last_move_at end desc nulls last,
   f.code,f.id) rn
  from filtered f
 )
 select jsonb_build_object(
  'total',(select count(*) from filtered),
  'summary',jsonb_build_object('all',(select count(*) from counted),'below',(select count(*) from counted where is_below)),
  'groups',case when p_group='none' then '[]'::jsonb else coalesce((select jsonb_agg(jsonb_build_object('key',g.category,'count',g.n) order by array_position(cats,g.category))
    from(select category,count(*) n from filtered group by category) g),'[]') end,
  'items',coalesce((select jsonb_agg(jsonb_build_object(
    'id',i.id,'code',i.code,'name',i.name,'category',i.category,'unit',i.unit,'minQuantity',i.min_quantity,'bin',i.bin,'refrigerantClass',i.refrigerant_class,'gwp',i.gwp,'container',i.container,'grade',i.grade,
    'unitLocked',exists(select 1 from public.stock_moves m where m.item_id=i.id),
    'levels',coalesce((select jsonb_object_agg(x.location_id,x.q) from(select location_id,sum(delta) q from public.stock_moves where item_id=i.id group by location_id having sum(delta)<>0) x),'{}'),
    'vehicleMins',coalesce((select jsonb_object_agg(v.location_id,v.min_quantity) from public.stock_vehicle_minimums v where v.item_id=i.id),'{}'),
    'reserved',coalesce((select sum(quantity) from public.stock_reservations r where r.item_id=i.id and r.closed_at is null),0),
    'reservations',coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'ticketId',r.ticket_id,'ticketNumber',t.ticket_number,'taskId',r.task_id,'taskNumber',k.number,'taskCustomerId',k.customer_id,'quantity',r.quantity) order by r.created_at) from public.stock_reservations r left join public.service_tickets t on t.id=r.ticket_id left join public.crm_tasks k on k.id=r.task_id where r.item_id=i.id and r.closed_at is null),'[]'),
    'lastMove',(select jsonb_build_object('at',m.created_at,'delta',m.delta) from public.stock_moves m where m.item_id=i.id order by m.created_at desc,m.id limit 1)
   ) order by i.rn) from ordered i where i.rn>(p_page-1)*50 and i.rn<=p_page*50),'[]')
 ) into result;
 return result;
end;$$;
alter function public.stock_item_list(text,text,text[],text,text,integer) owner to avero_rpc;
revoke all on function public.stock_item_list(text,text,text[],text,text,integer) from public,anon,authenticated;
grant execute on function public.stock_item_list(text,text,text[],text,text,integer) to authenticated;

-- 8) post_stock_document: GWP + delta F-gaz przy RW z urządzeniem
create or replace function public.post_stock_document(
  p_id uuid,
  p_kind text,
  p_from uuid,
  p_to uuid,
  p_ticket uuid,
  p_supplier text,
  p_note text,
  p_lines jsonb,
  p_customer uuid default null
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_period text := to_char(now() at time zone 'Europe/Warsaw', 'YYYY/MM');
  n integer;
  num text;
  l jsonb;
  item public.stock_items;
  q numeric;
  before numeric;
  after numeric;
  dev uuid;
  op text;
  cyl text;
  have numeric;
  mgr boolean := public.can_manage_crm();
  hvacr_on boolean := public.org_package_enabled('hvacr');
  as_of date := (now() at time zone 'Europe/Warsaw')::date;
  fgas_op text;
begin
  if not public.stock_is_staff() then raise exception 'Staff required' using errcode = '42501'; end if;
  if exists(select 1 from public.stock_documents where id = p_id) then
    return jsonb_build_object('id', p_id, 'number', (select number from public.stock_documents where id = p_id));
  end if;
  if p_id is null or p_kind not in ('PZ', 'RW', 'MM', 'WZ')
    or jsonb_typeof(p_lines) <> 'array' or jsonb_array_length(p_lines) not between 1 and 40
    or length(coalesce(p_note, '')) > 500 or length(coalesce(p_supplier, '')) > 120 then
    raise exception 'Invalid document' using errcode = '22023';
  end if;
  if p_kind in ('PZ', 'MM', 'WZ') and not mgr then raise exception 'Office required' using errcode = '42501'; end if;
  if p_kind = 'PZ' and (p_from is not null or p_to is null)
    or p_kind in ('RW', 'WZ') and (p_from is null or p_to is not null)
    or p_kind = 'RW' and p_ticket is null
    or p_kind = 'MM' and (p_from is null or p_to is null or p_from = p_to) then
    raise exception 'Invalid locations' using errcode = '22023';
  end if;
  if p_kind = 'WZ' and length(trim(coalesce(p_supplier, ''))) = 0 then
    raise exception 'Recipient required' using errcode = '22023';
  end if;
  if p_customer is not null and (p_kind <> 'WZ' or not exists(select 1 from public.customers where id = p_customer)) then
    raise exception 'Invalid customer' using errcode = '22023';
  end if;
  if p_from is not null and not exists(select 1 from public.stock_locations where id = p_from and active)
    or p_to is not null and not exists(select 1 from public.stock_locations where id = p_to and active) then
    raise exception 'Location unavailable' using errcode = '22023';
  end if;
  if p_kind = 'RW' then
    if not public.can_edit_service_ticket(p_ticket) then raise exception 'Ticket unavailable' using errcode = '42501'; end if;
    if exists(select 1 from public.service_tickets where id = p_ticket and status = 'closed') then
      raise exception 'Ticket closed' using errcode = '40001';
    end if;
    if not mgr and not exists(
      select 1 from public.stock_locations where id = p_from and kind = 'vehicle' and technician_id = auth.uid()
    ) then
      raise exception 'Own vehicle only' using errcode = '42501';
    end if;
  end if;

  perform pg_advisory_xact_lock(hashtext('stock'));
  insert into public.stock_doc_counters(kind, period, last) values (p_kind, v_period, 1)
  on conflict (kind, period) do update set last = public.stock_doc_counters.last + 1
  returning last into n;
  num := p_kind || '/' || v_period || '/' || lpad(n::text, 3, '0');
  insert into public.stock_documents(
    id, number, kind, from_location, to_location, ticket_id, supplier, note, created_by, customer_id
  ) values (
    p_id, num, p_kind, p_from, p_to, p_ticket, coalesce(trim(p_supplier), ''), coalesce(trim(p_note), ''),
    auth.uid(), p_customer
  );

  for l in select * from jsonb_array_elements(p_lines) loop
    select * into item from public.stock_items where id = (l->>'itemId')::uuid and active;
    if item.id is null then raise exception 'Item unavailable' using errcode = '22023'; end if;
    before := (l->>'massBefore')::numeric;
    after := (l->>'massAfter')::numeric;
    op := coalesce(l->>'operation', '');
    dev := (l->>'deviceId')::uuid;
    cyl := trim(coalesce(l->>'cylinder', ''));
    q := case when before is not null and after is not null then before - after else (l->>'quantity')::numeric end;
    if q is null or q <= 0 or q <> round(q, 3) or q > 100000
      or op not in ('', 'fill', 'topup', 'other')
      or (before is null) <> (after is null)
      or length(cyl) > 40 then
      raise exception 'Invalid quantity' using errcode = '22023';
    end if;

    if p_kind = 'RW' and item.category = 'refrigerant' and hvacr_on then
      perform public.hvacr_assert_service_gwp(item.gwp, item.grade, as_of);
    end if;

    if p_from is not null then
      have := public.stock_level(item.id, p_from);
      if have < q then raise exception 'Not enough stock' using errcode = '23514'; end if;
      insert into public.stock_moves(
        document_id, item_id, location_id, delta, mass_before, mass_after, operation, device_id, cylinder
      ) values (p_id, item.id, p_from, -q, before, after, op, dev, cyl);
    end if;
    if p_to is not null then
      insert into public.stock_moves(document_id, item_id, location_id, delta, cylinder)
      values (p_id, item.id, p_to, q, cyl);
    end if;

    if p_kind = 'RW' then
      update public.stock_reservations
        set closed_at = now()
        where item_id = item.id and ticket_id = p_ticket and closed_at is null;
      insert into public.service_materials(
        id, ticket_id, name, quantity, unit, document, source, net_cents, created_by
      ) values (
        gen_random_uuid(), p_ticket,
        item.name || case when cyl <> '' then ' (butla ' || cyl || ')' else '' end,
        q, item.unit, num,
        (select name from public.stock_locations where id = p_from),
        0, auth.uid()
      );

      if hvacr_on and item.category = 'refrigerant' and item.unit = 'kg' and dev is not null then
        fgas_op := case when op in ('fill', 'topup', 'other') then op else 'other' end;
        perform public.apply_device_fgas_delta_from_document(
          dev, q, item.name, coalesce(item.gwp, 0), p_id, num, fgas_op
        );
      end if;
    end if;
  end loop;

  delete from public.stock_drafts where id = p_id;
  return jsonb_build_object('id', p_id, 'number', num);
end;
$$;

alter function public.post_stock_document(uuid, text, uuid, uuid, uuid, text, text, jsonb, uuid) owner to avero_rpc;
revoke all on function public.post_stock_document(uuid, text, uuid, uuid, uuid, text, text, jsonb, uuid)
  from public, anon, authenticated;
grant execute on function public.post_stock_document(uuid, text, uuid, uuid, uuid, text, text, jsonb, uuid)
  to authenticated;

-- 9) Korekta RW: zwrot stanu, usunięcie materiałów, odwrócenie ładunku F-gaz
create or replace function public.correct_stock_document(p_original_id uuid, p_id uuid)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  orig public.stock_documents%rowtype;
  v_period text := to_char(now() at time zone 'Europe/Warsaw', 'YYYY/MM');
  n integer;
  num text;
  mv record;
  j public.hvacr_fgas_journal%rowtype;
  hvacr_on boolean := public.org_package_enabled('hvacr');
begin
  if not public.can_manage_crm() then raise exception 'Office required' using errcode = '42501'; end if;
  if p_original_id is null or p_id is null then raise exception 'Invalid correction' using errcode = '22023'; end if;
  if exists(select 1 from public.stock_documents where id = p_id) then
    return jsonb_build_object('id', p_id, 'number', (select number from public.stock_documents where id = p_id));
  end if;
  if exists(select 1 from public.stock_documents where corrects_id = p_original_id) then
    raise exception 'Document already corrected' using errcode = '40001';
  end if;

  select * into orig from public.stock_documents where id = p_original_id;
  if orig.id is null or orig.kind <> 'RW' then
    raise exception 'Only RW can be corrected' using errcode = '22023';
  end if;
  if not public.can_edit_service_ticket(orig.ticket_id) then
    raise exception 'Ticket unavailable' using errcode = '42501';
  end if;

  perform pg_advisory_xact_lock(hashtext('stock'));
  insert into public.stock_doc_counters(kind, period, last) values ('RW', v_period, 1)
  on conflict (kind, period) do update set last = public.stock_doc_counters.last + 1
  returning last into n;
  num := 'RW/' || v_period || '/' || lpad(n::text, 3, '0');

  insert into public.stock_documents(
    id, number, kind, from_location, to_location, ticket_id, supplier, note, created_by, customer_id, corrects_id
  ) values (
    p_id, num, 'RW', orig.from_location, null, orig.ticket_id, '',
    'Korekta ' || orig.number, auth.uid(), null, p_original_id
  );

  -- Zwrot stanu na lokalizację źródłową oryginału (delta dodatnia)
  for mv in
    select * from public.stock_moves
    where document_id = p_original_id and delta < 0
  loop
    insert into public.stock_moves(
      document_id, item_id, location_id, delta, mass_before, mass_after, operation, device_id, cylinder
    ) values (
      p_id, mv.item_id, mv.location_id, -mv.delta, null, null, '', mv.device_id, mv.cylinder
    );
  end loop;

  delete from public.service_materials
  where ticket_id = orig.ticket_id and document = orig.number;

  if hvacr_on then
    for j in
      select * from public.hvacr_fgas_journal
      where document_id = p_original_id
      order by created_at, id
    loop
      perform public.apply_device_fgas_delta_from_document(
        j.device_id, -j.delta_kg, j.refrigerant, j.gwp, p_id, num, 'correction'
      );
    end loop;
  end if;

  return jsonb_build_object('id', p_id, 'number', num, 'corrects', orig.number);
end;
$$;

alter function public.correct_stock_document(uuid, uuid) owner to avero_rpc;
revoke all on function public.correct_stock_document(uuid, uuid) from public, anon, authenticated;
grant execute on function public.correct_stock_document(uuid, uuid) to authenticated;
