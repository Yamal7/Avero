Indeks: [docs/STATUS.md](../STATUS.md).

## Dziennik

- 2026-11-28 — KRA-77: domyślne uprawnienia `postgres` w `public` nie dają `authenticated` niczego na nowych tabelach/widokach (było `arwd`) ani EXECUTE na nowych funkcjach (było `X`); `PUBLIC` bez zmian. Test `049_default_privileges.sql`, dostosowane `046`–`048`, zasada „Granty” w `CLAUDE.md`. Na Supabase „Avero” niewgrane.
- 2026-11-28 — KRA-76: `authenticated` traci uprawnienia do sekwencji `public` (6 → 0, też domyślne), DELETE na 5 tabelach, INSERT/UPDATE na `sales_inquiries` i SELECT na 7 tabelach czytanych tylko przez RPC (uprawnienia do tabel 34 → 20). Zostają SELECT na 12 tabelach i INSERT/UPDATE na 4 tabelach CRM (`saveRecord`). Test `048_authenticated_grants.sql`. Na Supabase „Avero” niewgrane.
- 2026-11-28 — KRA-74: `anon` traci wszystkie uprawnienia do tabel, widoków i sekwencji `public` (30 grantów tabel + 2 sekwencje, 6 wpisów ACL → 0) oraz domyślne uprawnienia do nowych tabel i sekwencji. PostgREST bez sesji: HTTP 401 / `42501` zamiast HTTP 200 `[]`. Test `047_anon_no_table_access.sql`. Na Supabase „Avero” niewgrane.
- 2026-11-28 — KRA-71: rolom API odebrano TRUNCATE, REFERENCES, TRIGGER i MAINTAIN na tabelach `public` oraz EXECUTE dla `PUBLIC`/`anon` na funkcjach `public` (2 migracje). Domyślne uprawnienia zawężone. Wyjątków dla anon brak. Test `046_api_grants.sql`. Na Supabase „Avero” niewgrane.

- 2026-11-27 — M0.4 (KRA-31): silnik widoku kolekcji — `src/lib/collection/`, `src/components/collection/`, `ui/Popover`; Firmy, Osoby, Magazyn i Przeglądy na silniku z filtrami, sortowaniem, grupami i stronami w SQL (4 migracje funkcji, test `045_collection_queries.sql`); Zadania na tych samych komponentach; `collection-view.tsx` i `customer-filters.tsx` usunięte; testy `tests/collection.test.ts`, test konfliktów i istnienia klas dla nowych plików.

- 2026-11-26 — M0.3 (KRA-63) po przeglądzie: test konfliktów klas, zestawy klas z parametrami (pole Rezerwuj, Uwagi, termin w panelu, wcięcia kapsuł, odstępy komórek, krój pól), Esc i semantyka karty podglądu, „Wyczyść filtry” w archiwum, szkielety bez ról tabeli.
- 2026-11-24 — M0.3 (KRA-63): tabele w jednej linii — `src/components/table/` i `src/lib/table/`, Firmy, Osoby, Zadania i Magazyn na wspólnej tabeli (Tailwind), logo z kartą podglądu w portalu, przypięte kolumny i ←/→; testy `tests/table-logic.test.ts`.
- 2026-11-24 — M0.1 (KRA-27), poprawki po przeglądzie: zarządzanie dostępem tylko dla osób związanych z firmą, blokada w workerze w firmie powiadomienia, przełącznik bez firm portalu, zmiana firmy w innej karcie, geokodowanie per firma, konto bankowe dla biura maskowane, klucz firmy w blokadach magazynu, anon bez EXECUTE na `current_org_id`/`org_default`, straż widoków w 044.
- 2026-11-23 — M0.1 (KRA-27): wielofirmowość lokalnie — organizacje, `org_id` + RLS w każdej tabeli, RPC jako `avero_rpc`, numeracja / profil / blokada per firma, konto bankowe, przełącznik firmy w ramie; test liczności i skrypt cofający sprawdzone lokalnie; **na Supabase „Avero” nic nie wgrano** (instrukcja wyżej).

- 2026-11-23 — M0.2 (KRA-26): Tailwind v4 na tokenach (`src/app/tailwind.css`, `postcss.config.mjs`), jedna lista zmiennych w `tokens.css`, ikony Phosphor, wspólne elementy `src/components/ui/`, rama i układ list w Tailwindzie, reguła ESLint `avero/tailwind-tokens` (`eslint-rules/`); testy: kompilacja `@theme`, reguła ESLint, klasy elementów i ramy.
- 2026-11-22 — tabela modułów w `docs/PLAN.md` generowana z Linear (`scripts/linear-plan-sync.mjs`, workflow „Linear → plan”, sekret `LINEAR_API_KEY`); CI można uruchomić ręcznie (`workflow_dispatch`).
- 2026-11-22 — CI (GitHub Actions: Aplikacja, Baza danych) i ochrona `main`; gałąź i PR na moduł (`kra-…`). Lint pomija `design/**`.
- 2026-11-22 — plan wdrożenia makiet: `docs/PLAN.md` (29 modułów w 4 fazach, powiązanych z Linear); do decyzji właściciela: D2 (migracja wielofirmowości).
- 2026-11-22 — decyzja właściciela D1: Tailwind v4 na tokenach, wprowadzany stopniowo (M0.2 / KRA-26).
- 2026-11-20 — 9 poprawek zgodności z rozmową projektową (statusy, zadania, magazyn, firmy, osoby, karta firmy, skróty, silnik widoku).
- 2026-11-20 — repozytorium projektu połączone z kodem (merge `Yamal7/avero` do gałęzi `redesign-precision-ui`); uzupełniono stan implementacji.
- 2026-11-20 — utworzono plik (szablon z czatu projektowego).
