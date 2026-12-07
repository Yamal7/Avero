-- M1.4 / KRA-35: RW → ładunek, GWP, korekta, dziennik.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

insert into auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,created_at,updated_at)
select ('a5600000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid,'00000000-0000-0000-0000-000000000000','authenticated','authenticated','rwfgas-'||n||'@test.local','x',now(),now(),now()
from generate_series(1,2) n;
insert into public.org_members(org_id,user_id,role) values
 ('0a000000-0000-4000-8000-000000000001','a5600000-0000-4000-8000-000000000001','office'),
 ('0a000000-0000-4000-8000-000000000001','a5600000-0000-4000-8000-000000000002','technician');
insert into public.org_active(user_id,org_id) values
 ('a5600000-0000-4000-8000-000000000001','0a000000-0000-4000-8000-000000000001'),
 ('a5600000-0000-4000-8000-000000000002','0a000000-0000-4000-8000-000000000001');

insert into public.customers(id,org_id,name) values
 ('c5600000-0000-4000-8000-000000000001','0a000000-0000-4000-8000-000000000001','RW Fgas Klient');
insert into public.staff_customer_assignments(user_id,customer_id) values
 ('a5600000-0000-4000-8000-000000000002','c5600000-0000-4000-8000-000000000001');
insert into public.locations(id,org_id,customer_id,address,city,name) values
 ('d5600000-0000-4000-8000-000000000001','0a000000-0000-4000-8000-000000000001','c5600000-0000-4000-8000-000000000001','Polna 5','Gdańsk','Obiekt RW');
insert into public.installations(id,org_id,location_id,type) values
 ('e5600000-0000-4000-8000-000000000001','0a000000-0000-4000-8000-000000000001','d5600000-0000-4000-8000-000000000001','Pompa ciepła');
insert into public.devices(id,org_id,installation_id,manufacturer,model,serial_number,status) values
 ('f5600000-0000-4000-8000-000000000001','0a000000-0000-4000-8000-000000000001','e5600000-0000-4000-8000-000000000001','Daikin','Altherma','SN-RW-1','ok');
insert into public.service_tickets(id,org_id,installation_id,customer_id,subject,description,status,assigned_to) values
 ('b5600000-0000-4000-8000-000000000001','0a000000-0000-4000-8000-000000000001','e5600000-0000-4000-8000-000000000001','c5600000-0000-4000-8000-000000000001','Uzupełnienie R32','Ubytek czynnika','in_progress','a5600000-0000-4000-8000-000000000002');

-- Helper GWP
select ok(public.hvacr_gwp_service_allowed(2500, 'fresh', '2026-06-01'::date), 'GWP 2500 świeży OK');
select ok(not public.hvacr_gwp_service_allowed(2501, 'fresh', '2026-06-01'::date), 'GWP 2501 świeży zabroniony');
select ok(public.hvacr_gwp_service_allowed(3922, 'reclaimed', '2029-12-31'::date), 'regenerowany do 2029-12-31 OK');
select ok(not public.hvacr_gwp_service_allowed(3922, 'reclaimed', '2030-01-01'::date), 'regenerowany od 2030 zabroniony');

set local role authenticated;
select set_config('request.jwt.claim.sub','a5600000-0000-4000-8000-000000000001',true);

select ok(public.org_package_enabled('hvacr'), 'Kranz ma HVACR');

select lives_ok($$select public.save_stock_item(
  '15600000-0000-4000-8000-000000000001','CZ-R404A','R404A','refrigerant','kg',1,'C-02','HFC',3922,'butla','fresh'
)$$, 'Pozycja świeża GWP 3922');
select lives_ok($$select public.save_stock_item(
  '15600000-0000-4000-8000-000000000002','CZ-R404R','R404A-R','refrigerant','kg',1,'C-03','HFC',3922,'butla','reclaimed'
)$$, 'Pozycja regenerowana GWP 3922');
select lives_ok($$select public.save_stock_item(
  '15600000-0000-4000-8000-000000000003','CZ-R32X','R32','refrigerant','kg',1,'C-01','HFC',675,'butla','fresh'
)$$, 'R32 świeży');

select lives_ok($$select public.save_stock_vehicle(
  '25600000-0000-4000-8000-000000000001','a5600000-0000-4000-8000-000000000002','Pojazd RW','GD RW01'
)$$, 'Pojazd technika');

-- PZ na magazyn + MM do pojazdu
select lives_ok($$select public.post_stock_document(
  '35600000-0000-4000-8000-000000000001','PZ',null,'5e000000-0000-4000-8000-000000000001',null,'Hurt','',
  '[{"itemId":"15600000-0000-4000-8000-000000000001","quantity":5},{"itemId":"15600000-0000-4000-8000-000000000002","quantity":5},{"itemId":"15600000-0000-4000-8000-000000000003","quantity":10}]'
)$$, 'PZ czynników');
select lives_ok($$select public.post_stock_document(
  '35600000-0000-4000-8000-000000000002','MM','5e000000-0000-4000-8000-000000000001','25600000-0000-4000-8000-000000000001',null,'','',
  '[{"itemId":"15600000-0000-4000-8000-000000000001","quantity":2},{"itemId":"15600000-0000-4000-8000-000000000002","quantity":2},{"itemId":"15600000-0000-4000-8000-000000000003","quantity":5}]'
)$$, 'MM do pojazdu');

-- Biuro: świeży GWP>2500 na RW → błąd
select throws_ok($$select public.post_stock_document(
  '35600000-0000-4000-8000-000000000010','RW','25600000-0000-4000-8000-000000000001',null,'b5600000-0000-4000-8000-000000000001','','',
  '[{"itemId":"15600000-0000-4000-8000-000000000001","massBefore":10,"massAfter":9.5,"operation":"topup","deviceId":"f5600000-0000-4000-8000-000000000001"}]'
)$$, '22023', null, 'Świeży GWP>2500 zablokowany w serwisie');

-- Regenerowany GWP>2500 dozwolony (data systemowa ≤ 2029 w CI)
select lives_ok($$select public.post_stock_document(
  '35600000-0000-4000-8000-000000000011','RW','25600000-0000-4000-8000-000000000001',null,'b5600000-0000-4000-8000-000000000001','','',
  '[{"itemId":"15600000-0000-4000-8000-000000000002","massBefore":10,"massAfter":9.7,"operation":"topup","deviceId":"f5600000-0000-4000-8000-000000000001"}]'
)$$, 'Regenerowany GWP>2500 przechodzi');

set local role postgres;
select is(
  (select charge_kg from public.hvacr_device_fgas where device_id='f5600000-0000-4000-8000-000000000001'),
  0.300,
  'Ładunek po regenerowanym RW = 0,3 kg'
);

-- Technik: R32 ważenie → ładunek + dziennik
set local role authenticated;
select set_config('request.jwt.claim.sub','a5600000-0000-4000-8000-000000000002',true);
select lives_ok($$select public.post_stock_document(
  '35600000-0000-4000-8000-000000000012','RW','25600000-0000-4000-8000-000000000001',null,'b5600000-0000-4000-8000-000000000001','','',
  '[{"itemId":"15600000-0000-4000-8000-000000000003","massBefore":12.00,"massAfter":11.25,"operation":"fill","deviceId":"f5600000-0000-4000-8000-000000000001"}]'
)$$, 'Technik RW R32 z ważeniem');

set local role postgres;
select is(
  (select charge_kg from public.hvacr_device_fgas where device_id='f5600000-0000-4000-8000-000000000001'),
  1.050,
  'Ładunek po R32 = 0,3 + 0,75'
);
select is(
  (select count(*)::int from public.hvacr_fgas_journal where device_id='f5600000-0000-4000-8000-000000000001'),
  2,
  'Dziennik ma 2 wpisy'
);

set local role authenticated;
select set_config('request.jwt.claim.sub','a5600000-0000-4000-8000-000000000002',true);
select ok(
  (public.device_detail('f5600000-0000-4000-8000-000000000001')->'fgas'->>'chargeKg')::numeric = 1.050,
  'device_detail pokazuje zaktualizowany ładunek'
);

-- Korekta RW R32 (biuro)
select set_config('request.jwt.claim.sub','a5600000-0000-4000-8000-000000000001',true);
select lives_ok($$select public.correct_stock_document(
  '35600000-0000-4000-8000-000000000012','35600000-0000-4000-8000-000000000013'
)$$, 'Korekta RW R32');

set local role postgres;
select is(
  (select charge_kg from public.hvacr_device_fgas where device_id='f5600000-0000-4000-8000-000000000001'),
  0.300,
  'Po korekcie ładunek wraca do 0,3 kg'
);
select is(
  public.stock_level('15600000-0000-4000-8000-000000000003','25600000-0000-4000-8000-000000000001'),
  5.000,
  'Po korekcie stan w pojeździe przywrócony (5 kg)'
);
select is(
  (select count(*)::int from public.service_materials
   where ticket_id='b5600000-0000-4000-8000-000000000001'
     and document=(select number from public.stock_documents where id='35600000-0000-4000-8000-000000000012')),
  0,
  'Materiały oryginalnego RW usunięte'
);
set local role authenticated;
select set_config('request.jwt.claim.sub','a5600000-0000-4000-8000-000000000001',true);

select throws_ok($$select public.correct_stock_document(
  '35600000-0000-4000-8000-000000000012','35600000-0000-4000-8000-000000000099'
)$$, '40001', null, 'Druga korekta tego samego RW odrzucona');

-- Idempotencja korekty po id (numer z RPC, bez bezpośredniego SELECT na stock_documents)
select is(
  public.correct_stock_document(
    '35600000-0000-4000-8000-000000000012','35600000-0000-4000-8000-000000000013'
  )->>'id',
  '35600000-0000-4000-8000-000000000013',
  'Ponowienie korekty z tym samym id jest idempotentne'
);

select * from finish();
rollback;
