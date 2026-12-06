-- M0.5 (KRA-29): pakiety per firma, izolacja, disable/enable bez utraty słownika.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

insert into auth.users(id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at)
values
 ('a1050000-0000-4000-8000-0000000000a1', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
  'admin.a.m05@example.invalid', 'x', now(), now(), now()),
 ('a1050000-0000-4000-8000-0000000000b1', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
  'admin.b.m05@example.invalid', 'x', now(), now(), now());

insert into public.organizations(id, name)
values ('0a000000-0000-4000-8000-0000000000b2', 'Firma B M05');

insert into public.org_members(org_id, user_id, role) values
 ('0a000000-0000-4000-8000-000000000001', 'a1050000-0000-4000-8000-0000000000a1', 'admin'),
 ('0a000000-0000-4000-8000-0000000000b2', 'a1050000-0000-4000-8000-0000000000b1', 'admin');

insert into public.org_active(user_id, org_id) values
 ('a1050000-0000-4000-8000-0000000000a1', '0a000000-0000-4000-8000-000000000001'),
 ('a1050000-0000-4000-8000-0000000000b1', '0a000000-0000-4000-8000-0000000000b2');

create function pg_temp.as_a() returns void language sql as $$
 select set_config('request.jwt.claim.sub', 'a1050000-0000-4000-8000-0000000000a1', true),
        set_config('request.jwt.claim.role', 'authenticated', true)
$$;
create function pg_temp.as_b() returns void language sql as $$
 select set_config('request.jwt.claim.sub', 'a1050000-0000-4000-8000-0000000000b1', true),
        set_config('request.jwt.claim.role', 'authenticated', true)
$$;

-- Kranz ma seed HVACR włączony.
set local role authenticated;
select pg_temp.as_a();

select ok(public.org_package_enabled('hvacr'), 'Kranz has HVACR enabled by seed');
select ok((public.list_org_packages()->0->>'enabled')::boolean, 'list_org_packages shows hvacr enabled');

reset role;
select is((select count(*)::int from public.hvacr_dictionary where org_id = '0a000000-0000-4000-8000-000000000001'), 8,
 'Kranz dictionary seeded');

set local role authenticated;
select pg_temp.as_a();

select throws_ok(
  $$select public.set_org_package('hvacr', false, false)$$,
  '22023',
  'Legal confirmation required',
  'disable without confirm is rejected'
);

select lives_ok(
  $$select public.set_org_package('hvacr', false, true)$$,
  'disable with confirm succeeds'
);
select ok(not public.org_package_enabled('hvacr'), 'HVACR hidden after disable');

reset role;
select is((select count(*)::int from public.hvacr_dictionary where org_id = '0a000000-0000-4000-8000-000000000001'), 8,
 'dictionary rows remain after disable');

set local role authenticated;
select pg_temp.as_a();
select lives_ok(
  $$select public.set_org_package('hvacr', true, false)$$,
  're-enable succeeds'
);
select ok(public.org_package_enabled('hvacr'), 'HVACR visible again after re-enable');

reset role;
select is((select count(*)::int from public.hvacr_dictionary where org_id = '0a000000-0000-4000-8000-000000000001'), 8,
 'dictionary unchanged after re-enable');

-- Firma B nie widzi danych Kranz; startuje z wyłączonym HVACR.
set local role authenticated;
select pg_temp.as_b();
select ok(not public.org_package_enabled('hvacr'), 'firm B starts without HVACR');
select is((public.list_org_packages()->0->>'enabled')::boolean, false, 'firm B list shows disabled');

reset role;
select is((select count(*)::int from public.org_packages
  where org_id = '0a000000-0000-4000-8000-0000000000b2'), 0, 'firm B has no org_packages row yet');
select is((select count(*)::int from public.hvacr_dictionary
  where org_id = '0a000000-0000-4000-8000-0000000000b2'), 0, 'firm B has empty dictionary');

set local role authenticated;
select pg_temp.as_b();
select lives_ok(
  $$select public.set_org_package('hvacr', true, false)$$,
  'firm B can enable HVACR'
);
select ok(public.org_package_enabled('hvacr'), 'firm B HVACR enabled');

reset role;
select is((select count(*)::int from public.hvacr_dictionary
  where org_id = '0a000000-0000-4000-8000-0000000000b2'), 8, 'firm B gets its own dictionary on enable');
select is((select count(*)::int from public.hvacr_dictionary
  where org_id = '0a000000-0000-4000-8000-000000000001'), 8, 'Kranz dictionary still intact');

-- authenticated nie czyta tabel bezpośrednio.
set local role authenticated;
select pg_temp.as_a();
select throws_ok(
  $$select count(*) from public.org_packages$$,
  '42501',
  NULL,
  'authenticated has no direct select on org_packages'
);
select throws_ok(
  $$select count(*) from public.hvacr_dictionary$$,
  '42501',
  NULL,
  'authenticated has no direct select on hvacr_dictionary'
);

select * from finish();
rollback;
