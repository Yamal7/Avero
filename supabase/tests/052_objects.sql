-- M1.1 (KRA-48): object_directory / object_detail, numer OB, izolacja.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

insert into auth.users(id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
values
 ('a1480000-0000-4000-8000-0000000000a1', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
  'admin.a.m11@example.invalid', 'x', now(), now(), now()),
 ('a1480000-0000-4000-8000-0000000000b1', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
  'admin.b.m11@example.invalid', 'x', now(), now(), now());

insert into public.organizations(id, name) values ('0a000000-0000-4000-8000-0000000000c3', 'Firma C M11');
insert into public.org_members(org_id, user_id, role) values
 ('0a000000-0000-4000-8000-000000000001', 'a1480000-0000-4000-8000-0000000000a1', 'admin'),
 ('0a000000-0000-4000-8000-0000000000c3', 'a1480000-0000-4000-8000-0000000000b1', 'admin');
insert into public.org_active(user_id, org_id) values
 ('a1480000-0000-4000-8000-0000000000a1', '0a000000-0000-4000-8000-000000000001'),
 ('a1480000-0000-4000-8000-0000000000b1', '0a000000-0000-4000-8000-0000000000c3');

insert into public.customers(id, org_id, name, type) values
 ('c1480000-0000-4000-8000-0000000000a1', '0a000000-0000-4000-8000-000000000001', 'Klient A M11', 'company'),
 ('c1480000-0000-4000-8000-0000000000b1', '0a000000-0000-4000-8000-0000000000c3', 'Klient B M11', 'company');

set local role authenticated;
select set_config('request.jwt.claim.sub', 'a1480000-0000-4000-8000-0000000000a1', true);
select set_config('request.jwt.claim.role', 'authenticated', true);

insert into public.locations(id, org_id, customer_id, address, city, name, kind)
values ('d1480000-0000-4000-8000-0000000000a1', '0a000000-0000-4000-8000-000000000001',
        'c1480000-0000-4000-8000-0000000000a1', 'Opacka 12', 'Gdańsk', 'Hotel test M11', 'hotel');

select ok((public.object_directory()->>'total')::int >= 1, 'directory returns objects for Kranz admin');
select is(public.object_detail('d1480000-0000-4000-8000-0000000000a1')->>'name', 'Hotel test M11', 'detail returns object name');
select alike(public.object_detail('d1480000-0000-4000-8000-0000000000a1')->>'code', 'OB-%', 'detail has OB code');

select set_config('request.jwt.claim.sub', 'a1480000-0000-4000-8000-0000000000b1', true);
select throws_ok(
  $$select public.object_detail('d1480000-0000-4000-8000-0000000000a1')$$,
  '42501',
  'Object unavailable',
  'firm B cannot read Kranz object'
);
select is((public.object_directory()->>'total')::int, 0, 'firm B directory empty without own objects');

select * from finish();
rollback;
