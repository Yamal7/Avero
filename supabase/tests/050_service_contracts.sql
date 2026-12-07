begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

insert into auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,created_at,updated_at) values
('a6000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','contracts-office@test.local','x',now(),now(),now()),
('a6000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','contracts-tech@test.local','x',now(),now(),now()),
('a6000000-0000-4000-8000-000000000003','00000000-0000-0000-0000-000000000000','authenticated','authenticated','contracts-client@test.local','x',now(),now(),now());
insert into public.staff_users(user_id,role) values
('a6000000-0000-4000-8000-000000000001','office'),
('a6000000-0000-4000-8000-000000000002','technician');
insert into public.customers(id,name,email) values
('c6000000-0000-4000-8000-000000000001','CONTRACT A','a-contracts@example.test'),
('c6000000-0000-4000-8000-000000000002','CONTRACT B','b-contracts@example.test');
insert into public.customer_memberships(user_id,customer_id) values
('a6000000-0000-4000-8000-000000000003','c6000000-0000-4000-8000-000000000001');
insert into public.staff_customer_assignments(user_id,customer_id) values
('a6000000-0000-4000-8000-000000000002','c6000000-0000-4000-8000-000000000001');
insert into public.locations(id,customer_id,address,city) values
('d6000000-0000-4000-8000-000000000001','c6000000-0000-4000-8000-000000000001','Contract Street','Town A'),
('d6000000-0000-4000-8000-000000000002','c6000000-0000-4000-8000-000000000002','Other Street','Town B');
insert into public.installations(id,location_id,type) values
('e6000000-0000-4000-8000-000000000001','d6000000-0000-4000-8000-000000000001','Pump Contract A'),
('e6000000-0000-4000-8000-000000000002','d6000000-0000-4000-8000-000000000001','AC Contract A'),
('e6000000-0000-4000-8000-000000000003','d6000000-0000-4000-8000-000000000002','Pump Contract B');

set local role anon;
select throws_ok($$select public.list_service_contracts()$$,'42501',null,'Anonymous cannot list contracts');
set local role authenticated;
select set_config('request.jwt.claim.sub','a6000000-0000-4000-8000-000000000003',true);
select throws_ok($$select public.list_service_contracts()$$,'42501',null,'Portal client cannot list contracts');
select set_config('request.jwt.claim.sub','a6000000-0000-4000-8000-000000000002',true);
select throws_ok($$select public.list_service_contracts()$$,'42501',null,'Technician without CRM manage cannot list contracts');

select set_config('request.jwt.claim.sub','a6000000-0000-4000-8000-000000000001',true);
select lives_ok($$select public.save_service_contract(
 '66000000-0000-4000-8000-000000000001',
 '{"customerId":"c6000000-0000-4000-8000-000000000001","title":"Pakiet przeglądów","startsOn":"2026-01-01","endsOn":"2026-12-31","annualFeeCents":59000,"reactionHours":4,"intervalMonths":12,"scopeNote":"Ryczałt + SLA","installationIds":["e6000000-0000-4000-8000-000000000001","e6000000-0000-4000-8000-000000000002"]}'::jsonb,
 null)$$,'Office creates a draft contract');
select is(public.save_service_contract(
 '66000000-0000-4000-8000-000000000001',
 '{"customerId":"c6000000-0000-4000-8000-000000000001","title":"Pakiet przeglądów","startsOn":"2026-01-01","endsOn":"2026-12-31","annualFeeCents":59000,"reactionHours":4,"intervalMonths":12,"scopeNote":"Ryczałt + SLA","installationIds":["e6000000-0000-4000-8000-000000000001","e6000000-0000-4000-8000-000000000002"]}'::jsonb,
 null)::text,'66000000-0000-4000-8000-000000000001','Retry of the same draft is idempotent');

select throws_ok($$select public.save_service_contract(
 '66000000-0000-4000-8000-000000000002',
 '{"customerId":"c6000000-0000-4000-8000-000000000001","title":"Zła instalacja","startsOn":"2026-01-01","endsOn":"2026-12-31","annualFeeCents":100,"reactionHours":4,"intervalMonths":12,"scopeNote":"","installationIds":["e6000000-0000-4000-8000-000000000003"]}'::jsonb,
 null)$$,'42501',null,'Installations must belong to the selected customer');

select is(public.get_service_contract('66000000-0000-4000-8000-000000000001')->'contract'->>'status','draft','New contract starts as draft');
select ok((public.get_service_contract('66000000-0000-4000-8000-000000000001')->'contract'->>'code') ~ '^UM-2026-[0-9]{3}$','Contract code uses UM-year-counter');
select is(jsonb_array_length(public.get_service_contract('66000000-0000-4000-8000-000000000001')->'installations'),2,'Draft stores covered installations');

select is((public.activate_service_contract('66000000-0000-4000-8000-000000000001',0)->>'plansCreated')::int,2,'Activation creates one plan per installation');
select is(public.get_service_contract('66000000-0000-4000-8000-000000000001')->'contract'->>'status','active','Activation flips status');
select is(jsonb_array_length(public.get_service_contract('66000000-0000-4000-8000-000000000001')->'plans'),2,'Linked maintenance plans are visible on detail');
select is((select count(*)::int from jsonb_array_elements(public.get_service_contract('66000000-0000-4000-8000-000000000001')->'plans') p where (p->>'active')::boolean),2,'Linked maintenance plans stay active');
select is((public.activate_service_contract('66000000-0000-4000-8000-000000000001',1)->>'plansCreated')::int,0,'Repeat activation does not duplicate plans');

select is((select (public.list_service_contracts('','active',1)->'total')::int),1,'Active filter finds the contract');
select is((public.list_service_contracts('Pakiet','open',1)->'items'->0->>'code'),
 public.get_service_contract('66000000-0000-4000-8000-000000000001')->'contract'->>'code',
 'Search finds the contract by title');

select is(public.cancel_service_contract('66000000-0000-4000-8000-000000000001',1)::text,'66000000-0000-4000-8000-000000000001','Office can cancel an active contract');
select is(public.get_service_contract('66000000-0000-4000-8000-000000000001')->'contract'->>'status','cancelled','Cancellation flips status');
select is((select count(*)::int from jsonb_array_elements(public.get_service_contract('66000000-0000-4000-8000-000000000001')->'plans') p where (p->>'active')::boolean),0,'Cancellation pauses linked plans');

select ok(not has_table_privilege('authenticated','public.service_contracts','select,insert,update,delete'),
 'authenticated has no direct table access to service_contracts');
select ok(not has_table_privilege('authenticated','public.service_contract_installations','select,insert,update,delete'),
 'authenticated has no direct table access to service_contract_installations');

select * from finish();
rollback;
