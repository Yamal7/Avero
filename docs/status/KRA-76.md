Indeks: [docs/STATUS.md](../STATUS.md).

## KRA-76 Granty authenticated

**Co odebrano** (decyzja właściciela, cd. KRA-71/KRA-74; tylko zawężenie, dane i polityki RLS bez zmian) — migracja `202611280008_revoke_authenticated_unused.sql`:
- sekwencje `public` (`audit_logs_id_seq`, `access_audit_logs_id_seq`): USAGE/SELECT/UPDATE → brak (6 wpisów → 0). Zalogowany nie wywoła już `nextval`/`setval`; wiersze audytu zapisuje wyzwalacz `audit_crm_change()` (SECURITY DEFINER) i RPC właściciela `avero_rpc`;
- DELETE na `customers`, `devices`, `installations`, `locations`, `sales_inquiries` (żadna tabela nie ma polityki DELETE, kod nie usuwa wierszy — archiwizacja to UPDATE);
- INSERT/UPDATE na `sales_inquiries` (kod nie zapisuje zapytań ofertowych bezpośrednio; dotąd klient z dostępem do firmy mógł je wstawić z pominięciem RPC);
- SELECT na `sales_inquiries`, `customer_import_batches`, `installation_handovers`, `offer_documents`, `offer_publications`, `work_orders`, `work_order_visits` — nic ich nie czyta jako `authenticated` (odczyt wyłącznie przez RPC SECURITY DEFINER). Polityki SELECT tych tabel zostają (bez grantu nie są oceniane);
- domyślne uprawnienia `postgres` w `public`: nowa sekwencja (także identity) nie daje `authenticated` niczego.

Razem uprawnienia `authenticated` do relacji `public`: **34 → 20** (tabele) i **6 → 0** (sekwencje).

**Co zostało i dlaczego** (lista dozwolonych w teście 048; każdy wpis ma realne użycie):
- INSERT, UPDATE na `customers`, `locations`, `installations`, `devices` — server action `saveRecord` (`src/app/(dashboard)/dashboard/actions.ts:51`, `:53`; encje z `entitySchema`) i `archiveCustomer` (`actions.ts:74`); zapis ograniczają polityki `*_staff_insert` / `*_staff_update` (`can_manage_crm()`).
- SELECT na `customers`, `locations`, `installations`, `devices`, `service_tickets`, `service_visits`, `service_protocols`, `catalog_items` — bezpośrednie zapytania PostgREST i osadzenia, m.in. `src/lib/data/crm.ts:10`, `src/lib/data/customers.ts:9`, `dashboard/page.tsx:96–99`, `customers/[id]/page.tsx:40–45`, `installations/page.tsx:12`, `calendar/page.tsx:61,69`, `stock/page.tsx:21`, `src/lib/service/data.ts:5`, `service/protocols/[id]/page.tsx:9`, `catalog/[id]/page.tsx:9`, `api/v1/catalog/[id]/route.ts:6`, `api/v1/search/route.ts:20`, `api/v1/offers/options/route.ts:8`; także funkcje security invoker (`search_customers`, `find_service_installations`, `list_service_tickets`, `calendar_service_visits`, `portal_*`, `list_catalog_items`) i podzapytania polityk (`installations_read` → `locations`, `protocols_read` → `service_visits`).
- SELECT na `documents` — funkcje security invoker `portal_documents`, `portal_file`, `document_file`, `portal_overview` oraz polityka storage `hvac_files_read` (podzapytanie na `documents` przy pobieraniu pliku: `api/v1/documents/[id]/download`, `api/v1/portal/documents/[id]/download`, `portal/documents/[id]/download`).
- SELECT na `maintenance_plans`, `maintenance_completions`, `offers` — funkcje security invoker wykonywane przez `authenticated`: `portal_installation(s)`, `portal_overview`, `maintenance_completion_history`, `offer_detail`, `list_offers`.

**Domyślne uprawnienia nowych tabel:** rozstrzygnięte w KRA-77 (sekcja wyżej) — nowa tabela nie daje `authenticated` niczego.

**Martwe polityki RLS (po przeglądzie KRA-76):** bez grantu SELECT/INSERT/UPDATE polityki na 7 tabelach nie są już oceniane: `import_batches_read`, `offer_documents_read`, `offer_publications_staff`, `work_orders_staff`, `work_visits_staff`, `installation_handovers_staff`, `inquiries_read`, `inquiries_insert`, `inquiries_staff_update`. Tak samo wcześniej martwe były `tickets_insert`, `tickets_staff_update`, `visits_staff_insert`, `visits_staff_update` (na `service_tickets` / `service_visits` `authenticated` nie ma INSERT/UPDATE). Testy izolacji „0 wierszy” dla tych 7 tabel zamieniono na 42501, więc **przywrócenie grantu wymaga przywrócenia testów izolacji tych polityk** — test 048 zaświeci na czerwono przy każdym takim grancie. Ewentualne usunięcie martwych polityk to osobna decyzja.

**MAINTAIN:** zapytanie kontrolne niżej nie sprawdza MAINTAIN — pilnuje go test 046 (KRA-71) i zapytanie kontrolne KRA-71.

**Sprawdzone lokalnie:** PostgREST z sesją `biuro.m04@example.invalid`: `customers` → 200, `PATCH locations` → 204, `work_orders`, `sales_inquiries`, `PATCH sales_inquiries`, `DELETE customers`, `audit_logs` → 403 (`42501`). Serwer deweloperski z sesją (wykonawca, curl): `/dashboard`, Firmy, karta firmy, Magazyn, Przeglądy, Zadania, Kalendarz, Instalacje, Katalog, Serwis, Oferty, Realizacje → 200 bez komunikatów błędu. Po migracji KRA-76 przegląd w przeglądarce (zapis z czasu, gdy była rola koordynatora): lista Firm i karta firmy „Hotel Bryza Jurata” działają. Przegląd: zapisy `saveRecord` / archiwizacja klienta (INSERT/UPDATE … RETURNING na customers, locations, installations, devices) i RPC list (oferty, realizacje, przeglądy, kalendarz, zgłoszenia, katalog, magazyn) → 200; `offer_detail` i `work_order_detail` tylko analiza statyczna i pgTAP (brak lokalnych ofert i realizacji).

**Zapytanie kontrolne po wgraniu na „Avero”** (SQL Editor; wynik = 0 — liczy każde uprawnienie `authenticated` do relacji `public` spoza listy dozwolonych, łącznie z grantami dla `PUBLIC` i na kolumny; to samo zapytanie jest asercją w teście 048):
```sql
select count(*) from pg_class c
cross join (values ('select'),('insert'),('update'),('delete'),('truncate'),('references'),('trigger')) p(priv)
where c.relnamespace = 'public'::regnamespace and c.relkind in ('r','p','v','m','f','S')
  and case when c.relkind = 'S' then p.priv = 'select' and has_sequence_privilege('authenticated', c.oid, 'usage,select,update')
    else (has_table_privilege('authenticated', c.oid, p.priv)
      or (p.priv in ('select','insert','update','references') and has_any_column_privilege('authenticated', c.oid, p.priv)))
      and (c.relname, p.priv) not in (values
        ('catalog_items','select'),('customers','select'),('devices','select'),('documents','select'),
        ('installations','select'),('locations','select'),('maintenance_completions','select'),
        ('maintenance_plans','select'),('offers','select'),('service_protocols','select'),
        ('service_tickets','select'),('service_visits','select'),
        ('customers','insert'),('customers','update'),('locations','insert'),('locations','update'),
        ('installations','insert'),('installations','update'),('devices','insert'),('devices','update')) end;
```
Jeśli wynik > 0: `select c.relname, a.privilege_type, a.grantor::regrole from pg_class c, aclexplode(c.relacl) a where c.relnamespace = 'public'::regnamespace and a.grantee = 'authenticated'::regrole;` i zgłosić Managerowi Projektu (grant innego grantora niż `postgres` REVOKE pomija z ostrzeżeniem).

**Testy:** nowy `048_authenticated_grants.sql` (lista dozwolonych w obie strony, brak uprawnień do kolumn i sekwencji, domyślne uprawnienia nowej sekwencji i identity, zapytanie kontrolne z kontrolą negatywną: grant dla `PUBLIC` na sekwencję, DELETE, grant na kolumnę; personel zapisuje CRM bezpośrednio, audyt dalej się zapisuje, `nextval`, DELETE, zapis `sales_inquiries` i odczyt 7 tabel → 42501, `search_customers` i polityka storage działają). W `047` asercje „stan obecny, do decyzji” zastąpione stanem docelowym. W `002`, `012`–`016` sprawdzenia izolacji „0 wierszy” na tabelach bez SELECT zmienione na 42501, a odczyty kontrolne stanu po RPC (`customer_import_batches`, `offer_publications.accepted_by`) przeniesione na rolę `postgres`.
