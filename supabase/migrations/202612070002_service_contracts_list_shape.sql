-- Doprecyzowanie kształtu listy umów: pola camelCase jak w get_service_contract.
create or replace function public.list_service_contracts(p_search text default '', p_status text default 'open', p_page integer default 1) returns jsonb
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
   case when c.status='active' and c.ends_on<today then 'expired' else c.status end as display_status,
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
  'items',coalesce((select jsonb_agg(jsonb_build_object(
    'id',id,'contractNumber',contract_number,'code',code,'customerId',customer_id,'customerName',customer_name,
    'title',title,'status',display_status,'startsOn',starts_on,'endsOn',ends_on,'annualFeeCents',annual_fee_cents,
    'reactionHours',reaction_hours,'intervalMonths',interval_months,'scopeNote',scope_note,'version',version,
    'installationCount',installation_count,'createdAt',created_at,'updatedAt',updated_at
   ) order by ends_on,contract_number,id)
   from (select * from filtered order by (display_status='cancelled'),(display_status='expired'),ends_on,contract_number,id
    limit 25 offset (p_page-1)*25) rows),'[]'::jsonb)
 ) into result;
 return result;
end $$;
revoke all on function public.list_service_contracts(text,text,integer) from public, anon, authenticated;
grant execute on function public.list_service_contracts(text,text,integer) to authenticated;
alter function public.list_service_contracts(text,text,integer) owner to avero_rpc;
