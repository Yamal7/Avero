-- M1.7 Zgłoszenia serwisowe (KRA-37): kolekcja, podgląd, izolacja firm.
begin;
create extension if not exists pgtap with schema extensions;
select plan(17);

insert into public.organizations(id,name) values
 ('0a530000-0000-4000-8000-00000000000a','Firma A zgłoszenia'),
 ('0a530000-0000-4000-8000-00000000000b','Firma B zgłoszenia');
insert into auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,created_at,updated_at)
select ('a5300000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid,'00000000-0000-0000-0000-000000000000','authenticated','authenticated','st-'||n||'@example.invalid','x',now(),now(),now()
from generate_series(1,4) n;
insert into public.org_members(org_id,user_id,role) values
 ('0a530000-0000-4000-8000-00000000000a','a5300000-0000-4000-8000-000000000001','admin'),
 ('0a530000-0000-4000-8000-00000000000a','a5300000-0000-4000-8000-000000000002','office'),
 ('0a530000-0000-4000-8000-00000000000a','a5300000-0000-4000-8000-000000000003','technician'),
 ('0a530000-0000-4000-8000-00000000000b','a5300000-0000-4000-8000-000000000004','admin');
insert into public.org_active(user_id,org_id) values
 ('a5300000-0000-4000-8000-000000000001','0a530000-0000-4000-8000-00000000000a'),
 ('a5300000-0000-4000-8000-000000000002','0a530000-0000-4000-8000-00000000000a'),
 ('a5300000-0000-4000-8000-000000000003','0a530000-0000-4000-8000-00000000000a'),
 ('a5300000-0000-4000-8000-000000000004','0a530000-0000-4000-8000-00000000000b');
insert into public.customers(id,org_id,name,type) values
 ('c5300000-0000-4000-8000-000000000001','0a530000-0000-4000-8000-00000000000a','ST Alfa','company'),
 ('c5300000-0000-4000-8000-00000000000b','0a530000-0000-4000-8000-00000000000b','ST Obca','company');
insert into public.staff_customer_assignments(org_id,user_id,customer_id) values
 ('0a530000-0000-4000-8000-00000000000a','a5300000-0000-4000-8000-000000000003','c5300000-0000-4000-8000-000000000001');
insert into public.locations(id,org_id,customer_id,address,city) values
 ('d5300000-0000-4000-8000-000000000001','0a530000-0000-4000-8000-00000000000a','c5300000-0000-4000-8000-000000000001','Polna 1','Rumia'),
 ('d5300000-0000-4000-8000-00000000000b','0a530000-0000-4000-8000-00000000000b','c5300000-0000-4000-8000-00000000000b','Leśna 2','Reda');
insert into public.installations(id,org_id,location_id,type) values
 ('e5300000-0000-4000-8000-000000000001','0a530000-0000-4000-8000-00000000000a','d5300000-0000-4000-8000-000000000001','split'),
 ('e5300000-0000-4000-8000-00000000000b','0a530000-0000-4000-8000-00000000000b','d5300000-0000-4000-8000-00000000000b','split');

create function pg_temp.as_user(n int) returns void language sql as $$
 select set_config('request.jwt.claim.sub','a5300000-0000-4000-8000-'||lpad(n::text,12,'0'),true),
        set_config('request.jwt.claim.role','authenticated',true)
$$;
create function pg_temp.codes(r jsonb) returns text language sql as $$select coalesce(string_agg(i->>'code',',' order by o),'') from jsonb_array_elements(r->'items') with ordinality x(i,o)$$;

set local role authenticated;
select pg_temp.as_user(2);
select set_config('test.ticket_open',public.create_service_ticket('e5300000-0000-4000-8000-000000000001','ST Otwarte','Opis','normal')::text,true);
select set_config('test.ticket_wait',public.create_service_ticket('e5300000-0000-4000-8000-000000000001','ST Bez technika','Opis','high')::text,true);
select public.update_service_ticket(current_setting('test.ticket_open')::uuid,'waiting','normal');
select public.update_service_ticket(current_setting('test.ticket_wait')::uuid,'new','high');

select has_function('public','service_ticket_directory',array['text','text','integer','text','text','text[]'],'service_ticket_directory exists');
select has_function('public','service_ticket_preview',array['uuid'],'service_ticket_preview exists');
select has_function('public','assign_and_schedule_service_ticket',array['uuid','uuid','text','integer'],'assign_and_schedule exists');

select is((public.service_ticket_directory()->'counts'->>'open')::int,2,'Open count for org A');
select ok(pg_temp.codes(public.service_ticket_directory('','unassigned',1,'created','none','{}')) like '%ZG-%','Unassigned view lists ticket without technician');
select is((public.service_ticket_directory('','from_contracts')->>'total')::int,0,'Contracts view is empty until M1.8');
select is(jsonb_array_length(public.service_ticket_directory('','from_contracts')->'items'),0,'Contracts items empty');

select ok((public.service_ticket_preview(current_setting('test.ticket_wait')::uuid)->'suggestedTechnician'->>'id') is not null,'Preview suggests assigned technician');
select ok(public.service_ticket_preview(current_setting('test.ticket_wait')::uuid)->>'suggestedLocalStart' ~ '^\d{4}-\d{2}-\d{2}T09:00$','Suggested start is weekday 09:00');

select pg_temp.as_user(4);
select set_config('test.ticket_b',public.create_service_ticket('e5300000-0000-4000-8000-00000000000b','ST B','Opis','normal')::text,true);
select ok(pg_temp.codes(public.service_ticket_directory()) not like '%ST Otwarte%','Org B does not see org A tickets');
select throws_ok($$select public.service_ticket_preview(current_setting('test.ticket_open')::uuid)$$,'42501',null,'Org B cannot preview org A ticket');

select pg_temp.as_user(2);
select set_config('test.visit',public.assign_and_schedule_service_ticket(current_setting('test.ticket_wait')::uuid,'a5300000-0000-4000-8000-000000000003','2030-06-03T09:00',60)::text,true);
select ok((select assigned_to from public.service_tickets where id=current_setting('test.ticket_wait')::uuid)='a5300000-0000-4000-8000-000000000003','Assign and schedule sets technician');
select ok(exists(select 1 from public.service_visits where id=current_setting('test.visit')::uuid and ticket_id=current_setting('test.ticket_wait')::uuid),'Assign and schedule creates visit');

select throws_ok($$select public.service_ticket_directory('',null)$$,'22023',null,'Invalid view refused');
select throws_ok($$select public.service_ticket_directory('','open',1,'phone')$$,'22023',null,'Invalid sort refused');

-- Klient portalu (authenticated bez staff_users) nie dostaje podglądu operacyjnego.
reset role;
insert into auth.users(id,instance_id,aud,role,email,encrypted_password,email_confirmed_at,created_at,updated_at)
values ('a5300000-0000-4000-8000-000000000099','00000000-0000-0000-0000-000000000000','authenticated','authenticated','st-client@example.invalid','x',now(),now(),now());
insert into public.customer_memberships(org_id,user_id,customer_id)
values ('0a530000-0000-4000-8000-00000000000a','a5300000-0000-4000-8000-000000000099','c5300000-0000-4000-8000-000000000001');
set local role authenticated;
select set_config('request.jwt.claim.sub','a5300000-0000-4000-8000-000000000099',true);
select set_config('request.jwt.claim.role','authenticated',true);
select throws_ok($$select public.service_ticket_preview(current_setting('test.ticket_wait')::uuid)$$,'42501',null,'Portal client cannot preview staff ticket panel');

select pg_temp.as_user(3);
select throws_ok($$select public.assign_and_schedule_service_ticket(current_setting('test.ticket_open')::uuid,'a5300000-0000-4000-8000-000000000003','2030-06-04T09:00',60)$$,'42501',null,'Technician cannot assign and schedule');

select * from finish();
rollback;