Indeks: [docs/STATUS.md](../STATUS.md).

## KRA-74 Granty anon

**Co odebrano** (decyzja właściciela; tylko zawężenie, dane bez zmian) — migracja `202611280007_revoke_anon_tables.sql`:
- `anon`: wszystkie uprawnienia do tabel, widoków, widoków zmaterializowanych i tabel obcych `public`. Przed: 30 grantów (SELECT na 9 tabelach rdzenia — customers, devices, documents, installations, locations, maintenance_plans, sales_inquiries, service_tickets, service_visits — oraz INSERT/UPDATE/DELETE na 7 z nich). Po: 0.
- `anon`: wszystkie uprawnienia do sekwencji `public`. Przed: USAGE/SELECT/UPDATE na `audit_logs_id_seq` i `access_audit_logs_id_seq` (2 sekwencje, 6 wpisów ACL). Po: 0.
- Domyślne uprawnienia `postgres` w `public`: nowa tabela, widok i sekwencja (także sekwencja kolumny identity) nie dają `anon` niczego.
- `authenticated`, `service_role` i `avero_rpc` bez zmian w KRA-74. Uprawnienia `authenticated` do sekwencji audytu i nieużywane DML/SELECT na tabelach rdzenia odebrano w KRA-76 (sekcja wyżej).

**Skutek:** PostgREST z kluczem anon bez sesji odpowiada na tabelach HTTP 401 z kodem `42501 permission denied` zamiast HTTP 200 `[]` (sprawdzone na `http://127.0.0.1:55321`: `customers`, `offers` → 42501, `rpc/is_staff` → 42501). Z sesją (`biuro.m04@example.invalid`) `customers`, `rpc/current_access`, `rpc/my_organizations` działają jak dotąd.

**Sprawdzone drogi bez sesji** (nic nie czyta tabel jako `anon`):
- logowanie: `signInWithPassword` w Supabase Auth (schemat `auth`, nie PostgREST); `/auth/v1/health` i `/auth/v1/settings` → 200;
- middleware: tylko `auth.getUser()`, bez zapytań do tabel;
- zaproszenie: `read_my_invitation` / `accept_access_invitation` dopiero po `setSession` i `getUser` (rola `authenticated`);
- `/api/health`: nie dotyka bazy (200); `/api/v1/capabilities`: stała odpowiedź bez bazy; pozostałe `/api/v1/*` zaczynają od `authenticate()` (401 bez użytkownika) przed jakimkolwiek zapytaniem;
- strony `(dashboard)`, `portal`, `/start` — `requireSession` / middleware przekierowują przed zapytaniami; `/login`, `/accept-invitation`, `/no-access`, `/access-blocked` nie czytają tabel (`/login`, `/accept-invitation` → 200 na serwerze deweloperskim);
- worker poczty i `/api/internal/email/*`: `service_role`;
- storage: `storage.objects` ma polityki tylko dla `authenticated` i `avero_rpc`, kubeł `hvac-documents` prywatny; anon `object/list` → `[]` (jak przed zmianą — KRA-74 nie dotyczy schematu `storage`);
- realtime i GraphQL: aplikacja ich nie używa.

**Zapytanie kontrolne po wgraniu na „Avero”** (SQL Editor; wynik = 0). Na Supabase `postgres` nie jest superuserem — REVOKE odbiera tylko granty nadane przez `postgres`; grant innego grantora (np. `supabase_admin`) zostaje z samym ostrzeżeniem, dlatego trzeba to sprawdzić. Zapytanie opiera się na `has_*_privilege`, więc liczy też granty dla `PUBLIC` i na kolumny (to samo zapytanie jest asercją w teście 047):
```sql
select count(*) from pg_class c
where c.relnamespace = 'public'::regnamespace and c.relkind in ('r','p','v','m','f','S')
  and case when c.relkind = 'S' then has_sequence_privilege('anon', c.oid, 'usage,select,update')
    else has_table_privilege('anon', c.oid, 'select,insert,update,delete,truncate,references,trigger')
      or has_any_column_privilege('anon', c.oid, 'select,insert,update,references') end;
```
Jeśli wynik > 0, pomocniczo pokaż grantora (to zapytanie widzi tylko jawne wpisy dla `anon`, bez `PUBLIC` i kolumn): `select c.relname, a.privilege_type, a.grantor::regrole from pg_class c, aclexplode(c.relacl) a where c.relnamespace = 'public'::regnamespace and a.grantee = 'anon'::regrole;` — wtedy zgłosić Managerowi Projektu, nie poprawiać ręcznie. Zostaje znane ograniczenie z KRA-71: domyślne uprawnienia `supabase_admin` w `public` dają `anon` dostęp do obiektów tworzonych przez tę rolę (np. rozszerzenie włączone z panelu do `public`); dziś takich nie ma, a test 047 wyłapie je lokalnie.

**Testy:** nowy `047_anon_no_table_access.sql` (brak uprawnień `anon` do tabel, kolumn i sekwencji `public`; tabela, widok, sekwencja i identity utworzone w teście nic nie dają `anon`; `authenticated`/`service_role`/`avero_rpc` zachowują domyślne granty do tabel; zapytanie kontrolne = 0 i wyłapuje granty dla `PUBLIC` na sekwencję i kolumnę (kontrola negatywna); `anon` dostaje 42501 na 9 tabelach rdzenia, INSERT/UPDATE/DELETE i `nextval`; personel czyta przez RLS). W `043_organizations.sql` i `046_api_grants.sql` oczekiwanie „anon widzi 0 wierszy” zmienione na 42501.
