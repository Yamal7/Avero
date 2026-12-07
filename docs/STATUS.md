# Stan implementacji

Prowadzi Claude Code. Czat projektowy czyta ten plik przed każdym nowym modułem. Najnowsze wpisy na górze.

Stos: Next.js 15 (App Router), React 19, TypeScript, Supabase (Postgres z RLS, dostęp do tabel tylko przez funkcje RPC), Zod (`packages/api-client`), Vitest + testy SQL (pgTAP). Gałąź robocza: `redesign-precision-ui`.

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

## Do zrobienia (z makiet i rozmowy projektowej)

- Historia F-gaz na karcie firmy, pełny dziennik CRO, parametry pracy z protokołów (dokończenie M1.3 / M1.5).
- Telefon technika, zlecenie montażu, faktura końcowa, widoki klienta (oferta, podpis, płatność), przeglądy i umowy, raporty, ustawienia.
- Wydanie czynnika (RW) zwiększa ładunek — zrobione w M1.4 (`apply_device_fgas_delta_from_document`).

## M1.4 RW czynnika → ładunek (KRA-35)

**Zrobione.** Migracja `202612070008_rw_device_fgas.sql`: kolumna `stock_items.grade` (`fresh`/`reclaimed`), tabela `hvacr_fgas_journal`, helpery `hvacr_gwp_service_allowed` / `hvacr_assert_service_gwp`, RPC `apply_device_fgas_delta_from_document` (delta ładunku + dziennik + CO₂e/CRO), rozszerzenie `post_stock_document` (RW czynnik + urządzenie + pakiet HVACR), `correct_stock_document` (storno stanu, materiałów i ładunku). API `POST /api/v1/stock/documents/correct`, `save_stock_item` z `p_grade`. UI RW: podgląd skutków (magazyn, karta urządzenia, F-gaz/CRO, koszt), ostrzeżenie GWP; edycja pozycji — świeży/regenerowany.

**Świadome odstępstwa od makiety.**
- Odzysk czynnika z urządzenia (ujemna delta z operacji „odzysk”) — poza zakresem; RW z ważeniem zawsze **dodaje** ładunek (fill/topup/other).
- Podgląd CRO w oknie RW szacuje próg jak dla pompy ciepła (bez typu instalacji z karty) — dokładne CRO po zatwierdzeniu na karcie urządzenia.
- Koszt na zleceniu: materiał z `net_cents=0` jak dotychczas (brak ceny zakupu na pozycji magazynowej).
- UI korekty RW: RPC gotowe; osobny przycisk w historii ruchów nie jest w makiecie M1.4 — korekta przez API/testy.

## M1.3 Karta urządzenia (KRA-34)

**Zrobione.** Migracje `202612070004_hvacr_device_fgas.sql`, `202612070005_hvacr_device_fgas_guard_next_due.sql`, `202612070007_hvacr_fgas_trigger_grants.sql` (+ `202612070006_service_contract_code_search_path.sql` przy okazji): `devices.device_number` + UR-n (licznik `device`), `hvacr_device_fgas` z RLS, helpery SQL (`hvacr_t_co2e`, `hvacr_leak_interval_months`, `hvacr_cro_eval`, czynniki naturalne R290/R600a/R744/R717), `device_detail`, `apply_device_fgas_from_document`, wyzwalacz blokujący UPDATE pól zablokowanych (w tym `next_due`) poza dokumentem. Test pgTAP `055_device_fgas.sql`. TS `src/lib/hvacr/fgas.ts` + Vitest `tests/fgas-thresholds.test.ts`. API `packages/api-client/src/device-detail.ts`. UI `/dashboard/devices/[id]`: rdzeń `DeviceDetailView` przyjmuje slot `fgasSection`; kompozycja w `page.tsx` ładuje `HvacrDeviceFgasSection` z pakietu gdy `extensionsForOrg` / `hvacr.device.fgas`. Linki z zakładki Urządzenia klienta i karty obiektu.

**Świadome odstępstwa od makiety.**
- Zakładka **Historia F-gaz** na karcie firmy, filtry „Tylko z obowiązkiem F-gaz” / czynnik na liście — odłożone (nie blokują scalenia).
- Pełny dziennik operacji F-gaz i wpisy CRO ze statusem — odłożone (tylko kapsułka CRO i kontrola szczelności).
- Parametry pracy (przed/po naprawie z normą), historia serwisu z dokumentami, zdjęcia, układ zasilania — sekcja informacyjna / M1.5.
- RW → ładunek na żywo — zrobione w M1.4.
- Kolumna t CO₂e na liście obiektów nadal „—” (kolumna pakietu `hvacr.objects.tco2e` bez danych agregatu).

## M1.7 Zgłoszenia (KRA-37)

**Zrobione.** Migracja `202612060003_service_tickets_collection.sql` (RPC `service_ticket_directory`, `service_ticket_preview`, `assign_and_schedule_service_ticket`; test `053_service_tickets_collection.sql`). API: schematy w `packages/api-client/src/collections.ts`, konfiguracja `serviceTicketsSpec`, ekran `src/components/service-tickets-view.tsx` + `page.tsx` / `loading.tsx`, akcje serwerowe w `service/actions.ts`. Karta `/dashboard/service/[id]` i tworzenie `/dashboard/service/new` bez zmian.

**Świadome odstępstwa od makiety.**
- Widok „Z umów” i pole `hasContract` są puste do M1.8 (umowy / SLA z umowy).
- „Reakcja” to pełne godziny od utworzenia zgłoszenia (bez odliczania SLA umowy).
- Źródło zgłoszenia w tabeli: stała ikona „wewnętrzne” (`source: internal`) — kanały e-mail / portal / Skrzynka poza zakresem.
- Moduł Skrzynka (M3.6) nie jest częścią tego modułu.
- `objectName` w RPC: `locations.name` z fallbackiem na adres (po M1.1).
- `service_ticket_preview` wymaga personelu (`staff_users`); klient portalu dostaje `42501` (test pgTAP).

## M1.2 Karta firmy (KRA-64)

**Zrobione.** Migracja `202612070003_customer_devices.sql` (`devices.status`, `customer_location_list`, `customer_device_directory`, `customer_contract_expiring`, `list_service_contracts` z `p_customer`; test `054_customer_devices.sql`). API: `packages/api-client/src/customer-devices.ts`, testy Vitest `tests/customer-devices.test.ts`. UI: zakładki na `customers/[id]/page.tsx`, komponenty `customer-objects-tab`, `customer-devices-tab`, `customer-contracts-tab`.

**Świadome odstępstwa od makiety.**
- Zakładka **Historia F-gaz** — nadal poza zakresem (lista na karcie firmy w osobnym kroku).
- Kolumna „Nr” na liście urządzeń: UR-n po backfillu numeracji; starsze wpisy bez numeru zachowują skrót z modelu/SN.
- Zakładka **Umowy** i alert o wygasającej umowie tylko dla biura (`can_manage_crm`); technik widzi Obiekty/Urządzenia/Zlecenia bez kwot umowy.
- Dodatkowe zakładki CRM (Zgłoszenia, Oferty, Zadania, Notatki, Osoby) zostają po zakładkach planu — edycja lokalizacji/instalacji/urządzeń z dawnej zakładki „Obiekty i urządzenia” przeniesiona na kartę obiektu OB-… i protokoły (bez formularzy na tej karcie).
- Filtry F-gaz na liście urządzeń klienta — M1.3b lub dokończenie listy urządzeń.

## M0.5 Rejestr rozszerzeń (KRA-29)

**Co jest gdzie.**
- `src/lib/extensions/` — typy punktów, `resolveExtensions` (rdzeń bez importu pakietów), `catalog.ts` (jedyny loader pakietów), `server.ts` (RPC → rejestr).
- `src/packages/hvacr/` — manifest P:HVACR (typy, sekcje F-gaz, kolumny, reguły GWP/kontroli, szablony, widżety, słownik, uprawnienia).
- Migracja `202612060001_org_packages.sql`: `org_packages`, `hvacr_dictionary`, RPC; seed HVACR włączony dla Kranz HVACR.
- API: `GET /api/v1/packages`, `GET /api/v1/packages?view=extensions`, `PUT /api/v1/packages` (admin; wyłączenie wymaga `confirm: true`).
- Testy: `tests/extensions.test.ts`, `supabase/tests/051_org_packages.sql`.

**Odstępstwa.**
- Kategoria magazynu `refrigerant` i pola GWP/`grade` w `stock_items` zostają w schemacie rdzenia (pełne wyodrębnienie do tabel `hvacr_*` — M3.2). Egzekucja GWP > 2500 w SQL — zrobione w M1.4.
- Ekran Ustawienia → Moduły i pakiety (M3.2) nie jest zbudowany — zarządzanie przez API.
- „Busy” w makietach: w kodzie UI magazynu „samochód” / domyślna nazwa `Bus …` → „pojazd” / `Pojazd …`; widok kolekcji „W pojazdach”.

**Pytania do projektu.** Czy kategorię `refrigerant` w magazynie przenosić do pakietu (osobna migracja danych), czy zostawić w rdzeniu jako „pozycja z partią/jednostką”, a HVACR dokłada tylko reguły i etykiety?

## M0.4 Silnik widoku kolekcji (KRA-31)

**Co jest gdzie.**
- `src/lib/collection/` — czysta logika (testy `tests/collection.test.ts`): `spec.ts` (typy konfiguracji), `query.ts` (zapytanie ↔ URL: `parseQuery`, `serializeQuery`, `queryHref`, `patchQuery`, `viewQuery`, `isFiltered`, `clearFilters`, `isDefaultQuery`, `savedQueryKey`), `views.ts` (zapisane widoki, prezentacja, migracja starego `view.tasks`, `visibleColumns`, `collectionLayout`, `collectionPrefs`), `selection.ts` (kursor, zaznaczenie, `keyCommand`), `specs.ts` (konfiguracje Firm, Osób, Magazynu, Przeglądów, Zadań), `server.ts` (`loadPreferences` dla komponentu serwerowego), `preferences.ts` (zapis z przeglądarki).
- `src/components/collection/` — `CollectionProvider` (stan listy), `CollectionViews`, `CollectionSearch`, `FilterBar`, `SortMenu`, `ViewOptionsButton` / `ViewOptions`, `CollectionNotice`, `CollectionTable`, `CollectionFooter` (bez stanu), `CollectionSkeleton` (do `loading.tsx`), `classes.ts` (wspólne zestawy klas). `src/components/ui/popover.tsx` — warstwa pływająca (portal; na telefonie arkusz na pełną szerokość).
- Parametry RPC list: `packages/api-client/src/collections.ts` (wartości sortowań, grupowań, widoków + schematy parametrów wywołań `customerDirectoryParamsSchema`, `peopleDirectoryParamsSchema`, `stockItemListParamsSchema`, `maintenanceScheduleParamsSchema`).

**Stan.** Zapytanie (widok, szukanie, filtry, sortowanie, grupowanie, strona) jest w adresie: komponent serwerowy robi `parseQuery(spec, searchParams)` (nieznane wartości → domyślne), waliduje parametry RPC schematem Zod i woła funkcję, która filtruje, sortuje, grupuje (kolejność + klucz grupy przy wierszu + liczności grup z całego wyniku) i dzieli na strony w SQL. Zmiana w pasku = nawigacja (`router.push`, tabela przyciemniona do czasu odpowiedzi). Prezentacja — widoczne kolumny i zwinięte grupy — jest w preferencjach konta `view.<id>` (`{ columns, collapsed }`), zapisane widoki w `views.<id>` (`[{ name, query, columns }]`, do 12; `query` = adres zapytania bez strony). Zastosowanie zapisanego widoku = zapis jego kolumn + nawigacja na `path?query`; aktywny widok rozpoznaje się po tym samym adresie i kolumnach. Serwer czyta preferencje razem z danymi (`loadPreferences`), więc tabela od razu ma właściwe kolumny. Zadania działają w trybie `local`: zapytanie w `view.tasks.query` (stary format `{ group, sort, showDone, showEmpty, columns, filters }` i stare zapisane widoki `{ name, state }` są przepisywane przy odczycie).

**Klawiatura** (poza polami edycji i oknami modalnymi): J / K — kursor (fokus na wierszu, przewinięcie do niego; panel Magazynu i Zadań podąża za kursorem), Shift+J / Shift+K — rozszerza zaznaczenie, X — zaznacz / odznacz wiersz pod kursorem, Shift+X — zakres od ostatnio przełączonego, ↵ — otwiera wiersz (pierwszy link wiersza albo `onActivate`), Esc — czyści zaznaczenie, bez zaznaczenia zamyka panel, `]` — panel, V — Opcje widoku, `/` — szukanie, F — filtr (w Zadaniach: pole szukania). Mysz: klik w wiersz — kursor / panel, ⌘/Ctrl+klik — zaznacz, Shift+klik — zakres; pole zaznaczenia w pierwszej kolumnie i „zaznacz wszystkie widoczne” w nagłówku. W warstwach: ↑ / ↓ / Home / End po pozycjach, Esc zamyka i wraca fokusem do przycisku.

**Jak dodać kolekcję w kolejnym module (instrukcja dla wykonawców).**
1. RPC listy: parametry `p_search`, `p_view`, filtry, `p_sort`, `p_group`, `p_page` z walidacją (`22023`) i kolejnością w SQL (`row_number() over (order by klucz grupy, sortowanie, id)`), zwrot `{ total, groups: [{ key, label?, count }], items: [...{ group }] }`; `security definer` + `alter function … owner to avero_rpc`; test pgTAP z izolacją firm (wzór: `supabase/tests/045_collection_queries.sql`). Wartości parametrów dopisz w `packages/api-client/src/collections.ts`.
2. Konfiguracja w `src/lib/collection/specs.ts`: `id` (klucz preferencji), `path`, `fixed` / `context` (stałe i przenoszone parametry), `views` (z domyślnym `sort` / `group` widoku; `custom: true` = osobny ekran jak macierz „W samochodach”), `sorts`, `groups`, `filters` (`multi` z `options` albo dowolnymi wartościami i `modeKey` any/all/none, `toggle`, `dates` = zakres `od~do`), `columns` (`ColumnSpec` z M0.3 + `label`, `hideable`, `hidden`), `pageSize`, `selectable`. Test spójności z RPC dopisz w `tests/collection.test.ts`.
3. Strona serwerowa: `parseQuery` → schemat parametrów → `db.rpc` + `loadPreferences(db)` → `<CollectionProvider spec query prefs>` z `TablePage`, `Toolbar` (`CollectionViews`, `ViewOptionsButton`, akcje ekranu), drugim paskiem (`CollectionSearch`, `FilterBar options manage`, `SortMenu`), `CollectionTable` (`layout = collectionLayout(spec, prefs.presentation.columns)`, `header` i komórki `<Cell>` tylko dla widocznych kolumn, `groups` z RPC, `message` = `TableMessage` z rozróżnieniem błąd / „Wyczyść filtry” (`isFiltered`, `clearFilters`) / brak danych) i `CollectionFooter`; `loading.tsx` = `CollectionSkeleton`. Ekran kliencki z panelem (Magazyn) podaje `onEscape`, `onPanel`, `onCursor`, a `CollectionTable` — `activeId` i `onActivate`.
4. Akcje zbiorcze: gniazdo `actions` w `CollectionTable` (pasek „Zaznaczone: N · Wyczyść”); komponent akcji czyta `useCollection().selection.selected`.
5. Nowe pliki z klasami dopisz do `tests/class-conflicts.test.ts` (sprawdza konflikty i to, że każda klasa istnieje w `@theme`).

**Migracje** (tylko funkcje; bez zmian danych, polityk i grantów poza `execute … to authenticated` jak dotąd): `202611280001_customer_directory_groups.sql` — `customer_directory(text,boolean,text,integer,text[],text,text,text,text)` (nowe `p_group` none|category|city, `p_sort` + devices|revenue, `group` przy wierszu, `groups`); `202611280002_people_directory_sort.sql` — `people_directory(text,text,integer,text)` (`p_sort` name|last_contact); `202611280003_stock_item_list.sql` — nowa `stock_item_list(text,text,text[],text,text,integer)`; `202611280004_maintenance_schedule_sort.sql` — `maintenance_schedule(text,text,integer,uuid,text)` (`p_sort` due|customer|title). Stare sygnatury usunięte (bez przeciążeń). `GET /api/v1/maintenance-plans` przyjmuje `sort`.

**Zachowanie po przeglądzie (2026-11-27).**
- Filtr wielokrotny i filtr dat zatwierdza tylko „Zastosuj” (↵ w polu szukania lub dat); Esc i klik poza warstwą zamykają bez zmian (wcześniej filtr kategorii zapisywał wybór przy zamknięciu).
- Warstwy pływające tworzą stos — Esc i klik poza zamykają tylko górną.
- Zwinięcie grupy odznacza jej wiersze; zaznaczenie (pasek „Zaznaczone: N”, przyszłe akcje zbiorcze) zawiera wyłącznie widoczne wiersze bieżącej strony.
- Zapisanych widoków jest najwyżej 12: przy komplecie nowa nazwa daje komunikat „Masz już 12 widoków. Usuń jeden, żeby zapisać następny.” (istniejący widok można nadpisać); wcześniej najstarszy był cicho usuwany.
- Nieudany zapis kolumn przywraca poprzedni wybór kapsułek i pokazuje błąd.
- Strona poza zakresem (np. `?page=9` przy 2 stronach) przekierowuje na ostatnią stronę wyniku (Firmy, Osoby, Magazyn, Przeglądy).
- Magazyn: panel pozycji otwiera się sam tylko na szerokim ekranie (> 1100 px); węższy ekran (panel jako nakładka, telefon) pokazuje listę, a panel otwiera wybór pozycji (klik, ↵). J / K przy zamkniętym panelu tylko przesuwa kursor.
- Zadania: w trakcie zapisu (status, plan, komentarz) J / K / X / ↵ listy nie działają.
- `/` działa także z Shiftem (układy klawiatury, w których `/` = Shift+7).
- `customer_directory` liczy miasto pierwszej lokalizacji dla całego wyniku tylko przy grupowaniu po mieście; wiersze strony dostają miasto jak dotąd.

**Testy bazy.** `pnpm db:test` uruchamiaj na czystej bazie (`pnpm db:reset` przed testami) — testy 008, 021, 031, 036 liczą wiersze globalnie i nie przechodzą, gdy w bazie są dane testowe wgrane ręcznie.

**Ograniczenia.**
- Zadania: filtrowanie, sortowanie i grupowanie nadal na 20 wczytanych zadaniach w przeglądarce (`my_crm_tasks` bez tych parametrów) — poza kryteriami M0.4; tryb `local` silnika jest gotowy do zamiany na `url`, gdy RPC dostanie parametry. Zadania nie mają kolumny zaznaczenia (bez akcji zbiorczych X nic nie robi).
- Pasek zaznaczonych nie ma jeszcze akcji domenowych (gniazdo dla M1.7 / M1.8 / M2.x).
- Szukanie zatwierdza się ↵ (bez wyszukiwania w trakcie pisania — każda zmiana to zapytanie do serwera); wyczyszczenie pola od razu wraca do pełnej listy.
- Grupowanie Firm po kategorii bierze pierwszą kategorię firmy (firma z kilkoma kategoriami jest w jednej grupie); po mieście — pierwszą lokalizację.
- Magazyn: strona 50 pozycji; okna dokumentów i „W samochodach” nadal dostają wszystkie pozycje ze `stock_overview` (wybór dowolnej pozycji w PZ/RW).
- Osoby › „Zarchiwizowane” (klienci indywidualni z archiwum) mają stałe kolumny bez Opcji kolumn.
- Wyglądu nie sprawdzono w przeglądarce (zrobi to koordynator) — strony renderują się bez błędów na danych testowych (curl z sesją lokalną).

## KRA-77 Domyślne uprawnienia

**Co zmieniono** (decyzja właściciela, cd. KRA-71/74/76; tylko zawężenie, istniejące obiekty, granty i dane bez zmian) — migracja `202611280009_default_privileges_authenticated.sql`: `alter default privileges for role postgres in schema public revoke all on tables from authenticated` oraz `… revoke execute on functions from authenticated`.

`pg_default_acl` (rola `postgres`, schemat `public`):

| Typ | Przed | Po |
|---|---|---|
| `r` tabele/widoki | `postgres=arwdDxtm, authenticated=arwd, service_role=arwdDxtm, avero_rpc=arwd` | `postgres=arwdDxtm, service_role=arwdDxtm, avero_rpc=arwd` |
| `f` funkcje | `postgres=X, authenticated=X, service_role=X, avero_rpc=X` | `postgres=X, service_role=X, avero_rpc=X` |
| `S` sekwencje | `postgres=rwU, service_role=rwU, avero_rpc=rwU` (od KRA-76) | bez zmian |

**Co to daje:** nowa tabela, widok lub sekwencja utworzone migracją bez jawnego GRANT są dla `authenticated` zamknięte (`42501`) — dostęp przez RPC; bezpośredni grant tylko jawnie, z uzasadnieniem i wpisem do listy dozwolonych w teście 048. Nowa funkcja nie dostaje osobnego wpisu EXECUTE dla `authenticated`.

**Czego nie daje:** EXECUTE dla `PUBLIC` na nowej funkcji to wbudowana, globalna wartość Postgresa (nie wpis schematu) — `authenticated` nadal wykona nową funkcję przez `PUBLIC`, dopóki migracja nie zrobi `revoke all … from public, anon, authenticated` (zasada w `CLAUDE.md` bez zmian). Globalnego odebrania świadomie nie robimy (KRA-71: objęłoby `pg_temp` i inne schematy). Funkcje w `pg_temp` nie podlegają domyślnym uprawnieniom schematu `public` — potwierdzone testem 049 (`authenticated` je wykonuje). Domyślne uprawnienia `supabase_admin` w `public` (obiekty platformy) są poza zasięgiem `postgres`.

**Zapytanie kontrolne po wgraniu na „Avero”** (SQL Editor; wynik = 0):
```sql
select count(*) from pg_default_acl d, aclexplode(d.defaclacl) a
where d.defaclrole = 'postgres'::regrole and d.defaclnamespace in (0, 'public'::regnamespace)
  and a.grantee in ('authenticated'::regrole, 'anon'::regrole);
```
`defaclnamespace = 0` to globalne domyślne uprawnienia — rewizja na poziomie schematu ich nie usuwa, więc zapytanie sprawdza oba poziomy. Sprawdzenie skutku (wynik `f`): `begin; create table public.kra77_check(id int); select has_table_privilege('authenticated','public.kra77_check','select'); rollback;`.
Podgląd: `select defaclobjtype, defaclacl from pg_default_acl where defaclrole='postgres'::regrole and defaclnamespace='public'::regnamespace;` — oczekiwane jak w kolumnie „Po”.

**Testy:** nowy `049_default_privileges.sql` (brak `authenticated`/`anon` w `pg_default_acl` dla `postgres`/`public`; `service_role` i `avero_rpc` zachowują domyślne uprawnienia do tabel, sekwencji i funkcji; nowa tabela, widok, sekwencja i identity bez uprawnień `authenticated`, odczyt → 42501; nowa funkcja bez wpisu `authenticated`, wykonywalna tylko przez `PUBLIC`, po `revoke … from public` zamknięta, jawny `grant execute` działa; funkcja `pg_temp` wykonywalna dla `authenticated`). Dostosowane do stanu docelowego: `046` (sonda funkcji po revoke zamknięta dla `authenticated` zamiast asercji informacyjnej), `047` („authenticated keeps default table grants” → „gets no default table grants”), `048` (sonda nie odbiera już grantów ręcznie; zapytanie kontrolne = 0 po utworzeniu nowej tabeli i sekwencji). Testy `002` i `009` tworzą w `public` funkcje wyzwalaczy — EXECUTE nie jest sprawdzane przy odpaleniu wyzwalacza, bez zmian.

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

**Sprawdzone lokalnie:** PostgREST z sesją `biuro.m04@example.invalid`: `customers` → 200, `PATCH locations` → 204, `work_orders`, `sales_inquiries`, `PATCH sales_inquiries`, `DELETE customers`, `audit_logs` → 403 (`42501`). Serwer deweloperski z sesją (wykonawca, curl): `/dashboard`, Firmy, karta firmy, Magazyn, Przeglądy, Zadania, Kalendarz, Instalacje, Katalog, Serwis, Oferty, Realizacje → 200 bez komunikatów błędu. Koordynator w przeglądarce, po migracji KRA-76: lista Firm i karta firmy „Hotel Bryza Jurata” działają. Przegląd: zapisy `saveRecord` / archiwizacja klienta (INSERT/UPDATE … RETURNING na customers, locations, installations, devices) i RPC list (oferty, realizacje, przeglądy, kalendarz, zgłoszenia, katalog, magazyn) → 200; `offer_detail` i `work_order_detail` tylko analiza statyczna i pgTAP (brak lokalnych ofert i realizacji).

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
Jeśli wynik > 0: `select c.relname, a.privilege_type, a.grantor::regrole from pg_class c, aclexplode(c.relacl) a where c.relnamespace = 'public'::regnamespace and a.grantee = 'authenticated'::regrole;` i zgłosić koordynatorowi (grant innego grantora niż `postgres` REVOKE pomija z ostrzeżeniem).

**Testy:** nowy `048_authenticated_grants.sql` (lista dozwolonych w obie strony, brak uprawnień do kolumn i sekwencji, domyślne uprawnienia nowej sekwencji i identity, zapytanie kontrolne z kontrolą negatywną: grant dla `PUBLIC` na sekwencję, DELETE, grant na kolumnę; personel zapisuje CRM bezpośrednio, audyt dalej się zapisuje, `nextval`, DELETE, zapis `sales_inquiries` i odczyt 7 tabel → 42501, `search_customers` i polityka storage działają). W `047` asercje „stan obecny, do decyzji” zastąpione stanem docelowym. W `002`, `012`–`016` sprawdzenia izolacji „0 wierszy” na tabelach bez SELECT zmienione na 42501, a odczyty kontrolne stanu po RPC (`customer_import_batches`, `offer_publications.accepted_by`) przeniesione na rolę `postgres`.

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
Jeśli wynik > 0, pomocniczo pokaż grantora (to zapytanie widzi tylko jawne wpisy dla `anon`, bez `PUBLIC` i kolumn): `select c.relname, a.privilege_type, a.grantor::regrole from pg_class c, aclexplode(c.relacl) a where c.relnamespace = 'public'::regnamespace and a.grantee = 'anon'::regrole;` — wtedy zgłosić koordynatorowi, nie poprawiać ręcznie. Zostaje znane ograniczenie z KRA-71: domyślne uprawnienia `supabase_admin` w `public` dają `anon` dostęp do obiektów tworzonych przez tę rolę (np. rozszerzenie włączone z panelu do `public`); dziś takich nie ma, a test 047 wyłapie je lokalnie.

**Testy:** nowy `047_anon_no_table_access.sql` (brak uprawnień `anon` do tabel, kolumn i sekwencji `public`; tabela, widok, sekwencja i identity utworzone w teście nic nie dają `anon`; `authenticated`/`service_role`/`avero_rpc` zachowują domyślne granty do tabel; zapytanie kontrolne = 0 i wyłapuje granty dla `PUBLIC` na sekwencję i kolumnę (kontrola negatywna); `anon` dostaje 42501 na 9 tabelach rdzenia, INSERT/UPDATE/DELETE i `nextval`; personel czyta przez RLS). W `043_organizations.sql` i `046_api_grants.sql` oczekiwanie „anon widzi 0 wierszy” zmienione na 42501.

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

## M0.1 Wielofirmowość (KRA-27)

**Jak działa izolacja.** Firma = wiersz `organizations`; wszystko sprzed M0.1 należy do „Kranz HVACR” (`0a000000-0000-4000-8000-000000000001`). Każda tabela danych ma `org_id not null` (FK, indeks, domyślnie `org_default()` = aktywna firma) i dwie polityki: `org_isolation` — *restrictive*, dla wszystkich ról, `org_id = (select current_org_id())` przy odczycie i zapisie — oraz `rpc_access` (permissive) dla roli `avero_rpc`. Funkcje RPC `security definer` mają właściciela `avero_rpc` (bez BYPASSRLS, bez członkostwa w `postgres`), więc polityka działa także wewnątrz RPC — bez przepisywania ~200 funkcji (próba na jednej tabeli i jednym RPC udana; plan zapasowy niepotrzebny). `current_org_id()` = wybrana firma (`org_active`), jeśli osoba nadal do niej należy i nie jest w niej zablokowana → najstarsze członkostwo pracownika → firma klienta portalu (`customer_memberships`); bez dostępu `null` (nic nie widać). Role pracowników są w `org_members(org_id, user_id, role)` (dawna tabela `staff_users`, te same wiersze); `staff_users` zostaje **widokiem zgodności** (`security_invoker`) — helpery ról (`is_staff`, `can_manage_crm`, `is_admin`, `stock_is_staff`, `current_access`…) czytają go bez zmian i widzą członków aktywnej firmy. Pliki w `hvac-documents` bez zmian ścieżek — dostęp przez `documents` (z `org_isolation`). Konta (`auth.users`, RLS bez polityk) RPC czytają przez widok `public.auth_user_directory` (tylko `avero_rpc`); 15 funkcji przepisano automatycznie `auth.users → public.auth_user_directory`.

**Wyjątki (pilnuje `supabase/tests/044_org_guard.sql`).** Tabele bez `org_id`: `organizations`, `org_active` (wybór firmy), `user_preferences`, `notification_preferences`, `notification_email_preferences` (ustawienia osobiste konta, zawsze dla `auth.uid()`). `geocode_cache` ma od przeglądu `org_id` (pamięć geokodowania per firma — firma nie nadpisuje cudzych współrzędnych i nie sprawdzi, czy ktoś geokodował adres). Każdy widok w `public` jest `security_invoker` albo niedostępny dla `anon`/`authenticated` (`staff_users` — invoker; `auth_user_directory` — tylko `avero_rpc`). `current_org_id()` i `org_default()` nie mają EXECUTE dla `anon` (anon nie ma żadnej polityki permissive, więc nie są potrzebne — testy 001–044 to potwierdzają). Funkcje `security definer` jako `postgres`: `current_org_id`, `org_default`, `my_organizations`, `set_active_org`, `account_enabled`, `account_enabled_in` (muszą widzieć członkostwa / blokady we wszystkich firmach osoby), worker poczty (`prepare_/claim_/bind_/finish_notification_email`, `notification_email_checks`, `finish_notification_email_check`, `assert_email_worker`, `email_job_eligible` — rola `service_role` bez użytkownika; czytają kolejkę wszystkich firm, blokadę i rolę sprawdzają w firmie powiadomienia (`account_enabled_in(osoba, firma)`); tylko `prepare_notification_emails` i `email_job_eligible` na czas wywołania ustawiają `request.jwt.claim.sub` na odbiorcę, więc źródła powiadomień widzą jego aktywną firmę), `accept_access_invitation`, `read_my_invitation` (zaproszony nie należy jeszcze do firmy; warunki wskazują firmę zaproszenia jawnie) i wszystkie funkcje wyzwalaczy. `next_org_number` jest `security invoker`.

**Numeracja per firma.** `org_doc_counters(org_id, kind, period, last)` (dawne `stock_doc_counters`, wiersze zostają) i wyzwalacz `assign_org_number`: ZS `ticket`, PS `protocol`, OF `offer`, ZL `work_order`, PM `handover`, ZD `task` (nowa firma od ZD-100, jak dotąd), PZ/MM/RW/WZ na miesiąc. Kolumny identity i sekwencja zadań usunięte; liczniki Kranz HVACR = większe z (maksimum w tabeli, ostatnia wartość sekwencji) — istniejące numery bez zmian (test liczności porównuje odcisk id → numer). Unikalności w obrębie firmy: numery dokumentów, kod katalogu, kod pozycji magazynu, bus technika, kolor kategorii, profil firmy, blokada konta, adres w pamięci geokodowania. Blokady doradcze magazynu (`post_stock_document`, `refill_vehicles`) mają klucz z firmą. Nowa firma dostaje własny „Magazyn główny” (wyzwalacz na `organizations`); `refill_vehicles` szuka magazynu głównego aktywnej firmy zamiast stałego id.

**Aplikacja.** RPC `my_organizations()` / `set_active_org(p_org)`; endpoint `GET|PUT /api/v1/me/organization` (Zod: `organizationsSchema`, `setActiveOrganizationSchema` w `@hvac/api-client`); przełącznik `src/components/org-switcher.tsx` w ramie — tylko przy >1 firmie (menu: J/K lub ↑↓, Home/End, Enter, Esc; stany: ładowanie przy przełączaniu, błąd w menu; oba motywy; zrzuty `docs/zrzuty/m0-1/`). Po przełączeniu `router.replace('/dashboard')` + `router.refresh()`. Nazwa firmy w ramie = aktywna organizacja (dla każdej roli). Profil firmy per organizacja; nowe pole `bankAccount` (IBAN lub 26 cyfr, suma kontrolna mod 97 — `valid_bank_account` w SQL i `bankAccountSchema` w Zod), pełny numer zwraca `company_profile()` tylko administratorowi, biuro dostaje `•••• 1234` (schemat odczytu przyjmuje wersję maskowaną, schemat zapisu nie); w formularzu administratora maskowane poza edycją; nie trafia do dokumentu oferty. Przełącznik w ramie pracownika pokazuje tylko firmy z rolą pracownika (firmy, w których osoba jest wyłącznie klientem portalu, pomija; `PUT /api/v1/me/organization` odrzuca taki wybór 403). **Kilka kart:** po powrocie do karty (`focus` / `visibilitychange`) przełącznik pyta o aktywną firmę; jeśli zmieniono ją w innej karcie — komunikat „Firmę zmieniono w innej karcie…” i `router.refresh()`. Ograniczenie: formularz w trakcie edycji (np. niezapisana oferta) odświeżenie może wyczyścić; zapis wykonany w starej karcie przed powrotem do niej trafiłby do nowej aktywnej firmy (RLS zapisuje w aktywnej firmie), a zapis rekordu ze starej firmy zostanie odrzucony, bo rekord nie jest już widoczny.

**Testy.** pgTAP `043_organizations.sql` (dwie firmy z pracownikami i klientami portalu; pętla po wszystkich tabelach z `org_id`: rola RPC w kontekście firmy A nie widzi, nie zmienia i nie usuwa wierszy B; bezpośredni SELECT; RPC odczytu i zapisu, magazyn, oferty, profil, lista osób, portal, numeracja, przełączanie, blokada per firma, zaproszenie; sprawdzone mutacją — usunięcie polityki na `customers`/`crm_notes` daje 7 czerwonych asercji), `044_org_guard.sql` (straż: `org_id`, polityki, właściciel `avero_rpc`, `search_path`, widoki, EXECUTE dla anon). Po przeglądzie 043 sprawdza też: admin A nie nada roli, dostępu do klienta ani blokady osobie z B (jej firma i lista użytkowników A bez zmian), lista osób bez odwołanych zaproszeń, worker kolejkuje i wysyła e-mail z firmy B osobie zablokowanej tylko w A (i nie wysyła po blokadzie w B), geokodowanie per firma, biuro widzi tylko 4 cyfry konta. Testy 001–042 przechodzą bez zmian (fixture jako `postgres` dostaje jedyną firmę przez `org_default()`). Vitest: `tests/organizations.test.ts`, `tests/organization-api.test.ts`.

**Test liczności (D2).** `scripts/db/m0-1-count-check.sh [--rollback]` — lokalnie: baza do `202611200008`, dane we wszystkich 59 tabelach (odtworzone testy 001–042 z COMMIT, każdy plik z własną przestrzenią UUID — `scripts/db/m0-1-fixture.sh`, `m0-1-remap.pl`; plus `m0-1-fixture-gaps.sql`), migracje M0.1, porównanie. Wynik 2026-11-23: 59 tabel, 2530 wierszy — **każda tabela ma po migracji tyle samo wierszy** (`staff_users` → `org_members` 123/123; `stock_doc_counters` → `org_doc_counters` 4 → 10 = te same 4 + 6 nowych liczników ZS/PS/OF/ZL/PM/ZD); numery dokumentów 7 rodzajów bez zmian; wszystkie wiersze 56 tabel z `org_id` należą do „Kranz HVACR” (wynik powtórzony 2026-11-24 po poprawkach z przeglądu — taki sam). Plik `031_notification_email.sql` jest przy odtwarzaniu pomijany („Lease unavailable”: test bierze pierwsze zadanie z kolejki, a w kolejce są już zadania z wcześniejszych plików) — tabele poczty uzupełnia `m0-1-fixture-gaps.sql`. **Cofnięcie** (`--rollback`): te same liczby we wszystkich 59 tabelach, numery bez zmian, schemat `public` identyczny jak przed M0.1 (odcisk kolumn, ograniczeń, indeksów, polityk, funkcji z treścią / właścicielem / uprawnieniami, widoków, wyzwalaczy), rola `avero_rpc` usunięta.

**Skrypt cofający.** `supabase/rollback/m0-1-organizations-down.sql` (poza `migrations/`). Przerywa bez zmian, jeśli istnieje firma inna niż Kranz HVACR. Wiersze zostają; znikają: kolumny `org_id`, `organizations`, `org_active`, liczniki inne niż PZ/MM/RW/WZ, pole `bankAccount` w profilu (stary schemat go odrzuca). Kolumny identity wracają od bieżącego stanu liczników.

**Dla kolejnych modułów.** Nowa tabela: `org_id uuid not null default public.org_default() references public.organizations(id)` + indeks + polityki `org_isolation` (restrictive) i `rpc_access` (jak w `202611230002_org_id_columns.sql`). Nowa funkcja `security definer`: `alter function … owner to avero_rpc;`. Unikalności biznesowe — z `org_id`. Test 044 nie przepuści braków. Warto dopisać to do `CLAUDE.md` (decyzja koordynatora / właściciela).

### Stan Supabase „Avero” (2026-11-27)

**Prototyp usunięty.** Projekt `vxifjnmxdamgzziozewj` miał wcześniejszy prototyp z 13 listopada: 2 własne migracje (`01_tenancy_base`, `02_core_service`), tabele `companies`, `clients`, `sites`, `service_orders`… oraz wyzwalacz `on_auth_user_created` na `auth.users`. Nie miał żadnej z migracji repo. Był pusty poza słownikiem 15 czynników chłodniczych w tabeli `refrigerants`; jego kopia jest w CSV u koordynatora, w repo nie ma odpowiednika tej tabeli. Prototyp usunięto za zgodą właściciela.

**Wgranie.** Właściciel wgrał `supabase db push --linked` całą historię repo (60 migracji, `202610240001` … `202611230007`, w tym M0.1). Dane prototypu nie wymagały przeniesienia, więc test liczności i skrypt cofający nie były potrzebne.

**Sprawdzone po wgraniu (MCP Supabase):**
- historia: 60 wersji;
- organizacje: tylko „Kranz HVACR”;
- `avero_rpc`: bez BYPASSRLS i bez logowania;
- 61 tabel, wszystkie z RLS;
- 57 kolumn `org_id`, wszystkie `not null`;
- każda tabela z `org_id` (poza `org_active`) ma politykę restrictive;
- 181 funkcji `security definer` ma właściciela `avero_rpc`, a 22 pozostałe zgadzają się z wyjątkami z `044_org_guard.sql` (w tym funkcje wyzwalaczy);
- bucket `hvac-documents` jest prywatny;
- na `auth.users` nie ma wyzwalaczy.

**Test izolacji na żywej bazie** (transakcja zakończona celowym błędem, nic nie zostało zapisane):
- użytkownik Kranz widzi tylko klienta Kranz i nie zmieni klienta firmy B (0 wierszy); `my_organizations()` zwraca mu tylko Kranz;
- użytkownik firmy B widzi tylko swojego klienta;
- `anon` nie widzi nic;
- `authenticated` nie czyta `organizations` bezpośrednio.

**Doradca bezpieczeństwa Supabase:** same ostrzeżenia, bez błędów.
- 158 funkcji `security definer` dostępnych dla `authenticated` — to model RPC, zamierzone.
- 5 funkcji wykonywalnych przez `anon`: `is_staff`, `can_access_customer`, `customer_for_installation`, `customer_for_ticket`, `audit_crm_change`. Granty pochodzą z `202610240001_core.sql`. Dzięki izolacji anon nie dostaje przez nie danych, ale EXECUTE do odebrania — dopisane do KRA-71.

Baza nie ma jeszcze kont ani danych. Pierwszy administrator Kranz i import klientów to osobny krok (pilotaż).

**Do wgrania przez właściciela (KRA-71, 2026-11-28):** `202611280005_revoke_api_grants.sql` i `202611280006_revoke_api_maintain.sql` → `supabase db push --linked`. Migracje tylko odbierają uprawnienia i nie zmieniają danych. Kolejność: najpierw migracje KRA-31 (`202611280001…4`), jeśli jeszcze ich nie wgrano. Po wgraniu doradca bezpieczeństwa nie powinien już wskazywać 5 funkcji dostępnych dla `anon`. Sprawdzenie w SQL Editor: `select count(*) from pg_proc where pronamespace='public'::regnamespace and has_function_privilege('anon',oid,'execute');` → 0 oraz `select count(*) from pg_class c cross join (values('anon'),('authenticated')) r(x) where c.relnamespace='public'::regnamespace and c.relkind in ('r','v','m','p','f') and (has_table_privilege(r.x,c.oid,'truncate') or has_table_privilege(r.x,c.oid,'maintain'));` → 0. Drugie zapytanie jest potrzebne, bo na Supabase `postgres` nie jest superuserem: jeśli któryś grant nadał inny grantor, REVOKE kończy się tylko ostrzeżeniem i niczego nie odbiera. Zostaje znane ograniczenie: domyślne uprawnienia roli `supabase_admin` w `public` nadal dają `anon` dostęp do obiektów, które utworzy ona sama (np. rozszerzenie włączone z panelu do `public`) — dziś takich obiektów nie ma, a test 046 wyłapie je lokalnie.

**Do wgrania przez właściciela (KRA-74, 2026-11-28):** `202611280007_revoke_anon_tables.sql` → `supabase db push --linked`, po migracjach KRA-71. Tylko odbiera uprawnienia `anon`, dane bez zmian. Sprawdzenie: zapytanie kontrolne w sekcji „KRA-74 Granty anon” → 0.

**Do wgrania przez właściciela (KRA-76, 2026-11-28):** `202611280008_revoke_authenticated_unused.sql` → `supabase db push --linked`, po migracjach KRA-74. Tylko odbiera uprawnienia `authenticated`, dane bez zmian. Kod aplikacji bez zmian — migracja nie wymaga nowej wersji aplikacji. Sprawdzenie: zapytanie kontrolne w sekcji „KRA-76 Granty authenticated” → 0.

**Do wgrania przez właściciela (KRA-77, 2026-11-28):** `202611280009_default_privileges_authenticated.sql` → `supabase db push --linked`, po migracji KRA-76. Zmienia tylko domyślne uprawnienia dla przyszłych obiektów; istniejące granty i dane bez zmian, kod aplikacji bez zmian. Sprawdzenie: zapytanie kontrolne w sekcji „KRA-77 Domyślne uprawnienia” → 0.

### Wgranie na Supabase „Avero” — instrukcja dla właściciela (wykonane 2026-11-27; zostaje jako wzór dla kolejnych migracji)

Claude Code niczego nie wgrywa na projekt „Avero”. Kolejność:
1. **Sprawdzenie przed.** W SQL Editor: `select version();` (wymagany Postgres ≥ 15 — `on delete set null (kolumna)`); `select rolcreaterole, rolbypassrls from pg_roles where rolname='postgres';` (oba `true`); `select admin_option from pg_auth_members where roleid='authenticated'::regrole and member='postgres'::regrole;` (`true` — migracja wykonuje `grant authenticated to avero_rpc`); `select has_table_privilege('postgres','auth.users','select');` (`true` — widok `auth_user_directory`). Zapisz wynik zapytania liczności (to samo co w `scripts/db/m0-1-count-check.sh`, funkcja `counts`) — do porównania.
2. **Kopia zapasowa.** Dashboard › Database › Backups (punkt przywracania) **oraz** lokalny zrzut: `supabase db dump --linked -f backup-przed-m0-1-schemat.sql` i `supabase db dump --linked --data-only -f backup-przed-m0-1-dane.sql`.
3. **Wgranie w jednej transakcji** (żeby nie zostać w połowie): `supabase db push --linked --dry-run` (powinno pokazać tylko `202611230001…7`), potem `cat supabase/migrations/20261123000[1-7]_*.sql | psql "$AVERO_DB_URL" -v ON_ERROR_STOP=1 -1` i zapis historii: `supabase migration repair --linked --status applied 202611230001 202611230002 202611230003 202611230004 202611230005 202611230006 202611230007`. (Prościej `supabase db push --linked` — ale każda migracja idzie wtedy osobno.)
4. **Sprawdzenie po.** `select name from public.organizations;` → tylko „Kranz HVACR”; liczności jak w kroku 1 (`staff_users` → `org_members`, `stock_doc_counters` → `org_doc_counters` +6); `select count(*) from information_schema.columns where table_schema='public' and column_name='org_id';` → 57 (56 tabel + `org_active`); `select count(*) from pg_proc where pronamespace='public'::regnamespace and pg_get_userbyid(proowner)='avero_rpc';` > 0; zalogowanie w aplikacji: rama pokazuje „Kranz HVACR”, listy (Firmy, Zgłoszenia, Magazyn, Oferty) mają te same dane, nowy numer zgłoszenia / zadania / PZ kontynuuje dotychczasową numerację; worker poczty (`pnpm notifications:worker`) przechodzi bez błędów.
5. **Cofnięcie (gdy coś nie działa).** `psql "$AVERO_DB_URL" -v ON_ERROR_STOP=1 -1 -f supabase/rollback/m0-1-organizations-down.sql`, potem `supabase migration repair --linked --status reverted 202611230001 … 202611230007` i wdrożenie aplikacji sprzed M0.1 (kod M0.1 wymaga nowych RPC). Ostateczność: przywrócenie kopii z kroku 2.

## Odstępstwa od makiet

- M0.6: zwinięty panel ma poziomy padding 4 px z siatki aplikacji (makieta 6 px), przy zachowaniu 52 px szerokości i wyśrodkowania ikon. Przy podglądzie panel zamyka się także po Escape lub wyborze odnośnika. Na telefonie zostaje dotychczasowe menu wysuwane z przycisku.

Co świadomie zrobiono inaczej niż w `docs/design/` i dlaczego.

- **Mapa:** kafelki OpenStreetMap z nakładką SVG zamiast MapLibre. Nie wymaga nowej biblioteki; do zmiany po zgodzie właściciela.
- **Ikony (M0.2):** Phosphor Regular (`@phosphor-icons/react/ssr`, działa w komponentach serwerowych). `src/components/icon.tsx` zostaje jako mapa nazw → Phosphor, bo nawigacja, paleta poleceń i portal podają ikonę jako daną (`icon: 'cube'`); własnych ścieżek SVG już nie ma. `design-icons.tsx` usunięty: glify stanu (status zadania i zgłoszenia, priorytet, awatar) są w `src/components/glyphs.tsx` — to rysunki stanu, zostają własnym SVG; etykiety i helpery w `src/lib/tasks/labels.ts`. Wyjątek od wagi Regular: ptaszek i „×” 10 px w widoku kolekcji są w wadze Bold (Regular przy 10 px ma kreskę ok. 0,6 px). Kształty ikon różnią się od Lucide z makiety (inny zestaw) — to zamierzona zmiana z decyzji o Phosphor. Pojedyncze SVG w innych ekranach (zlecenie serwisowe, kalendarz, mapa, pager rekordu) przejdą na Phosphor przy swoich modułach.
- **Tokeny (M0.2):** jedna lista zmiennych — `docs/design/tokens.css`, importowany do warstwy `tokens` (wygrywa z dawnymi definicjami w `globals.css`, np. `:root[data-theme=dark] { --accent }`). `precision.css` ma już tylko aliasy starych nazw (`--ink`, `--muted`, … , `--pui-sidebar-w` → `--sidebar-w`) i dodatki spoza tokenów (pytanie niżej). Wartości z `precision.css` były identyczne z `tokens.css` (sprawdzone przed usunięciem).
- **Tailwind obok starych arkuszy (M0.2):** bez preflightu; `globals.css` i `precision.css` w warstwie `legacy` pod klasami Tailwinda, więc stare ekrany wyglądają jak dotąd. Reguły `!important` z `precision.css` (np. `.pui-main h1`) nadal wygrywają z klasami Tailwinda — dlatego nagłówek listy zachowuje klasę `pui-page-head`. Tailwind generuje też klasy z wyrazów w kodzie (`.table`, `.hidden`, `.flex`…) — sprawdzone, że żaden element obecnych ekranów nie ma takiej klasy (wyjątek: `sr-only`, które działa tak samo).
- **Znane ograniczenie (M0.2):** `:is(.pui-main, .portal-shell) * { text-transform: none !important; letter-spacing: normal !important; }` w `precision.css` (sekcja 2b) wyłącza w treści ekranów klasy `tracking-*` i `uppercase` — reguły `!important` z warstwy `legacy` wygrywają z Tailwindem. Zniknie, gdy ekrany przejdą na Tailwind i regułę będzie można usunąć.
- **Kolory osób i etykiet (M0.2):** paleta osób (`src/lib/tasks/labels.ts`) używa `--person-mz/-tl/-kn/-pd`; dwa ostatnie kolory palety (#D6453D, #2F9E5B) i kolory etykiet zadań zostają wartościami, bo w `tokens.css` nie ma tokenów o tych wartościach stałych w obu motywach (`--ic-*`, `--danger`, `--success` zmieniają się w ciemnym). Białe inicjały w awatarze osoby też zostają wartością (`--on-accent` jest ciemny w ciemnym motywie).
- **Rama i lista (M0.2):** okno ramy (Szukaj / Powiadomienia / Profil, `.shell-dialog`) zostaje na starych klasach — jego treść to osobne panele, przejdą z modułem Skrzynki / Ustawień. Tabela listy (`.cv-table`) przechodzi w M0.3. W `list-layout.tsx` zostają klasy-zaczepienia `pui-page-head`, `cv-actions`, `cv-pills` (reguły ekranów podających przyciski i zakładki). Wartości makiety spoza siatki 4 px i tokenów są w stałych `offGrid` z jawnym wyłączeniem reguły ESLint (pytanie niżej), żeby rama wyglądała jak przed zmianą.
- **Tabele (M0.3) — układ:** odstęp kolumn 12 px to prawy odstęp komórki wliczony w szerokość ścieżki (pierwsza komórka +8 px z lewej), a nie `column-gap` — inaczej między przypiętymi komórkami byłaby przezroczysta szczelina. Minimalne szerokości (główna 220 px, pozostałe 112–176 px co 8 px) liczy `columnLayout` jak `tabele_przewijane.py`; kolumny przed główną muszą mieć stałą szerokość. Geometria z danych (`grid-template-columns`, `left` przypiętej komórki, `min-width` treści, pozycja karty podglądu) jest w atrybucie `style` wyłącznie w `src/components/table/` (Tailwind bez wartości dowolnych nie wyrazi danych z obliczeń); ekrany nie mają `style={{}}`.
- **Tabele (M0.3) — ekrany:** Firmy bez pustej kolumny znacznika 32 px z makiety (nie miała funkcji). Zadania nie mają wiersza nagłówka (jak w makiecie); klient to osobna kolumna z samym logo (wcześniej szara nazwa przy tytule). Wiersze Zadań i Magazynu bez linii, Firmy i Osoby z liniami (DECISIONS). W Osobach kolumna Firma = logo + nazwa (jak makieta `osoby`), osoba kontaktowa ma logo bez karty podglądu (karta opisuje klienta, a kontakt nim nie jest). Kolorowe ikony nagłówków dobrane wg konwencji z `design/tools` (`u_th`), bo makiety Firm i Osób mają jeszcze szare ikony. Odstępy z makiety spoza siatki 4 px w przebudowanych ekranach zaokrąglone do siatki (6 → 4 lub 8, 10 → 8 lub 12, 22 px kapsułka → 24 px, kategorie 20 px zostają); przyciski z `ui/Button` (sm = 28 px).
- **Tabele (M0.3) — karta podglądu:** wyzwalacz to link do karty klienta (↵ otwiera; Esc zamyka kartę — gdy fokus jest na wyzwalaczu, Esc jest zatrzymany i nie zamyka panelu szczegółów; przy karcie otwartej myszą Esc zamyka kartę i trafia dalej); link w stopce karty dubluje wyzwalacz, więc jest ukryty przed czytnikami (`aria-hidden`, poza kolejnością fokusu), a karta zostaje opisem wyzwalacza (`role="tooltip"` + `aria-describedby`), najechanie otwiera po 350 ms, fokus klawiatury od razu; przewinięcie lub zmiana rozmiaru okna zamyka kartę. Promień 14 px = `--radius-xl`; odstępy karty 10 px i 6 px (z `HC_CSS`) są w stałej `offGrid` z wyłączeniem reguły ESLint w `customer-logo.tsx`. Wiersze karty pokazują tylko dane z obecnych RPC: Firmy — branża (pierwsze 2 kategorie), miasto, opiekun, telefon, ostatni kontakt; **brak wiersza „Umowa”** (RPC `customer_directory` nie zwraca umowy); Zadania — tylko nazwa klienta (`my_crm_tasks` nie zwraca miasta, opiekuna, telefonu); Osoby (klient indywidualny) — opiekun, telefon, ostatni kontakt. Rozszerzenie RPC — osobny moduł.
- **Tabele (M0.3) — kolor marki:** w danych nie ma logo ani koloru firmy, więc kolor = skrót nazwy (FNV-1a) → token `--ic-*`. Kontrast inicjałów sprawdzony w obu motywach: biel spełnia 4,5:1 tylko na `--ic-indigo` (jasny), ciemny tekst — na teal, orange, green, yellow, slate (jasny) i na wszystkich tokenach w ciemnym (`--on-accent` #0F0F0E). Dla blue, violet, red i pink żaden wariant nie daje 4,5:1 w jasnym motywie (4,0–4,4) — **te kolory są wyłączone**, paleta logo ma 6 kolorów (`src/lib/table/brand.ts`). Inicjały w logo 20 px mają 11 px (`--text-micro`), w makiecie 9 px (brak tokenu).
- **Tabele (M0.3) — kolory etykiet i kategorii:** kropki etykiet zadań i tła kategorii firm (tint 16 %) w przebudowanych ekranach używają tokenów `--ic-*` zamiast wartości rgb z `labels.ts` / `category-colors.ts` (zmieniają się z motywem; odcienie minimalnie inne). Filtr kategorii firm, kategorie osób i Opcje widoku są od M0.4 w Tailwindzie (kolory kategorii i osób z `--ic-*`).
- **Tabele (M0.3) — semantyka:** wszystkie cztery tabele mają `role="table"` → `row` → `columnheader`/`cell`; grupy to `rowgroup` z wierszem-paskiem (jedna komórka z `aria-colspan`). Zaznaczony wiersz niesie `aria-current` na linku tytułu (`aria-selected` wolno tylko w `grid`). Obszar przewijania ma `tabindex="0"` i etykietę z podpowiedzią ← / →. Panel szczegółów przechodzi w nakładkę poniżej 1100 px przez nowy próg `max-panel:` w `@theme` (zastępuje regułę `.dk .tl-panel` z `precision.css`, usuniętą). Klasa `dk` na `<main>` zostaje jako zaczepienie (wyłącza reguły `!important` dla nagłówków z `precision.css`). Dodany utility `scrollbar-thin` w `tailwind.css`.
- **Tabele (M0.3) — klasy bez konfliktów:** `cx` tylko skleja klasy, więc przy dwóch klasach tej samej właściwości (np. `w-full` i `w-16`) wygrywa ta, która jest później w wygenerowanym arkuszu. Wspólne zestawy (`field`, `capsule`, `chip`, klasy bazowe `Cell` / `Row` / `HeaderRow`) nie zawierają właściwości nadpisywanych przy użyciu — szerokość, wysokość, wcięcia, odstęp, krój, kolor i grubość są parametrami (`field({ size, width, surface, mono, multiline })`, `capsule({ pad, color, weight })`, `<Cell gap={1}>`, `<HeaderRow line={false}>`). Pilnuje tego `tests/class-conflicts.test.ts` (zbiera zestawy klas z plików tabel, `ui/` i czterech ekranów, kompiluje je Tailwindem i zgłasza pary klas tej samej właściwości z tym samym wariantem). `ui/Button` dostał wariant `raised` (akcje na bloku `bg-raised`, np. PZ / RW w sekcji Stan); `ui/Pill` ma rozmiar tekstu tylko w wariantach.
- **Tabele (M0.3) — wiersz zadania nie jest linkiem:** cały wiersz zaznacza zadanie kliknięciem, a linkami są tytuł (do karty klienta, ⌘-klik / środkowy przycisk otwiera w nowej karcie) i logo klienta. ⌘-klik w innym miejscu wiersza nie otwiera nowej karty (wcześniej cały wiersz był linkiem).
- **Tabele (M0.3) — okna Magazynu:** proporcje pól w „Nowa pozycja” i „Samochód technika” odtworzone flexem z szerokościami z siatki (indeks 140 px, jednostka i półka 100 px, minimum 120 px, rejestracja 160 px; nazwa i kategoria wypełniają resztę) zamiast `grid-template-columns` z makiety (wartości dowolne są zablokowane).
- **Widok kolekcji (M0.4) — pasek i warstwy:** pasek ma dwa wiersze: kapsułki widoków (wbudowane + zapisane na koncie z „×”) z Opcjami widoku i akcjami ekranu, pod nim szukanie, kapsułki filtrów, „+ Filtr” i „Sortuj: …” (w Firmach jak w makiecie; w Magazynie i Przeglądach wg tego samego wzoru — makiety tych ekranów nie mają drugiego wiersza). Popovery są w portalu (`ui/Popover`), szerokości z siatki (Opcje widoku 340 px, filtr 288 px, Zarządzaj 360 px, menu 224 px); na telefonie (≤ 760 px) każda warstwa to arkusz przy dolnej krawędzi na pełną szerokość (makiety nie pokazują wersji telefonicznej). „Zarządzaj” otwiera się w miejscu filtra kategorii (jak dotąd), a niezatwierdzony wybór w filtrze przepada.
- **Widok kolekcji (M0.4) — zaznaczanie:** kolumna z polem zaznaczenia 16 px przed kolumną główną (przypięta) w Firmach, Osobach, Magazynie i Przeglądach — makieta pokazuje pole wyboru tylko w Przeglądach. Zaznaczony wiersz ma tło jak wiersz aktywny (`bg-subtle`) i zaznaczone pole (akcent); kursor J / K to pierścień fokusu na wierszu.
- **Widok kolekcji (M0.4) — Przeglądy:** obecna lista bez zmian treści (Plan, Klient, Instalacja, Status, Termin, Cykl, działania) w tabeli w jednej linii: „Klient / instalacja” rozdzielone na dwie kolumny, status ikoną + tekstem (zamiast kolorowej plakietki), cztery kafelki liczników zastąpione licznikami z ikonami w nagłówku (zdanie o dacie i o tym, że plan nie jest rezerwacją — w podpowiedzi liczników), „Dodaj plan” w oknie zamiast rozwijanego bloku, działania wiersza pod przyciskiem z ikoną (okno działań i formularz planu na starych klasach — przejdą w M1.8). Termin: krótka data z pełną datą i dniem tygodnia w podpowiedzi, po terminie na czerwono.
- **Widok kolekcji (M0.4) — Magazyn:** licznik „N pozycji · M poniżej minimum” w nagłówku liczy wszystkie pozycje (`stock_item_list.summary`), a nie bieżący widok; widok „Poniżej minimum” domyślnie sortuje wg dostępnych (najmniej najpierw).
- **Rama — poprawka:** zwinięta grupa menu bocznego chowa pozycje (wcześniej `display: flex` z `precision.css` wygrywał z atrybutem `hidden` i pozycje zostawały widoczne). Obrót strzałki grupy trwa 120 ms (`--dur-fast`) zamiast 160 ms (brak tokenu).
- **Motyw ciemny:** Firmy (z kartą podglądu), przewijanie z przypiętą kolumną i Magazyn sprawdzone w obu motywach (M0.3, zrzuty w `docs/zrzuty/m0-3/`). **Niesprawdzone wizualnie:** Zadania z danymi (lista, grupy, panel zadania — użytkownik testowy nie miał zadań; sprawdzony tylko pusty stan), okna Magazynu (PZ / RW z ważeniem / MM / WZ, pozycja, samochód), widok „W samochodach” z wieloma busami i Osoby. Pozostałe ekrany spoza M0.3 — jak dotąd niesprawdzone w ciemnym motywie.
- **Skróty kart:** przeglądarki zastrzegają ⌘T i ⌘1–9 dla własnych kart, więc w przeglądarce działają ⌥T i ⌥1–9; ⌘ działa tam, gdzie przeglądarka go przepuszcza (np. aplikacja zainstalowana jako okno).
- **„Uzupełnij braki”:** dokument MM ma jedno miejsce docelowe, więc powstaje jedno MM na każdy bus z brakami (jedna akcja, kilka dokumentów).
- **„+” w kolumnie tablicy zadań:** zadanie zawsze należy do firmy, więc „+” prowadzi do listy firm; zadanie dodaje się na karcie firmy.
- **Minimum na bus:** ustawiane dwuklikiem w komórce macierzy „W samochodach” (makieta nie pokazuje, gdzie się je edytuje).
- **Filtry widoku Zadań** działają na wczytanej stronie listy (20 zadań); grupowanie i sortowanie też (M0.4 — bez zmian, patrz Ograniczenia silnika).
- **M0.1 · (KRA-70) prefiksy numeracji** (ZS, PS, OF, ZL, PM, ZD, PZ/MM/RW/WZ) nie są konfigurowalne — numeracja jest per firma, ale prefiksy i format bez zmian; konfiguracja w Ustawieniach przechodzi do M3.1.
- **M0.1 · (KRA-70) `staff_users` → `org_members`:** tabela przemianowana (te same wiersze), pod starą nazwą widok zgodności; wpisy audytu dostępu zachowują nazwę `staff_users:…` (ekran Użytkownicy jej używa).
- **M0.1 · (KRA-70) Użytkownicy:** lista pokazuje tylko osoby związane z aktywną firmą (pracownicy, klienci portalu, osoby z blokadą, aktywnym lub przyjętym zaproszeniem tej firmy) — wcześniej wszystkie konta w systemie. Rolę, dostęp do klienta i blokadę administrator zmienia tylko osobom związanym z firmą (pracownik, klient portalu, przyjęte zaproszenie); nowe osoby — wyłącznie przez zaproszenie (wcześniej dowolne istniejące konto).
- **M0.1 · (KRA-70) blokada konta** dotyczy firmy, w której ją ustawiono (wcześniej jedna, globalna). Worker poczty sprawdza blokadę w firmie powiadomienia (`account_enabled_in`). Poza kontekstem firmy w pozostałych miejscach (osoba bez członkostwa) blokada w dowolnej firmie liczy się jako blokada.
- **M0.1 · (KRA-70) powiadomienia e-mail** osoby w kilku firmach dotyczą jej aktywnej firmy (worker podszywa się pod odbiorcę, a źródła powiadomień filtrują po jego firmie).
- **M0.1 · (KRA-70) nazwa w ramie** to nazwa organizacji (dla każdej roli, także technika), a nie `companyName` z profilu firmy.
- **M0.1 · (KRA-70) konto bankowe** dodane w obecnym formularzu profilu firmy (Ustawienia, stare klasy CSS — ekran przechodzi na Tailwind w M3.1); poza edycją widać tylko 4 ostatnie cyfry, pełny numer po wejściu w pole. Pełny numer dostaje z bazy tylko administrator; biuro dostaje z `company_profile()` wyłącznie 4 ostatnie cyfry.

## Pytania do projektu

- **M0.4 · pole zaznaczenia w tabelach:** makieta ma checkbox w wierszu tylko w Przeglądach. Kod dodał kolumnę zaznaczenia (16 px, zawsze widoczna — także na telefonie, gdzie nie ma najechania) w Firmach, Osobach, Magazynie i Przeglądach. Czy pokazywać ją zawsze, tylko po najechaniu / przy zaznaczeniu (jak w Linear), czy tylko tam, gdzie są akcje zbiorcze?
- **M0.4 · wygląd zaznaczonego wiersza i kursora:** zaznaczony = tło `--bg-subtle` + pole z akcentem, kursor J / K = pierścień fokusu akcentu na wierszu. Czy zaznaczenie ma mieć osobne tło (np. akcent 8–10 %)? Wymagałoby nieprzezroczystego tokenu dla przypiętych kolumn.
- **M0.4 · grupowanie Firm po kategorii:** firma z kilkoma kategoriami trafia do grupy pierwszej z nich. Czy grupa ma być wg kategorii głównej (pole do ustalenia), czy firma może być w kilku grupach naraz?
- **M0.4 · warstwy na telefonie:** makiety nie mają wersji telefonicznej Opcji widoku, filtra i menu sortowania. Kod: arkusz przy dolnej krawędzi na pełną szerokość z odstępem 8 px, promień 14 px. Do potwierdzenia (DECISIONS 2026-11-22: „menu jako arkusz” dotyczy aplikacji na telefon).
- **M0.4 · zapisane widoki a firma:** zapisane widoki i kolumny są na koncie (wspólne dla wszystkich firm osoby) — patrz pytanie M0.1 o ustawienia osobiste.

- **Kategorie osób kontaktowych:** makiety nie pokazują, gdzie się je edytuje; teraz w komórce tabeli Osoby.
- **M0.3 · logo i kolor marki jako dane firmy** (do założenia w Linear: „kod → projekt”): DECISIONS 2026-11-21 mówi o polu „Kolor logo” w karcie firmy (domyślnie z palety 10 kolorów) i o wgranym logo — w danych nie ma ani jednego, ani drugiego. Kod liczy kolor z nazwy i używa 6 z 10 tokenów `--ic-*` (pozostałe 4 nie dają kontrastu 4,5:1 dla inicjałów). Czy paleta „Kolor logo” ma mieć własne tokeny z kontrastem dla białych inicjałów (makieta używa surowych hexów, np. #0E7C86)? Gdzie wgrywa się logo (profil firmy-klienta) i czy kolor wybiera biuro?
- **M0.3 · karta podglądu — brakujące dane:** umowa (numer i termin), branża jako osobne pole (dziś kod pokazuje pierwsze 2 kategorie) oraz dane klienta w Zadaniach (miasto, opiekun, telefon) wymagają rozszerzenia RPC (`customer_directory`, `my_crm_tasks`) — osobny moduł bazy.
- **M0.3 · odstępy karty podglądu:** `HC_CSS` ma gap 10 px i wiersze co 6 px (poza siatką 4 px) — kod trzyma je 1:1 (`offGrid` w `customer-logo.tsx`). Zaokrąglić do 8 / 4 px albo 12 / 8 px?
- **M0.3 · próg panelu 1100 px** (`max-panel:`) nie ma tokenu w `tokens.css` — dopisać obok progu telefonu?
- **M0.2 · wartości ramy spoza siatki 4 px i tokenów** (do założenia w Linear: „kod → projekt”): górny pasek ma odstęp kart 2 px, margines po kartach przypiętych 6 px, w karcie odstęp 6 px i poziomo 10 px, licznik powiadomień 14 px z odstępem 2 px od rogu, wypełnieniem 3 px i tekstem 10 px, inicjały awatara 10 px, pozycje menu co 1 px; pole szukania listy ma odstęp ikony 6 px, nagłówek listy na telefonie 6 px w pionie. Na siatce 4 px i w skali tekstu z `tokens.css` tych wartości nie ma. Propozycja: 2 → 4 (albo 0), 6 → 8 (albo 4), 10 → 8 lub 12, 1 → 0, tekst 10 → `--text-micro` (11 px). Do decyzji kod trzyma wartości 1:1 (`offGrid` w `app-shell.tsx` i `list-layout.tsx`).
- **M0.2 · dodatki spoza `tokens.css`** (w `precision.css`): `--accent-hover` (#5460C6 / #8A92E6), `--info-fg`, `--success-fg`, `--warning-fg`, `--danger-fg` (jasny motyw: osobne ciemniejsze odcienie, ciemny: kolory statusów) i mieszanki `color-mix` (`--*-bg`, `--accent-soft`, `--accent-line`). Czy dopisać je do `tokens.css`? Do tego czasu przycisk główny w `ui/Button` ma najechanie `bg-accent/90` zamiast `--accent-hover`.
- **M0.2 · font w `tokens.css`:** `--font-sans: "Geist", …` — `next/font` ładuje krój pod własną nazwą w `--font-geist`, więc kod nadpisuje to w `tailwind.css` (`var(--font-geist), "Geist", …`). Propozycja dla `tokens.css`: `var(--font-geist, "Geist"), system-ui, sans-serif` (tak samo mono).
- **M0.2 · brakujące tokeny:** próg telefonu (dotąd 760 px w CSS; w `@theme` jako `--breakpoint-desktop: 761px`, wariant `max-desktop:`), wagi 400 / 500 / 600, `letter-spacing` nagłówków (−0,01 em) i wysokość linii (20 px) — w `@theme` wpisane z zasad Precision UI. Pole na telefonie w starych ekranach ma tekst 16 px (iOS powiększa stronę przy mniejszym), a w skali tokenów nie ma 16 px — `ui/Input` ma 13 px. Dodać `--text-input-mobile` albo podobny?
- **M0.2 · kolory stałe:** dodać do `tokens.css` kolory etykiet zadań (Zakupy #E0702A, Oferty #7C85E0, F-gaz #2BB3B1, Klienci / Umowy #4EA7E8, Gwarancje #A87BEA, szare #8A8F98), dwa brakujące kolory osób (#D6453D, #2F9E5B) i biel na kolorze osoby — stałe w obu motywach, jak `--person-*`?
- **M0.2 · pola:** komentarz w `tokens.css` mówi, że `--bg-subtle` to wypełnienie pól, skill Precision UI — że pola i karty mają `bg-raised`. `ui/Input` ma `bg-subtle` (jak `tokens.css` i obecne ekrany). Które obowiązuje?
- **M0.1 · (KRA-70) przełącznik firmy — brak makiety menu:** DECISIONS mówi tylko, że „Kranz HVACR ▾” to przełącznik organizacji. Kod: menu pod przyciskiem (nagłówek „Firmy”, pozycja = znak firmy, nazwa, rola, ✓ przy aktywnej; separator; „Twój profil i motyw”; podpowiedź klawiszy). Przy jednej firmie przycisk otwiera profil jak dotąd. Do potwierdzenia lub makiety; skrót globalny (np. G + litera) nie jest przypisany.
- **M0.1 · (KRA-70) portal klienta:** przełącznik w ramie pracownika pomija firmy, w których osoba jest tylko klientem portalu; `set_active_org` w bazie nadal je przyjmuje (dla przyszłego portalu). Klient portalu dwóch firm nie ma przełącznika w portalu (rama portalu nie ma przycisku firmy) — pracuje w firmie wybranej przez `current_org_id()`. Czy portal ma pokazywać firmę i pozwalać ją zmienić?
- **M0.1 · (KRA-70) ustawienia osobiste a firma:** `user_preferences` (zwinięte grupy menu, widoki) i preferencje powiadomień są per konto, nie per firma. Czy zapisane widoki mają być osobne w każdej firmie?
- **M0.1 · (KRA-70) `ZG-` / `ZS-`:** kod (`crm_task_link_json`, `ticketCode` w `src/lib/tasks/labels.ts`) pokazuje zgłoszenie jako `ZG-…`, a zlecenie jako `ZS-…`; plan M0.1 i makiety mówią o zgłoszeniach `ZS-…` i zleceniach `ZL-…` (np. karta „ZS-1047”). Kod nie zmienia prefiksów (konfiguracja prefiksów — M3.1). Który zapis obowiązuje?

Rozstrzygnięte przez właściciela 2026-11-22:
- Style: Tailwind v4 na tokenach z `tokens.css`, wprowadzany stopniowo (domyślne skale wyłączone, bez wartości dowolnych); zgoda na `tailwindcss`, `@tailwindcss/postcss` i `@phosphor-icons/react` (ikony Phosphor — zrobione w M0.2). Komentarz w `tokens.css` o `theme.extend` (Tailwind v3) poprawiony po stronie projektu w **KRA-67** (teraz: blok `@theme`).
- Migracja wielofirmowości (D2): zaakceptowana z góry pod warunkami z `docs/PLAN.md` › M0.1.
- Zadania w Linear: Claude Code ustawia In Review, Done ustawia scalenie PR; etykiety „projekt → kod” i „kod → projekt” (`docs/PLAN.md` › Współpraca z czatem projektowym).

Rozstrzygnięte przez właściciela 2026-11-20:
- J = poprzednia, K = następna firma (zgodnie z `screens/04-klienci.md`).
- Ikona „Do sprawdzenia” zostaje jak w makiecie (pełne zielone kółko).
- Minimum na bus ustawiane dwuklikiem w komórce „W samochodach” zostaje.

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
