Indeks: [docs/STATUS.md](../STATUS.md).

## KRA-71 Granty ról API

**Co odebrano** (tylko zawężenie, dane bez zmian):
- `anon` i `authenticated`: TRUNCATE, REFERENCES, TRIGGER na wszystkich tabelach i widokach `public`. Dziś miały je tabele customers, devices, documents, installations, locations, maintenance_plans, sales_inquiries, service_tickets i service_visits (z domyślnych grantów Supabase; TRUNCATE omija RLS).
- `anon` i `authenticated`: MAINTAIN (Postgres 17: VACUUM, ANALYZE, REINDEX, LOCK TABLE) na tych samych 9 tabelach. Osobna migracja, wykonywana tylko na Postgresie ≥ 17.
- `PUBLIC` i `anon`: EXECUTE na wszystkich funkcjach `public`. Dziś `anon` mógł wykonać 7 funkcji: `is_staff()`, `can_access_customer(uuid)`, `customer_for_installation(uuid)`, `customer_for_ticket(uuid)`, `audit_crm_change()` (wskazanych przez doradcę Supabase) oraz `search_customers(text,boolean)` i `valid_bank_account(text)` (ta druga także przez `PUBLIC`). `authenticated`, `service_role` i `avero_rpc` mają jawne granty i ich nie tracą.
- Domyślne uprawnienia dla obiektów, które `postgres` utworzy w `public`: nowa tabela nie daje `anon`/`authenticated` TRUNCATE, REFERENCES, TRIGGER ani MAINTAIN, a nowa funkcja nie daje `anon` jawnego EXECUTE.

**Wyjątki dla `anon`: brak.** Żadna droga bez sesji nie woła RPC ani tabel:
- logowanie idzie przez Supabase Auth;
- zaproszenie (`read_my_invitation`, `accept_access_invitation`) woła RPC dopiero po ustawieniu sesji z linku, więc jako `authenticated`;
- portal i panel bez sesji przekierowuje middleware na `/login`;
- publicznych linków do ofert w `src/app` nie ma (publikacje oglądane są w portalu po zalogowaniu);
- worker poczty i `/api/internal/email/*` działają jako `service_role`.

Polityki RLS z `is_staff()` i `can_access_customer()` są nadane tylko roli `authenticated`, więc nie są oceniane dla `anon`. Sprawdzone w testach i w PostgREST z kluczem anon: `customers` i `service_tickets` zwracają `[]`, `offers` zwraca 42501 (jak przed zmianą), `rpc/is_staff` i `rpc/search_customers` zwracają 42501.

**Czego świadomie nie zrobiono.** Domyślny grant EXECUTE dla `PUBLIC` jest w Postgresie globalny, a nie per schemat. Jego odebranie (`alter default privileges for role postgres revoke execute on routines from public`) zabrałoby EXECUTE także funkcjom w `pg_temp`: 8 plików pgTAP (032, 033, 036, 037, 039, 040, 043, 045) przestało działać. Dlatego nowa funkcja nadal potrzebuje `revoke all … from public, anon` (zasada w `CLAUDE.md`).

**Jak pilnuje test `046_api_grants.sql`** (42 asercje):
- żadna tabela ani widok `public` nie daje rolom API TRUNCATE, REFERENCES, TRIGGER ani MAINTAIN;
- `anon` nie wykona żadnej funkcji `public` spoza listy wyjątków (dziś pustej), a `PUBLIC` nie ma EXECUTE na żadnej;
- tabela i funkcja próbna sprawdzają domyślne uprawnienia;
- `anon` dostaje 42501 na tabelach rdzenia (od KRA-74; wcześniej 0 wierszy), `offers`, `offer_publications`, TRUNCATE i RPC;
- `authenticated` nadal wykonuje `is_staff`, `can_access_customer`, `search_customers` i czyta przez RLS;
- worker (`service_role`) zachowuje swoje funkcje.
