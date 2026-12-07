begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

insert into auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,created_at,updated_at) values
('a8000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','fgas-office@test.local','x',now(),now(),now()),
('a8000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','fgas-office-b@test.local','x',now(),now(),now());
insert into public.organizations(id,name) values
('0a000000-0000-4000-8000-000000000099','FGAS Test B');
-- org_members (nie staff_users — widok i tak wstawia do Kranz i koliduje z PK)
insert into public.org_members(org_id,user_id,role) values
('0a000000-0000-4000-8000-000000000001','a8000000-0000-4000-8000-000000000001','office'),
('0a000000-0000-4000-8000-000000000099','a8000000-0000-4000-8000-000000000002','office');
insert into public.org_active(user_id,org_id) values
('a8000000-0000-4000-8000-000000000001','0a000000-0000-4000-8000-000000000001'),
('a8000000-0000-4000-8000-000000000002','0a000000-0000-4000-8000-000000000099');

insert into public.customers(id,org_id,name,email) values
('c8000000-0000-4000-8000-000000000001','0a000000-0000-4000-8000-000000000001','FGAS Kranz','a@fgas.test'),
('c8000000-0000-4000-8000-000000000002','0a000000-0000-4000-8000-000000000099','FGAS B','b@fgas.test');
insert into public.locations(id,org_id,customer_id,address,city,name) values
('d8000000-0000-4000-8000-000000000001','0a000000-0000-4000-8000-000000000001','c8000000-0000-4000-8000-000000000001','Ulica 1','Gdańsk','Obiekt A'),
('d8000000-0000-4000-8000-000000000002','0a000000-0000-4000-8000-000000000099','c8000000-0000-4000-8000-000000000002','Ulica 2','Gdynia','Obiekt B');
insert into public.installations(id,org_id,location_id,type) values
('e8000000-0000-4000-8000-000000000001','0a000000-0000-4000-8000-000000000001','d8000000-0000-4000-8000-000000000001','Pompa ciepła'),
('e8000000-0000-4000-8000-000000000002','0a000000-0000-4000-8000-000000000099','d8000000-0000-4000-8000-000000000002','Klimatyzacja');
insert into public.devices(id,org_id,installation_id,manufacturer,serial_number,status) values
('f8000000-0000-4000-8000-000000000001','0a000000-0000-4000-8000-000000000001','e8000000-0000-4000-8000-000000000001','Daikin','SN-FGAS-1','ok'),
('f8000000-0000-4000-8000-000000000002','0a000000-0000-4000-8000-000000000099','e8000000-0000-4000-8000-000000000002','Other','SN-B','ok');

-- Helper progi
select is(public.hvacr_leak_interval_months(4.99, false, false), null::int, '4.99 t → nie dotyczy');
select is(public.hvacr_leak_interval_months(5, false, false), 12, '5 t → 12 mies.');
select is(public.hvacr_leak_interval_months(50, false, false), 6, '50 t → 6 mies.');
select is(public.hvacr_leak_interval_months(500, false, false), 3, '500 t → 3 mies.');
select is(public.hvacr_leak_interval_months(10, false, true), 24, 'leak detection podwaja 12 → 24');
select ok(public.hvacr_refrigerant_natural('R290'), 'R290 naturalny');
select ok(public.hvacr_leak_interval_months(public.hvacr_t_co2e(1, 3000), true, false) is null, 'naturalny → brak interwału');

set local role authenticated;
select set_config('request.jwt.claim.sub','a8000000-0000-4000-8000-000000000001',true);

select ok(public.org_package_enabled('hvacr'), 'Kranz ma pakiet HVACR');

select is(
  (public.apply_device_fgas_from_document(
    'f8000000-0000-4000-8000-000000000001','R32',7.5,675,false,false,null
  )->>'intervalMonths')::int,
  12,
  '7.5 kg R32 → ~5 t CO₂e → kontrola co 12 mies.'
);

select ok(
  (public.device_detail('f8000000-0000-4000-8000-000000000001')->'fgas') is not null,
  'device_detail zawiera fgas przy włączonym pakiecie'
);
select is(
  public.device_detail('f8000000-0000-4000-8000-000000000001')->'fgas'->>'refrigerant',
  'R32',
  'fgas refrigerant z dokumentu'
);

set local role postgres;
-- apply_device_fgas_from_document ustawia avero.fgas_apply=1 lokalnie w transakcji — wyczyść przed testem guarda
select set_config('avero.fgas_apply', '', true);
select throws_ok(
  $$update public.hvacr_device_fgas set charge_kg = 99 where device_id = 'f8000000-0000-4000-8000-000000000001'$$,
  '42501',
  null,
  'Bezpośredni UPDATE ładunku odrzucony przez wyzwalacz'
);
select throws_ok(
  $$update public.hvacr_device_fgas set next_due = current_date + 30 where device_id = 'f8000000-0000-4000-8000-000000000001'$$,
  '42501',
  null,
  'Bezpośredni UPDATE next_due odrzucony przez wyzwalacz'
);
set local role authenticated;
select set_config('request.jwt.claim.sub','a8000000-0000-4000-8000-000000000001',true);

-- Firma B bez pakietu: brak fgas w device_detail
select set_config('request.jwt.claim.sub','a8000000-0000-4000-8000-000000000002',true);
select public.set_active_org('0a000000-0000-4000-8000-000000000099');
select ok(not public.org_package_enabled('hvacr'), 'Firma B bez HVACR');
-- jsonb_build_object z SQL NULL daje JSON null → porównuj przez ->>
select is(
  public.device_detail('f8000000-0000-4000-8000-000000000002')->>'fgas',
  null,
  'device_detail ukrywa fgas gdy pakiet wyłączony'
);

select throws_ok(
  $$select public.device_detail('f8000000-0000-4000-8000-000000000001')$$,
  '42501',
  null,
  'Izolacja: firma B nie widzi urządzenia Kranz'
);

select throws_ok(
  $$select count(*) from public.hvacr_device_fgas$$,
  '42501',
  null,
  'authenticated nie czyta hvacr_device_fgas bezpośrednio'
);

select * from finish();
rollback;