# Stan implementacji

Prowadzi kod. Czat projektowy czyta ten plik przed nowym modułem.

**Nie dopisuj tu treści modułu.** Nowy wpis: [`docs/status/KRA-<nr>.md`](status/) (utwórz plik, jeśli go nie ma). Równoległe PR-y nie konfliktują się wtedy w jednym pliku. `docs/design/HANDOFF.md` (krok 3) nadal opisuje ten plik jako miejsce wpisu — zapis modułu jest w pliku KRA, a ten dokument zostaje indeksem.

Stos: Next.js 15 (App Router), React 19, TypeScript, Supabase (Postgres z RLS, dostęp do tabel tylko przez funkcje RPC), Zod (`packages/api-client`), Vitest + testy SQL (pgTAP).

## Pliki

- [Do zrobienia (z makiet i rozmowy projektowej)](status/do-zrobienia.md)
- [Dziennik](status/dziennik.md)
- [Tailwind v4 na tokenach (M0.2) (KRA-26)](status/KRA-26.md)
- [M0.1 Wielofirmowość (KRA-27)](status/KRA-27.md)
- [M0.5 Rejestr rozszerzeń (KRA-29)](status/KRA-29.md)
- [M0.4 Silnik widoku kolekcji (KRA-31)](status/KRA-31.md)
- [M1.3 Karta urządzenia (KRA-34)](status/KRA-34.md)
- [M1.4 RW czynnika → ładunek (KRA-35)](status/KRA-35.md)
- [M1.7 Zgłoszenia (KRA-37)](status/KRA-37.md)
- [Umowy serwisowe — skupiony wycinek M1.8 (KRA-41)](status/KRA-41.md)
- [Obiekty: lista i karta OB-… (M1.1) (KRA-48)](status/KRA-48.md)
- [Tabele w jednej linii (M0.3) (KRA-63)](status/KRA-63.md)
- [M1.2 Karta firmy (KRA-64)](status/KRA-64.md)
- [Lewy panel nawigacji (M0.6) (KRA-68)](status/KRA-68.md)
- [KRA-71 Granty ról API](status/KRA-71.md)
- [Monitoring błędów: Sentry (M0.7) (KRA-73)](status/KRA-73.md)
- [KRA-74 Granty anon](status/KRA-74.md)
- [KRA-76 Granty authenticated](status/KRA-76.md)
- [KRA-77 Domyślne uprawnienia](status/KRA-77.md)
- [KRA-81 Szkielet rdzenia, katalog etapów (M1 T2)](status/KRA-81.md)
- [KRA-84 Prototyp: autor bramy z historii Linear (M1 T6)](status/KRA-84.md)
- [KRA-89 Źródła rdzenia w rdzen/ (M3 T12)](status/KRA-89.md)
- [KRA-93 CODEOWNERS według D9 (M3 T14)](status/KRA-93.md)
- [Odstępstwa od makiet](status/odstepstwa.md)
- [Pytania do projektu](status/pytania.md)

Rozwinięcia są w plikach z listy. Tabela zostaje jako skrót.

## Zaimplementowane

| Moduł / ekran | Stan | Data | Uwagi |
|---|---|---|---|
| RW czynnika → ładunek urządzenia (M1.4, KRA-35) | działa lokalnie; **na Supabase „Avero” niewgrane** | 2026-12-07 | Migracja `202612070008_rw_device_fgas.sql`: `grade` na `stock_items`, dziennik `hvacr_fgas_journal`, `apply_device_fgas_delta_from_document`, GWP fresh/reclaimed, `post_stock_document` → ładunek, `correct_stock_document`. UI podgląd skutków + pole świeży/regenerowany. Testy `056_rw_device_fgas.sql`, Vitest GWP. Szczegóły niżej › „M1.4 RW → ładunek” |
| Karta urządzenia: F-gaz, t CO₂e, CRO (M1.3, KRA-34) | działa lokalnie | 2026-12-07 | Migracja `202612070004_hvacr_device_fgas.sql`, RPC `device_detail` / `apply_device_fgas_from_document`, tabela `hvacr_device_fgas`, numer UR-n, `/dashboard/devices/[id]`, testy `055_device_fgas.sql` + `tests/fgas-thresholds.test.ts`. Szczegóły niżej › „M1.3 Karta urządzenia” |
| Karta firmy: Obiekty, Urządzenia, Umowy (M1.2, KRA-64) | działa lokalnie | 2026-12-07 | Zakładki wg planu + CRM (Zgłoszenia, Oferty, Zadania, Notatki, Osoby). RPC `customer_location_list`, `customer_device_directory`, `customer_contract_expiring`; `devices.status`; `list_service_contracts(p_customer)`. J/K zachowuje `?tab=`. Szczegóły niżej › „M1.2 Karta firmy” |
| Umowy serwisowe — skupiony wycinek M1.8 / KRA-41 | działa lokalnie | 2026-12-07 | Notion: abonament serwisowy → cykle przeglądów. Migracje `202612070001_service_contracts.sql`, `202612070002_service_contracts_list_shape.sql`; follow-up `202612070006_service_contract_code_search_path.sql` (`set search_path = ''` — doradca Supabase). UI `/dashboard/contracts`; API `/api/v1/service-contracts`; aktywacja tworzy plany przeglądów. Instrukcja: [SERVICE_CONTRACTS.md](SERVICE_CONTRACTS.md). Poza zakresem tej wersji: podpięcie widoku „Z umów”/SLA w zgłoszeniach, F-gaz, SMS, trasa, wybór terminu przez klienta. |
| Zgłoszenia serwisowe — kolekcja i podgląd (M1.7, KRA-37) | działa lokalnie | 2026-12-06 | Lista `/dashboard/service` na silniku M0.4 (`service_ticket_directory`), panel 360 px (`service_ticket_preview`, `assign_and_schedule_service_ticket`), widoki z licznikami, grupa po statusie, filtr priorytetu. Szczegóły niżej › „M1.7 Zgłoszenia” |
| Obiekty: lista i karta OB-… (M1.1, KRA-48) | działa lokalnie | 2026-12-06 | `object_directory` / `object_detail`, numer OB-n, kolekcja `/dashboard/objects`, karta z instalacjami/urządzeniami/zgłoszeniami; t CO₂e kolumna ukryta do M1.3 (pakiet HVACR). |
| Rejestr rozszerzeń i pakiet HVACR (M0.5, KRA-29) | działa lokalnie | 2026-12-06 | Rejestr TS (`src/lib/extensions/`), pakiet `src/packages/hvacr/` ładowany tylko przez katalog aplikacji; `org_packages` + `hvacr_dictionary` z RLS; RPC `list_org_packages` / `set_org_package` / `org_package_enabled`; API `GET|PUT /api/v1/packages` (+ `?view=extensions`); wyłączenie ukrywa, nie usuwa (test); Busy/samochód → Pojazd w UI magazynu. Szczegóły niżej › „M0.5 Rejestr rozszerzeń” |
| Domyślne uprawnienia: nowe tabele i funkcje `public` bez grantów dla `authenticated` (KRA-77) | działa lokalnie; **na Supabase „Avero” niewgrane** | 2026-11-28 | migracja `202611280009_default_privileges_authenticated.sql`; test `049_default_privileges.sql`. Szczegóły niżej › „KRA-77 Domyślne uprawnienia” |
| Granty authenticated: tylko używane uprawnienia w `public` (KRA-76) | działa lokalnie; **na Supabase „Avero” niewgrane** | 2026-11-28 | migracja `202611280008_revoke_authenticated_unused.sql`; test `048_authenticated_grants.sql`. Szczegóły niżej › „KRA-76 Granty authenticated” |
| Granty anon: brak dostępu do tabel i sekwencji `public` (KRA-74) | działa lokalnie; **na Supabase „Avero” niewgrane** | 2026-11-28 | migracja `202611280007_revoke_anon_tables.sql`; test `047_anon_no_table_access.sql`. Szczegóły niżej › „KRA-74 Granty anon” |
| Granty ról API: bez TRUNCATE i bez EXECUTE dla anon (KRA-71) | działa lokalnie; **na Supabase „Avero” niewgrane** | 2026-11-28 | migracje `202611280005_revoke_api_grants.sql`, `202611280006_revoke_api_maintain.sql`; test `046_api_grants.sql`. Szczegóły niżej › „KRA-71 Granty ról API” |
| Silnik widoku kolekcji: Firmy, Osoby, Magazyn, Przeglądy (M0.4, KRA-31) | działa; sprawdzone w przeglądarce: Firmy (J/K/X, grupowanie po mieście), Magazyn, Przeglądy; telefon 375 px w ciemnym motywie bez poziomego przewijania (Firmy, Magazyn, Przeglądy, Zadania). Niesprawdzone wzrokowo: okna PZ/RW/MM/WZ, Osoby, ciemny motyw na szerokim ekranie | 2026-11-27 | wspólny komponent listy `src/components/collection/` (pasek widoków, szukanie, kapsułki filtrów, sortowanie, Opcje widoku, tabela z grupami, zaznaczanie, stopka ze stronami, szkielet) i `src/components/ui/popover.tsx`; logika w `src/lib/collection/` (stan zapytania ↔ URL z Zod, zapisane widoki, kursor i zaznaczenie, konfiguracje kolekcji); filtry, sortowanie, grupowanie i strony w SQL (`customer_directory`, `people_directory`, nowe `stock_item_list`, `maintenance_schedule`); Zadania na tych samych komponentach (filtrowanie w przeglądarce). Szczegóły i instrukcja niżej › „M0.4 Silnik widoku kolekcji” |
| Lewy panel nawigacji (M0.6, KRA-68) | zaimplementowane | 2026-11-27 | Tryby desktop 232 px, 52 px i ukryty; przycisk i skrót `[`, podgląd z lewej krawędzi 8 px bez zmiany szerokości treści; preferencja `nav.panel` per użytkownik w istniejącym API, z lokalną kopią na odświeżenie. |
| Odbiór i integracje Avero | przygotowane w PR, wymagają konfiguracji hostingu i CI | 2026-11-27 | Kontekst firmy sprawdzany przez PostgREST przy odczycie i zapisie z panelu i portalu. Wdrożyć migrację przed aplikacją. Vercel Cron ma trasę GET z odrębnym sekretem. Linear → plan używa osobnego tokenu do aktualizacji PR. Odbiór z kontami i Sentry pozostaje do wykonania na stagingu. |
| Monitoring błędów: Sentry (M0.7, KRA-73, spoza planu — akceptacja właściciela 2026-11-27) | gotowe w kodzie; **wyłączone do czasu ustawienia `NEXT_PUBLIC_SENTRY_DSN` na hostingu** | 2026-11-27 | `@sentry/nextjs` (serwer, edge, przeglądarka) przez `src/instrumentation.ts` i `src/instrumentation-client.ts`, `src/app/global-error.tsx`; projekt `avero-bg/avero` (region UE); ograniczenie danych osobowych: `sendDefaultPii: false`, bez Session Replay, bez śladów konsoli; w `src/lib/monitoring/scrub.ts` (test `tests/monitoring-scrub.test.ts`) maile, telefony PL/AT i numery kont zamieniane na znaczniki, parametry URL i nagłówki według listy dozwolonych, fragment URL usuwany, extra/contexts/tags/spany czyszczone rekurencyjnie, użytkownik tylko po `id`; `error.tsx` w panelu i portalu też zgłaszają błąd. Nazw firm i osób w treści błędów regex nie wyłapie — własne `captureException` mają wysyłać tylko kody błędów; śledzenie 10% żądań; mapy źródeł tylko z `SENTRY_AUTH_TOKEN`. Do zrobienia po wyborze hostingu: DSN i token w sekretach, integracje Sentry ↔ Linear i Sentry ↔ hosting w panelu Sentry, reguła alertu na nowe błędy |
| Tabele w jednej linii · logo z kartą podglądu · przypięta kolumna (M0.3, KRA-63) | działa; sprawdzone w przeglądarce w obu motywach (Firmy z kartą podglądu, przewijanie z przypiętą kolumną przy 1000 px, Magazyn); Zadania sprawdzone tylko w pustym stanie | 2026-11-26 | wspólne komponenty `src/components/table/` (`TableScroll`, `Row`, `Cell`, `HeaderRow`/`HeaderCell`, `RowGroup`/`GroupBar`, `TableMessage`, `TableSkeleton`, `Logo`, `CustomerLogo` z kartą 280 px w portalu, rama `page-chrome.tsx`); logika w `src/lib/table/` (inicjały, kolor marki, układ kolumn i przypięcia, ←/→, pozycja karty) z testami `tests/table-logic.test.ts`; Firmy, Osoby, Zadania (lista + panel) i Magazyn (pozycje, W samochodach, panel, okna PZ/RW/MM/WZ) przeniesione na Tailwind bez `style={{}}`; szkielety `loading.tsx` dla Firm, Zadań i Magazynu |
| Wielofirmowość: organizacje, `org_id`, RLS (M0.1, KRA-27) | działa; **wgrane na Supabase „Avero” 2026-11-27** (cała historia 60 migracji — szczegóły niżej › „Stan Supabase „Avero””) | 2026-11-23 | 7 migracji `202611230001…7`; każda tabela danych ma `org_id` i politykę `org_isolation`; RPC działają jako rola `avero_rpc` bez BYPASSRLS; numeracja, profil firmy (z kontem bankowym) i blokada konta per firma; przełącznik firmy w ramie (przy >1 firmie). Szczegóły niżej › „M0.1 Wielofirmowość” |
| Tailwind v4 na tokenach · ikony Phosphor (M0.2, KRA-26) | działa | 2026-11-23 | `src/app/tailwind.css` (`@theme inline reference`, domyślne skale wyłączone, wariant `dark` = `[data-theme=dark]`, bez preflightu); warstwy `theme → legacy (globals.css, precision.css) → tokens (docs/design/tokens.css) → utilities`; wspólne elementy w `src/components/ui/` (Button, Input, Pill, TableRow — stany: hover, aktywny, fokus, wyłączony, ładowanie, pusty, błąd); rama (`app-shell.tsx`) i układ list (`list-layout.tsx`) w Tailwindzie; reguła ESLint `avero/tailwind-tokens` (wartości dowolne, odstępy spoza siatki 4 px) |
| Rama aplikacji · skróty | działa | 2026-11-20 | ⌥T / ⌘T nowa karta, ⌥1–9 / ⌘1–9 przełączanie kart; zwinięte grupy menu zapisane na koncie |
| Karta firmy · nawigacja | działa | 2026-11-20 | „2 z 4”, poprzednia / następna firma klawiszami J / K |
| Osoby | działa na danych | 2026-11-20 | kontakty firm i klienci indywidualni razem; kategorie osób; widoki Decyzyjne, Klienci indywidualni, Bez kontaktu 30 dni |
| Firmy · filtry i podsumowanie | działa na danych | 2026-11-20 | kolory kategorii z „Zarządzaj”, filtr którakolwiek / wszystkie / żadna, sortowanie po ostatnim kontakcie, widok „Bez kontaktu 30 dni”, wiersz podsumowania |
| Magazyn · reguły z rozmowy | działa na danych | 2026-11-20 | WZ, numer butli, minimum na bus i „Uzupełnij braki (N)”, szkice dokumentów, rezerwacja na zadanie, jednostka blokowana po pierwszym ruchu, ⌘↵ |
| Zadania · powiązania i panel | działa na danych | 2026-11-20 | powiązanie ze zgłoszeniem (ZG), zleceniem (ZS) lub ofertą (OF) z numerem przy tytule; osoba i termin zmieniane w panelu (biuro) |
| Zadania · statusy i tablica | działa na danych | 2026-11-20 | statusy Backlog i Do sprawdzenia; tablica 5 kolumn 1:1 z makiety |
| Statusy zgłoszeń | działa | 2026-11-20 | Nowe = przerywane kółko, Czeka na części = pomarańczowe z „!” |
| Magazyn · tabela, panel pozycji, w samochodach, PZ / MM / RW | działa na danych | 2026-11-19 | RW z ważeniem butli trafia do materiałów zlecenia; rezerwacje pod zlecenie; stan nie może zejść poniżej zera |
| Planowanie · dzień, przeciąganie, mapa | działa na danych | 2026-11-19 | geokodowanie OpenStreetMap (Nominatim, z pamięcią podręczną), czasy dojazdu, „Przydziel” |
| Zlecenie serwisowe (ZS-…) | działa na danych | 2026-11-19 | pomiary, materiały, komentarze; zamknięte zlecenie blokuje zapis |
| Zadania · lista, tablica, panel zadania | działa na danych | 2026-11-18 | numer ZD-n, priorytet, etykieta, komentarze |
| Mój dzień | działa na danych | 2026-11-18 | |
| Firmy i osoby · lista, karta firmy (przegląd) | działa częściowo | 2026-11-18 | kategorie firm, NIP, termin płatności |
| Kreator oferty | wygląd 1:1, logika częściowa | 2026-11-17 | |
| Rama aplikacji (górny pasek, karty, panel boczny) | działa | 2026-11-17 | karty ostatnich rekordów zapisywane w przeglądarce |

Ekrany przenoszone 1:1 z makiet (wartości odstępów, promieni i kolorów skopiowane z kanwy).
