-- M1.7 Zgłoszenia serwisowe (KRA-37): lista kolekcji, podgląd i przydział z planem wizyty.
create function public.service_ticket_directory(p_search text default '',p_view text default 'open',p_page integer default 1,p_sort text default 'created',p_group text default 'status',p_priorities text[] default '{}') returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare
 term text:=lower(trim(coalesce(p_search,'')));
 prios text[];
 result jsonb;
 status_labels constant jsonb:=jsonb_build_object('new','Nowe','in_progress','W obsłudze','waiting','Oczekuje','closed','Zamknięte');
begin
 if not public.account_enabled(auth.uid()) or not exists(select 1 from public.staff_users where user_id=auth.uid()) then
  raise exception 'Staff required' using errcode='42501';
 end if;
 if p_page is null or p_page not between 1 and 100000 or length(term)>200
  or p_view is null or p_view not in ('open','unassigned','from_contracts','closed')
  or p_sort is null or p_sort not in ('created','priority','reaction','customer')
  or p_group is null or p_group not in ('status','none')
  or p_priorities is null or cardinality(p_priorities)>3 then
  raise exception 'Invalid service ticket query' using errcode='22023';
 end if;
 select coalesce(array_agg(distinct lower(trim(x))),'{}') into prios from unnest(p_priorities) x where lower(trim(x)) in ('low','normal','high');
 with base as materialized(
  select t.id,t.ticket_number,t.subject,t.status,t.priority,t.created_at,t.customer_id,t.assigned_to,c.name as customer_name,
   l.address,l.city,l.name as object_name,i.type as installation_type,u.email as assigned_email,
   (extract(epoch from (now()-t.created_at))/3600)::integer as reaction_hours,
   v.id as visit_id,v.scheduled_at as visit_at
  from public.service_tickets t
  join public.customers c on c.id=t.customer_id
  join public.installations i on i.id=t.installation_id
  join public.locations l on l.id=i.location_id
  left join public.auth_user_directory u on u.id=t.assigned_to
  left join lateral (
   select sv.id,sv.scheduled_at from public.service_visits sv
   where sv.ticket_id=t.id and sv.status='planned' order by sv.scheduled_at,sv.id limit 1
  ) v on true
  where public.can_read_service_ticket(t.id)
   and(term='' or strpos(lower(concat_ws(' ',lpad(t.ticket_number::text,5,'0'),t.subject,c.name,l.address,l.city)),term)>0)
   and(cardinality(prios)=0 or t.priority::text=any(prios))
 ), scoped as materialized(
  select b.*,false as has_contract,'internal'::text as source from base b
 ), filtered as materialized(
  select s.*, case when p_group='status' then s.status::text else '' end as grp from scoped s where
   (p_view='open' and s.status<>'closed')
   or (p_view='unassigned' and s.status<>'closed' and s.assigned_to is null)
   or (p_view='from_contracts' and false)
   or (p_view='closed' and s.status='closed')
 ), ordered as materialized(
  select f.*,
   row_number() over(order by
    case when p_group='status' then array_position(array['new','in_progress','waiting','closed'],f.status::text) end,
    case when p_sort='created' then f.created_at end desc,
    case when p_sort='priority' then array_position(array['high','normal','low'],f.priority::text) end,
    case when p_sort='reaction' then f.reaction_hours end desc,
    case when p_sort='customer' then lower(f.customer_name) end,
    f.created_at desc,f.id) rn
  from filtered f
 )
 select jsonb_build_object(
  'total',(select count(*) from filtered),
  'counts',jsonb_build_object(
   'open',(select count(*) from scoped where status<>'closed'),
   'unassigned',(select count(*) from scoped where status<>'closed' and assigned_to is null),
   'from_contracts',0,
   'closed',(select count(*) from scoped where status='closed')),
  'groups',case when p_group='none' then '[]'::jsonb else coalesce((
   select jsonb_agg(jsonb_build_object(
    'key',g.grp,
    'label',coalesce(status_labels->>g.grp,g.grp),
    'count',g.n) order by array_position(array['new','in_progress','waiting','closed'],g.grp))
   from (select grp,count(*) n from filtered group by grp) g),'[]') end,
  'items',coalesce((select jsonb_agg(jsonb_build_object(
    'id',i.id,
    'number',i.ticket_number,
    'code','ZG-'||lpad(i.ticket_number::text,4,'0'),
    'subject',i.subject,
    'status',i.status,
    'priority',i.priority,
    'createdAt',i.created_at,
    'customerId',i.customer_id,
    'customerName',i.customer_name,
    'address',i.address,
    'city',i.city,
    'objectName',coalesce(nullif(i.object_name,''),i.address),
    'installationType',i.installation_type,
    'assignedTo',i.assigned_to,
    'assignedLabel',i.assigned_email,
    'visitAt',i.visit_at,
    'visitId',i.visit_id,
    'reactionHours',i.reaction_hours,
    'hasContract',i.has_contract,
    'source',i.source,
    'group',i.grp) order by i.rn) from ordered i where i.rn>(p_page-1)*25 and i.rn<=p_page*25),'[]')
 ) into result;
 return result;
end $$;

create function public.service_ticket_preview(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare
 ticket record;
 visit record;
 suggested record;
 next_day date;
 dow integer;
 suggested_start text;
 protocol_pub boolean;
 status_labels constant jsonb:=jsonb_build_object('new','Nowe','in_progress','W obsłudze','waiting','Oczekuje','closed','Zamknięte');
begin
 if not public.account_enabled(auth.uid()) or not exists(select 1 from public.staff_users where user_id=auth.uid()) then
  raise exception 'Staff required' using errcode='42501';
 end if;
 if p_id is null then raise exception 'Invalid ticket' using errcode='22023'; end if;
 if not public.can_read_service_ticket(p_id) then raise exception 'Ticket unavailable' using errcode='42501'; end if;
 select t.id,t.ticket_number,t.subject,t.description,t.status,t.priority,t.created_at,t.assigned_to,t.customer_id,c.name as customer_name,
  l.address,l.city,l.name as object_name,i.type as installation_type,u.email as assigned_label,
  (extract(epoch from (now()-t.created_at))/3600)::integer as reaction_hours
 into ticket
 from public.service_tickets t
 join public.customers c on c.id=t.customer_id
 join public.installations i on i.id=t.installation_id
 join public.locations l on l.id=i.location_id
 left join public.auth_user_directory u on u.id=t.assigned_to
 where t.id=p_id;
 if not found then raise exception 'Ticket unavailable' using errcode='42501'; end if;
 select v.id,v.scheduled_at,v.status into visit from public.service_visits v
 where v.ticket_id=p_id and v.status in ('planned','en_route','in_progress','completed') order by case v.status when 'planned' then 0 when 'en_route' then 1 when 'in_progress' then 2 else 3 end,v.scheduled_at,v.id limit 1;
 select s.user_id,u.email into suggested from public.staff_customer_assignments s
 join public.staff_users st on st.user_id=s.user_id
 join public.auth_user_directory u on u.id=s.user_id
 where s.customer_id=ticket.customer_id and st.role='technician' and public.account_enabled(s.user_id)
 order by u.email limit 1;
 next_day:=(now() at time zone 'Europe/Warsaw')::date;
 loop
  next_day:=next_day+1;
  dow:=extract(dow from next_day)::integer;
  exit when dow not in (0,6);
 end loop;
 suggested_start:=to_char(next_day,'YYYY-MM-DD')||'T09:00';
 select exists(
  select 1 from public.service_protocols p join public.service_visits sv on sv.id=p.visit_id
  where sv.ticket_id=p_id and p.status='published'
 ) into protocol_pub;
 return jsonb_build_object(
  'id',ticket.id,
  'number',ticket.ticket_number,
  'code','ZG-'||lpad(ticket.ticket_number::text,4,'0'),
  'subject',ticket.subject,
  'description',ticket.description,
  'status',ticket.status,
  'priority',ticket.priority,
  'createdAt',ticket.created_at,
  'customerId',ticket.customer_id,
  'customerName',ticket.customer_name,
  'address',ticket.address,
  'city',ticket.city,
  'objectName',coalesce(nullif(ticket.object_name,''),ticket.address),
  'installationType',ticket.installation_type,
  'assignedTo',ticket.assigned_to,
  'assignedLabel',ticket.assigned_label,
  'reactionHours',ticket.reaction_hours,
  'hasContract',false,
  'source','internal',
  'statusPath',jsonb_build_array(
   jsonb_build_object('key','received','label','Przyjęte','done',true,'at',ticket.created_at),
   jsonb_build_object('key','technician','label','Technik','done',ticket.assigned_to is not null,'at',case when ticket.assigned_to is not null then ticket.created_at end),
   jsonb_build_object('key','visit','label','Wizyta','done',visit.id is not null and visit.status in ('planned','en_route','in_progress','completed'),'at',visit.scheduled_at),
   jsonb_build_object('key','protocol','label','Protokół','done',protocol_pub),
   jsonb_build_object('key','closed','label','Zamknięte','done',ticket.status='closed')),
  'statusLabel',status_labels->>ticket.status::text,
  'suggestedTechnician',case when suggested.user_id is null then null else jsonb_build_object('id',suggested.user_id,'label',suggested.email) end,
  'suggestedLocalStart',suggested_start,
  'visit',case when visit.id is null then null else jsonb_build_object('id',visit.id,'scheduledAt',visit.scheduled_at,'status',visit.status) end,
  'protocolPublished',protocol_pub
 );
end $$;

create function public.assign_and_schedule_service_ticket(p_ticket uuid,p_technician uuid,p_local_start text,p_minutes integer default 60) returns uuid
language plpgsql security definer set search_path='' as $$
declare visit_id uuid;
begin
 perform public.assign_service_ticket(p_ticket,p_technician);
 visit_id:=public.schedule_service_visit(p_ticket,p_local_start,coalesce(p_minutes,60),'');
 return visit_id;
end $$;

alter function public.service_ticket_directory(text,text,integer,text,text,text[]) owner to avero_rpc;
alter function public.service_ticket_preview(uuid) owner to avero_rpc;
alter function public.assign_and_schedule_service_ticket(uuid,uuid,text,integer) owner to avero_rpc;

revoke all on function public.service_ticket_directory(text,text,integer,text,text,text[]) from public,anon,authenticated;
revoke all on function public.service_ticket_preview(uuid) from public,anon,authenticated;
revoke all on function public.assign_and_schedule_service_ticket(uuid,uuid,text,integer) from public,anon,authenticated;

grant execute on function public.service_ticket_directory(text,text,integer,text,text,text[]) to authenticated;
grant execute on function public.service_ticket_preview(uuid) to authenticated;
grant execute on function public.assign_and_schedule_service_ticket(uuid,uuid,text,integer) to authenticated;