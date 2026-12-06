-- M0.5 (KRA-29): pakiety organizacji + dane pakietu HVACR (prefiks hvacr_).
-- Włączenie/wyłączenie ukrywa, nie usuwa. Seed: Kranz HVACR ma włączony pakiet hvacr.

create table public.org_packages (
  org_id uuid not null default public.org_default() references public.organizations(id),
  package_id text not null check (package_id = any (array['hvacr']::text[])),
  enabled boolean not null default false,
  enabled_at timestamptz,
  disabled_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (org_id, package_id),
  check (enabled = false or enabled_at is not null)
);
comment on table public.org_packages is 'Włączenie pakietu branżowego per firma. Wyłączenie ukrywa dane pakietu, nie usuwa.';
create index org_packages_org_id_idx on public.org_packages(org_id);
alter table public.org_packages enable row level security;
revoke all on public.org_packages from public, anon, authenticated;
grant select, insert, update, delete on public.org_packages to avero_rpc;
create policy org_isolation on public.org_packages as restrictive for all to public
  using (org_id = (select public.current_org_id()))
  with check (org_id = (select public.current_org_id()));
create policy rpc_access on public.org_packages for all to avero_rpc using (true) with check (true);

-- Słownik i metadane startowe pakietu HVACR (dane pakietu w tabelach z prefiksem).
create table public.hvacr_dictionary (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null default public.org_default() references public.organizations(id),
  term_key text not null check (length(term_key) between 1 and 64 and term_key = trim(term_key)),
  term text not null check (length(term) between 1 and 120 and term = trim(term)),
  created_at timestamptz not null default now(),
  unique (org_id, term_key)
);
comment on table public.hvacr_dictionary is 'Słownik P:HVACR per firma. Pozostaje po wyłączeniu pakietu; UI czyta tylko przy enabled.';
create index hvacr_dictionary_org_id_idx on public.hvacr_dictionary(org_id);
alter table public.hvacr_dictionary enable row level security;
revoke all on public.hvacr_dictionary from public, anon, authenticated;
grant select, insert, update, delete on public.hvacr_dictionary to avero_rpc;
create policy org_isolation on public.hvacr_dictionary as restrictive for all to public
  using (org_id = (select public.current_org_id()))
  with check (org_id = (select public.current_org_id()));
create policy rpc_access on public.hvacr_dictionary for all to avero_rpc using (true) with check (true);

-- Seed słownika i włączenia dla Kranz HVACR (jedyna firma startowa).
insert into public.org_packages(org_id, package_id, enabled, enabled_at)
values ('0a000000-0000-4000-8000-000000000001', 'hvacr', true, now());

insert into public.hvacr_dictionary(org_id, term_key, term) values
 ('0a000000-0000-4000-8000-000000000001', 'refrigerant', 'Czynnik'),
 ('0a000000-0000-4000-8000-000000000001', 'charge', 'Ładunek'),
 ('0a000000-0000-4000-8000-000000000001', 'tCo2e', 't CO₂e'),
 ('0a000000-0000-4000-8000-000000000001', 'cro', 'CRO'),
 ('0a000000-0000-4000-8000-000000000001', 'fgas', 'F-gaz'),
 ('0a000000-0000-4000-8000-000000000001', 'leakCheck', 'Kontrola szczelności'),
 ('0a000000-0000-4000-8000-000000000001', 'vehicle', 'Pojazd'),
 ('0a000000-0000-4000-8000-000000000001', 'vehicles', 'Pojazdy');

create or replace function public.org_package_enabled(p_package text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists(
    select 1 from public.org_packages p
    where p.org_id = public.current_org_id()
      and p.package_id = p_package
      and p.enabled
  );
$$;
comment on function public.org_package_enabled(text) is 'Czy aktywna firma ma włączony wskazany pakiet.';
alter function public.org_package_enabled(text) owner to avero_rpc;
revoke all on function public.org_package_enabled(text) from public, anon, authenticated;
grant execute on function public.org_package_enabled(text) to authenticated, service_role;

create or replace function public.list_org_packages()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  org uuid := public.current_org_id();
begin
  if org is null or auth.uid() is null then
    raise exception 'Access denied' using errcode = '42501';
  end if;
  if not public.is_staff() then
    raise exception 'Staff required' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'packageId', x.package_id,
      'enabled', coalesce(p.enabled, false),
      'legalConfirmRequired', x.package_id = 'hvacr' and coalesce(p.enabled, false),
      'enabledAt', p.enabled_at,
      'disabledAt', p.disabled_at
    ) order by x.package_id)
    from (values ('hvacr')) as x(package_id)
    left join public.org_packages p on p.org_id = org and p.package_id = x.package_id
  ), '[]'::jsonb);
end;
$$;
comment on function public.list_org_packages() is 'Lista znanych pakietów i stanu włączenia w aktywnej firmie.';
alter function public.list_org_packages() owner to avero_rpc;
revoke all on function public.list_org_packages() from public, anon, authenticated;
grant execute on function public.list_org_packages() to authenticated;

create or replace function public.set_org_package(p_package text, p_enabled boolean, p_confirm boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  org uuid := public.current_org_id();
  was_enabled boolean;
begin
  if org is null or auth.uid() is null then
    raise exception 'Access denied' using errcode = '42501';
  end if;
  if not public.is_admin() then
    raise exception 'Administrator required' using errcode = '42501';
  end if;
  if p_package is distinct from 'hvacr' or p_enabled is null then
    raise exception 'Invalid package' using errcode = '22023';
  end if;

  select enabled into was_enabled from public.org_packages where org_id = org and package_id = p_package;
  was_enabled := coalesce(was_enabled, false);

  -- Wyłączenie pakietu z obowiązkami prawnymi (HVACR) wymaga confirm.
  if was_enabled and not p_enabled and not coalesce(p_confirm, false) then
    raise exception 'Legal confirmation required' using errcode = '22023';
  end if;

  insert into public.org_packages(org_id, package_id, enabled, enabled_at, disabled_at, updated_at)
  values (
    org, p_package, p_enabled,
    case when p_enabled then now() else null end,
    case when p_enabled then null else now() end,
    now()
  )
  on conflict (org_id, package_id) do update set
    enabled = excluded.enabled,
    enabled_at = case
      when excluded.enabled and not org_packages.enabled then now()
      when excluded.enabled then org_packages.enabled_at
      else org_packages.enabled_at
    end,
    disabled_at = case when excluded.enabled then null else now() end,
    updated_at = now();

  -- Przy pierwszym włączeniu uzupełnij słownik, jeśli pusty (ponowne włączenie nie kasuje istniejących haseł).
  if p_enabled and not exists (select 1 from public.hvacr_dictionary d where d.org_id = org) then
    insert into public.hvacr_dictionary(org_id, term_key, term) values
     (org, 'refrigerant', 'Czynnik'),
     (org, 'charge', 'Ładunek'),
     (org, 'tCo2e', 't CO₂e'),
     (org, 'cro', 'CRO'),
     (org, 'fgas', 'F-gaz'),
     (org, 'leakCheck', 'Kontrola szczelności'),
     (org, 'vehicle', 'Pojazd'),
     (org, 'vehicles', 'Pojazdy');
  end if;

  return public.list_org_packages();
end;
$$;
comment on function public.set_org_package(text, boolean, boolean) is 'Włącza lub wyłącza pakiet w aktywnej firmie (tylko administrator).';
alter function public.set_org_package(text, boolean, boolean) owner to avero_rpc;
revoke all on function public.set_org_package(text, boolean, boolean) from public, anon, authenticated;
grant execute on function public.set_org_package(text, boolean, boolean) to authenticated;
