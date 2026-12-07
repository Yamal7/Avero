-- Doradca Supabase: function_search_path_mutable na service_contract_code.
create or replace function public.service_contract_code(p_number bigint, p_starts date)
returns text
language sql
immutable
set search_path = ''
as $$
  select 'UM-' || extract(year from p_starts)::text || '-' || lpad(p_number::text, 3, '0');
$$;

revoke all on function public.service_contract_code(bigint, date) from public, anon, authenticated;
grant execute on function public.service_contract_code(bigint, date) to authenticated, avero_rpc;
