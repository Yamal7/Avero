begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

insert into auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,created_at,updated_at) values
('a7000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','cdev-office@test.local','x',now(),now(),now()),
('a7000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','cdev-tech@test.local','x',now(),now(),now()),
('a7000000-0000-4000-8000-000000000003','00000000-0000-0000-0000-000000000000','authenticated','authenticated','cdev-client@test.local','x',now(),now(),now());
insert into public.staff_users(user_id,role) values
('a7000000-0000-4000-8000-000000000001','office'),
('a7000000-0000-4000-8000-000000000002','technician');
insert into public.customers(id,name,email) values
('c7000000-0000-4000-8000-000000000001','CDEV A','cdev-a@example.test'),
('c7000000-0000-4000-8000-000000000002','CDEV B','cdev-b@example.test');
insert into public.customer_memberships(user_id,customer_id) values
('a7000000-0000-4000-8000-000000000003','c7000000-0000-4000-8000-000000000001');
insert into public.staff_customer_assignments(user_id,customer_id) values
('a7000000-0000-4000-8000-000000000002','c7000000-0000-4000-8000-000000000001');

insert into public.locations(id,customer_id,address,city,name) values
('d7000000-0000-4000-8000-000000000001','c7000000-0000-4000-8000-000000000001','Alpha Street','Town A','Hotel Alpha'),
('d7000000-0000-4000-8000-000000000002','c7000000-0000-4000-8000-000000000002','Beta Street','Town B','Hotel Beta');
insert into public.installations(id,location_id,type) values
('e7000000-0000-4000-8000-000000000001','d7000000-0000-4000-8000-000000000001','Klimatyzacja'),
('e7000000-0000-4000-8000-000000000002','d7000000-0000-4000-8000-000000000001','Wentylacja'),
('e7000000-0000-4000-8000-000000000003','d7000000-0000-4000-8000-000000000002','Pompa');
insert into public.devices(id,installation_id,manufacturer,model,serial_number,status) values
('f7000000-0000-4000-8000-000000000001','e7000000-0000-4000-8000-000000000001','Daikin','FTXA25','SN-ALPHA-1','ok'),
('f7000000-0000-4000-8000-000000000002','e7000000-0000-4000-8000-000000000002','Vent-Axia','S123','SN-ALPHA-2','fault'),
('f7000000-0000-4000-8000-000000000003','e7000000-0000-4000-8000-000000000003','Bosch','ABC','SN-BETA-9','off');

set local role anon;
select throws_ok($$select public.customer_device_directory('c7000000-0000-4000-8000-000000000001')$$,'42501',null,'Anonymous cannot list customer devices');
select throws_ok($$select public.customer_location_list('c7000000-0000-4000-8000-000000000001')$$,'42501',null,'Anonymous cannot list customer locations');

set local role authenticated;
select set_config('request.jwt.claim.sub','a7000000-0000-4000-8000-000000000003',true);
select throws_ok($$select public.customer_device_directory('c7000000-0000-4000-8000-000000000001')$$,'42501',null,'Portal client cannot list devices of assigned customer via staff RPC');
select throws_ok($$select public.customer_device_directory('c7000000-0000-4000-8000-000000000002')$$,'42501',null,'Portal client cannot list other customer devices');

select set_config('request.jwt.claim.sub','a7000000-0000-4000-8000-000000000002',true);
select is((public.customer_device_directory('c7000000-0000-4000-8000-000000000001')->>'total')::int,2,'Technician sees assigned customer devices');
select throws_ok($$select public.customer_device_directory('c7000000-0000-4000-8000-000000000002')$$,'42501',null,'Technician cannot see unassigned customer devices');
select is((public.customer_location_list('c7000000-0000-4000-8000-000000000001')->>'total')::int,1,'Technician sees assigned customer objects');

select set_config('request.jwt.claim.sub','a7000000-0000-4000-8000-000000000001',true);
select is((public.customer_device_directory('c7000000-0000-4000-8000-000000000001','SN-ALPHA-1','all','',1)->>'total')::int,1,'Search filters devices');
select is((public.customer_device_directory('c7000000-0000-4000-8000-000000000001','','fault','',1)->'items'->0->>'status'),'fault','Status filter returns only faulty devices');
select is(jsonb_array_length(public.customer_device_directory('c7000000-0000-4000-8000-000000000001')->'groups'),1,'Grouped response has one location group for customer A');
select is((public.customer_device_directory('c7000000-0000-4000-8000-000000000002')->>'total')::int,1,'Office can list devices for another customer in the org');
select is((public.customer_location_list('c7000000-0000-4000-8000-000000000001')->'items'->0->>'code'),'OB-0001','Location list exposes OB code');

select lives_ok($$select public.save_service_contract(
 '77000000-0000-4000-8000-000000000001',
 '{"customerId":"c7000000-0000-4000-8000-000000000001","title":"Alert contract","startsOn":"2026-01-01","endsOn":"2026-12-20","annualFeeCents":1000,"reactionHours":4,"intervalMonths":12,"scopeNote":"","installationIds":["e7000000-0000-4000-8000-000000000001"]}'::jsonb,
 null)$$,'Office can create contract for expiring alert');
select is(public.activate_service_contract('77000000-0000-4000-8000-000000000001',0)->>'contractId','77000000-0000-4000-8000-000000000001','Activation works');
select ok((public.customer_contract_expiring('c7000000-0000-4000-8000-000000000001')->>'daysRemaining')::int <= 60,'Expiring helper returns active contract within 60 days');
select is((public.list_service_contracts('','all',1,'c7000000-0000-4000-8000-000000000001')->>'total')::int,1,'Customer filter on contracts returns one row');
select is((public.list_service_contracts('','all',1,'c7000000-0000-4000-8000-000000000002')->>'total')::int,0,'Customer filter excludes other customers');

select set_config('request.jwt.claim.sub','a7000000-0000-4000-8000-000000000002',true);
select is(public.customer_contract_expiring('c7000000-0000-4000-8000-000000000001'),null,'Technician does not receive expiring contract alert payload');

select * from finish();
rollback;