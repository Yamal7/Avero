-- Umowy serwisowe (skupiony wycinek M1.8 / KRA-41): ryczałt, okres, SLA, objęte instalacje
-- oraz utworzenie planów przeglądów przy aktywacji. Pełna makieta (F-gaz, SMS, trasa) — później.

create table public.service_contracts (
 id uuid primary key,
 org_id uuid not null default public.org_default() references public.organizations(id),
 contract_number bigint not null,
 customer_id uuid not null references public.customers(id),
 title text not null check(length(trim(title)) between 1 and 160),
 status text not null default 'draft' check(status in ('draft','active','cancelled','expired')),
 starts_on date not null check(starts_on between '1900-01-01'::date and '2199-12-31'::date),
 ends_on date not null check(ends_on between '1900-01-01'::date and '2199-12-31'::date),
 annual_fee_cents integer not null check(annual_fee_cents between 0 and 999999999),
 reaction_hours integer not null check(reaction_hours between 1 and 168),
 interval_months integer not null check(interval_months between 1 and 120),
 scope_note text not null default '' check(length(scope_note)<=4000),
 version integer not null default 0 check(version>=0),
 created_by uuid not null references auth.users(id),
 created_payload jsonb not null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint service_contracts_period check(ends_on>=starts_on),
 constraint service_contracts_number_key unique(org_id,contract_number)
);
create index service_contracts_org_id_idx on public.service_contracts(org_id);
create index service_contracts_customer on public.service_contracts(customer_id,status,ends_on,id);
create index service_contracts_status on public.service_contracts(org_id,status,ends_on,contract_number);

create table public.service_contract_installations (
 org_id uuid not null default public.org_default() references public.organizations(id),
 contract_id uuid not null references public.service_contracts(id) on delete cascade,
 installation_id uuid not null references public.installations(id),
 primary key(contract_id,installation_id)
);
create index service_contract_installations_org_id_idx on public.service_contract_installations(org_id);
create index service_contract_installations_installation on public.service_contract_installations(installation_id);

alter table public.maintenance_plans
 add column contract_id uuid references public.service_contracts(id) on delete set null;
create index maintenance_plans_contract on public.maintenance_plans(contract_id) where contract_id is not null;

alter table public.service_contracts enable row level security;
alter table public.service_contract_installations enable row level security;
create policy org_isolation on public.service_contracts as restrictive for all to public
 using (org_id=(select public.current_org_id())) with check (org_id=(select public.current_org_id()));
create policy org_isolation on public.service_contract_installations as restrictive for all to public
 using (org_id=(select public.current_org_id())) with check (org_id=(select public.current_org_id()));
create policy rpc_access on public.service_contracts for all to avero_rpc using (true) with check (true);
create policy rpc_access on public.service_contract_installations for all to avero_rpc using (true) with check (true);
revoke all on public.service_contracts from public, anon, authenticated;
revoke all on public.service_contract_installations from public, anon, authenticated;

create trigger service_contracts_number before insert on public.service_contracts
 for each row execute function public.assign_org_number('contract','contract_number');
create trigger service_contracts_audit after insert or update on public.service_contracts
 for each row execute function public.audit_crm_change();

create function public.service_contract_code(p_number bigint, p_starts date) returns text
language sql immutable as $$
 select 'UM-'||extract(year from p_starts)::text||'-'||lpad(p_number::text,3,'0');
$$;
revoke all on function public.service_contract_code(bigint,date) from public, anon, authenticated;
grant execute on function public.service_contract_code(bigint,date) to authenticated, avero_rpc;

create function public.save_service_contract(p_id uuid, p_item jsonb, p_version integer default null) returns uuid
language plpgsql security definer set search_path='' as $$
declare item jsonb; existing public.service_contracts%rowtype; present boolean; install_ids uuid[]; install_id uuid;
begin
 if not public.can_manage_crm() then raise exception 'Service contract write access denied' using errcode='42501'; end if;
 if p_id is null or p_item is null or jsonb_typeof(p_item)<>'object' or p_version<0 or p_version>2147483646 then
  raise exception 'Invalid service contract' using errcode='22023'; end if;
 if (select count(*) from jsonb_object_keys(p_item))<>9
  or exists(select 1 from jsonb_object_keys(p_item) k where k not in (
   'customerId','title','startsOn','endsOn','annualFeeCents','reactionHours','intervalMonths','scopeNote','installationIds')) then
  raise exception 'Invalid service contract fields' using errcode='22023'; end if;
 if jsonb_typeof(p_item->'customerId') is distinct from 'string'
  or jsonb_typeof(p_item->'title') is distinct from 'string'
  or jsonb_typeof(p_item->'startsOn') is distinct from 'string'
  or jsonb_typeof(p_item->'endsOn') is distinct from 'string'
  or jsonb_typeof(p_item->'scopeNote') is distinct from 'string'
  or jsonb_typeof(p_item->'installationIds') is distinct from 'array'
  or exists(select 1 from unnest(array['annualFeeCents','reactionHours','intervalMonths']) k
   where jsonb_typeof(p_item->k) is distinct from 'number' or (p_item->>k)!~'^[0-9]{1,9}$') then
  raise exception 'Invalid service contract types' using errcode='22023'; end if;
 item:=p_item||jsonb_build_object('title',trim(p_item->>'title'),'scopeNote',trim(p_item->>'scopeNote'));
 if (item->>'customerId')!~'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  or length(item->>'title') not between 1 and 160
  or (item->>'startsOn')!~'^\d{4}-\d{2}-\d{2}$' or (item->>'endsOn')!~'^\d{4}-\d{2}-\d{2}$'
  or (item->>'startsOn')::date not between '1900-01-01'::date and '2199-12-31'::date
  or (item->>'endsOn')::date not between '1900-01-01'::date and '2199-12-31'::date
  or (item->>'endsOn')::date<(item->>'startsOn')::date
  or (item->>'annualFeeCents')::integer>999999999
  or (item->>'reactionHours')::integer not between 1 and 168
  or (item->>'intervalMonths')::integer not between 1 and 120
  or length(item->>'scopeNote')>4000
  or (item->>'title')~'[[:cntrl:]]' or (item->>'scopeNote')~E'[\\x01-\\x08\\x0b\\x0c\\x0e-\\x1f\\x7f]'
  or jsonb_array_length(item->'installationIds') not between 1 and 50 then
  raise exception 'Invalid service contract values' using errcode='22023'; end if;
 select array_agg(distinct x::uuid) into install_ids
 from jsonb_array_elements_text(item->'installationIds') x;
 if install_ids is null or cardinality(install_ids)<>jsonb_array_length(item->'installationIds') then
  raise exception 'Invalid installation list' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended('service-contract:'||p_id::text,0));
 select * into existing from public.service_contracts where id=p_id for update; present:=found;
 if present then
  if existing.status not in ('draft','active') then raise exception 'Contract is closed' using errcode='42501'; end if;
  if existing.customer_id<>(item->>'customerId')::uuid then raise exception 'Customer is immutable' using errcode='42501'; end if;
  if p_version is null then
   if existing.created_by=auth.uid() and existing.created_payload=item and existing.status='draft' then return p_id; end if;
   raise exception 'Request conflict' using errcode='40001';
  end if;
  if existing.version<>p_version then raise exception 'Contract changed' using errcode='40001'; end if;
 else
  if p_version is not null then raise exception 'Contract unavailable' using errcode='42501'; end if;
 end if;
 perform 1 from public.customers c where c.id=(item->>'customerId')::uuid and c.archived_at is null for share of c;
 if not found then raise exception 'Customer unavailable' using errcode='42501'; end if;
 foreach install_id in array install_ids loop
  perform 1 from public.installations i
   join public.locations l on l.id=i.location_id
   join public.customers c on c.id=l.customer_id
  where i.id=install_id and l.customer_id=(item->>'customerId')::uuid
   and i.status<>'archived' and c.archived_at is null for share of i,c;
  if not found then raise exception 'Installation unavailable' using errcode='42501'; end if;
 end loop;
 if present then
  update public.service_contracts set
   title=item->>'title',
   starts_on=(item->>'startsOn')::date,
   ends_on=(item->>'endsOn')::date,
   annual_fee_cents=(item->>'annualFeeCents')::integer,
   reaction_hours=(item->>'reactionHours')::integer,
   interval_months=(item->>'intervalMonths')::integer,
   scope_note=item->>'scopeNote',
   version=version+1,
   updated_at=now()
  where id=p_id;
  delete from public.service_contract_installations where contract_id=p_id;
 else
  insert into public.service_contracts(
   id,customer_id,title,status,starts_on,ends_on,annual_fee_cents,reaction_hours,interval_months,scope_note,created_by,created_payload)
  values(
   p_id,(item->>'customerId')::uuid,item->>'title','draft',(item->>'startsOn')::date,(item->>'endsOn')::date,
   (item->>'annualFeeCents')::integer,(item->>'reactionHours')::integer,(item->>'intervalMonths')::integer,
   item->>'scopeNote',auth.uid(),item);
 end if;
 insert into public.service_contract_installations(contract_id,installation_id)
 select p_id,x from unnest(install_ids) x;
 return p_id;
end $$;

create function public.activate_service_contract(p_id uuid, p_version integer) returns jsonb
language plpgsql security definer set search_path='' as $$
declare existing public.service_contracts%rowtype; install record; plan_id uuid; created int:=0;
begin
 if not public.can_manage_crm() then raise exception 'Service contract write access denied' using errcode='42501'; end if;
 if p_id is null or p_version is null or p_version<0 then raise exception 'Invalid activation' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended('service-contract:'||p_id::text,0));
 select * into existing from public.service_contracts where id=p_id for update;
 if not found then raise exception 'Contract unavailable' using errcode='42501'; end if;
 if existing.version<>p_version then raise exception 'Contract changed' using errcode='40001'; end if;
 if existing.status='active' then
  return jsonb_build_object('contractId',p_id,'status','active','plansCreated',0);
 end if;
 if existing.status<>'draft' then raise exception 'Contract cannot be activated' using errcode='42501'; end if;
 if not exists(select 1 from public.service_contract_installations where contract_id=p_id) then
  raise exception 'Contract needs installations' using errcode='22023'; end if;
 update public.service_contracts set status='active',version=version+1,updated_at=now() where id=p_id;
 for install in
  select sci.installation_id, i.type
  from public.service_contract_installations sci
  join public.installations i on i.id=sci.installation_id
  where sci.contract_id=p_id
 loop
  if exists(select 1 from public.maintenance_plans m where m.contract_id=p_id and m.installation_id=install.installation_id) then
   continue;
  end if;
  plan_id:=gen_random_uuid();
  insert into public.maintenance_plans(id,installation_id,title,interval_months,next_due_on,active,created_by,contract_id)
  values(
   plan_id,
   install.installation_id,
   left('Przegląd umowy · '||existing.title,160),
   existing.interval_months,
   existing.starts_on,
   true,
   auth.uid(),
   p_id);
  created:=created+1;
 end loop;
 return jsonb_build_object('contractId',p_id,'status','active','plansCreated',created);
end $$;

create function public.cancel_service_contract(p_id uuid, p_version integer) returns uuid
language plpgsql security definer set search_path='' as $$
declare existing public.service_contracts%rowtype;
begin
 if not public.can_manage_crm() then raise exception 'Service contract write access denied' using errcode='42501'; end if;
 if p_id is null or p_version is null or p_version<0 then raise exception 'Invalid cancellation' using errcode='22023'; end if;
 perform pg_advisory_xact_lock(hashtextextended('service-contract:'||p_id::text,0));
 select * into existing from public.service_contracts where id=p_id for update;
 if not found then raise exception 'Contract unavailable' using errcode='42501'; end if;
 if existing.version<>p_version then raise exception 'Contract changed' using errcode='40001'; end if;
 if existing.status='cancelled' then return p_id; end if;
 if existing.status not in ('draft','active') then raise exception 'Contract cannot be cancelled' using errcode='42501'; end if;
 update public.service_contracts set status='cancelled',version=version+1,updated_at=now() where id=p_id;
 update public.maintenance_plans set active=false,version=version+1,updated_at=now()
 where contract_id=p_id and active;
 return p_id;
end $$;

create function public.list_service_contracts(p_search text default '', p_status text default 'open', p_page integer default 1) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare today date:=(now() at time zone 'Europe/Warsaw')::date; result jsonb;
begin
 if not public.can_manage_crm() then raise exception 'Service contract access denied' using errcode='42501'; end if;
 if p_search is null or length(p_search)>200 or p_status is null
  or p_status not in ('open','draft','active','cancelled','expired','all')
  or p_page is null or p_page not between 1 and 100000 then
  raise exception 'Invalid service contract filter' using errcode='22023'; end if;
 with base as (
  select c.id,c.contract_number,c.customer_id,c.title,c.status,c.starts_on,c.ends_on,c.annual_fee_cents,
   c.reaction_hours,c.interval_months,c.scope_note,c.version,c.created_at,c.updated_at,
   cu.name as customer_name,
   public.service_contract_code(c.contract_number,c.starts_on) as code,
   case
    when c.status='active' and c.ends_on<today then 'expired'
    else c.status
   end as display_status,
   (select count(*)::int from public.service_contract_installations sci where sci.contract_id=c.id) as installation_count
  from public.service_contracts c
  join public.customers cu on cu.id=c.customer_id
  where public.can_read_internal_customer(cu.id)
   and (trim(p_search)='' or strpos(lower(concat_ws(' ',c.title,cu.name,public.service_contract_code(c.contract_number,c.starts_on),c.scope_note)),lower(trim(p_search)))>0)
 ), filtered as (
  select * from base
  where p_status='all'
   or (p_status='open' and display_status in ('draft','active'))
   or display_status=p_status
 )
 select jsonb_build_object(
  'today',today,
  'total',(select count(*) from filtered),
  'summary',jsonb_build_object(
   'draft',(select count(*) from base where display_status='draft'),
   'active',(select count(*) from base where display_status='active'),
   'expired',(select count(*) from base where display_status='expired'),
   'cancelled',(select count(*) from base where display_status='cancelled')),
  'items',coalesce((select jsonb_agg(to_jsonb(rows) order by rows.ends_on,rows.contract_number,rows.id)
   from (select * from filtered order by (display_status='cancelled'),(display_status='expired'),ends_on,contract_number,id
    limit 25 offset (p_page-1)*25) rows),'[]'::jsonb)
 ) into result;
 return result;
end $$;

create function public.get_service_contract(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare today date:=(now() at time zone 'Europe/Warsaw')::date; result jsonb;
begin
 if not public.can_manage_crm() then raise exception 'Service contract access denied' using errcode='42501'; end if;
 if p_id is null then raise exception 'Invalid contract id' using errcode='22023'; end if;
 select jsonb_build_object(
  'today',today,
  'contract',jsonb_build_object(
   'id',c.id,
   'contractNumber',c.contract_number,
   'code',public.service_contract_code(c.contract_number,c.starts_on),
   'customerId',c.customer_id,
   'customerName',cu.name,
   'title',c.title,
   'status',case when c.status='active' and c.ends_on<today then 'expired' else c.status end,
   'startsOn',c.starts_on,
   'endsOn',c.ends_on,
   'annualFeeCents',c.annual_fee_cents,
   'reactionHours',c.reaction_hours,
   'intervalMonths',c.interval_months,
   'scopeNote',c.scope_note,
   'version',c.version,
   'createdAt',c.created_at,
   'updatedAt',c.updated_at,
   'daysRemaining',case when c.ends_on>=today then (c.ends_on-today) else 0 end
  ),
  'installations',coalesce((select jsonb_agg(jsonb_build_object(
    'id',i.id,'type',i.type,'status',i.status,'address',l.address,'city',l.city
   ) order by l.city,l.address,i.type,i.id)
   from public.service_contract_installations sci
   join public.installations i on i.id=sci.installation_id
   join public.locations l on l.id=i.location_id
   where sci.contract_id=c.id),'[]'::jsonb),
  'plans',coalesce((select jsonb_agg(jsonb_build_object(
    'id',m.id,'installationId',m.installation_id,'title',m.title,'intervalMonths',m.interval_months,
    'nextDueOn',m.next_due_on,'active',m.active
   ) order by m.next_due_on,m.id)
   from public.maintenance_plans m where m.contract_id=c.id),'[]'::jsonb)
 ) into result
 from public.service_contracts c
 join public.customers cu on cu.id=c.customer_id
 where c.id=p_id and public.can_read_internal_customer(cu.id);
 if result is null then raise exception 'Contract unavailable' using errcode='42501'; end if;
 return result;
end $$;

revoke all on function public.save_service_contract(uuid,jsonb,integer) from public, anon, authenticated;
revoke all on function public.activate_service_contract(uuid,integer) from public, anon, authenticated;
revoke all on function public.cancel_service_contract(uuid,integer) from public, anon, authenticated;
revoke all on function public.list_service_contracts(text,text,integer) from public, anon, authenticated;
revoke all on function public.get_service_contract(uuid) from public, anon, authenticated;
grant execute on function public.save_service_contract(uuid,jsonb,integer) to authenticated;
grant execute on function public.activate_service_contract(uuid,integer) to authenticated;
grant execute on function public.cancel_service_contract(uuid,integer) to authenticated;
grant execute on function public.list_service_contracts(text,text,integer) to authenticated;
grant execute on function public.get_service_contract(uuid) to authenticated;
alter function public.save_service_contract(uuid,jsonb,integer) owner to avero_rpc;
alter function public.activate_service_contract(uuid,integer) owner to avero_rpc;
alter function public.cancel_service_contract(uuid,integer) owner to avero_rpc;
alter function public.list_service_contracts(text,text,integer) owner to avero_rpc;
alter function public.get_service_contract(uuid) owner to avero_rpc;
