# Plan wdrożenia makiet

Stan: 22 lis 2026. Prowadzi właściciel. Wnioski modułu idą do `docs/status/KRA-<nr>.md`; `docs/STATUS.md` jest tylko indeksem. Kolejność, zależności i kryteria są w tym pliku; obieg i scalanie w `AGENTS.md`, skład agentów w `docs/AGENCI.md`.
Każdy moduł ma zadanie w Linear (zespół **Kranz_**, projekty „Interfejs Precision UI — wdrożenie makiet” i „Architektura wielofirmowa i pakiety branżowe”). Ten plik ustala **kolejność, zależności i kryteria odbioru**; szczegóły ekranów są w `docs/design/screens/`.

## Jak pracować z tym planem

Polecenie na start (przykład):

> Zrealizuj fazę 1 z `docs/PLAN.md` po kolei, bez pytania o zgodę między modułami. Trzymaj się „Pętli modułu” i „Warunków zatrzymania”.

### Pętla modułu

Dla każdego modułu, w kolejności z tabeli:

1. Sprawdź zależności — moduły z „Zależy od” muszą być **scalone na `main`** (stan „Done” w tabeli albo w Linear). Jeśli nie są, weź następny moduł bez blokad albo poczekaj na scalenie (`gh pr checks <nr> --watch`).
2. Gałąź z aktualnego `main` o nazwie z numerem zadania: `kra-34-m1-3-karta-urzadzenia` (małe litery). Numer w nazwie gałęzi łączy ją z zadaniem w Linear.
3. Uruchom **osobnego subagenta** `wykonawca` na moduł (świeży kontekst). Przekaż mu: numer modułu, zadanie Linear, pliki źródłowe i kryteria odbioru z tego planu. Sesja główna prowadzi kolejność i sama modułu nie pisze. Jest agentem kodującym. Raport stanu i migrację prowadzi Manager Projektu (`docs/procedury/`, skład w `docs/AGENCI.md`).
4. Subagent: czyta źródła (`HANDOFF.md`, `LAYERS.md`, `DECISIONS.md`, opis ekranu, makieta), ładuje skill `precision-ui`, pisze najpierw testy logiki, potem kod.
5. Weryfikacja lokalna: `pnpm lint && pnpm typecheck && pnpm test`; przy SQL także `pnpm db:lint && pnpm db:test`; ekran otwarty i sprawdzony w obu motywach.
6. Wykonawca commituje po każdej funkcji, z numerem zadania (`KRA-34 M1.3 Karta urządzenia: …`), i aktualizuje `docs/status/KRA-<nr>.md` w tej samej gałęzi. Nie zostawiaj zmian niezacommitowanych pod recenzję. Tabeli modułów nie odhaczaj — stan przychodzi z Linear. Nie dopisuj treści modułu do `docs/STATUS.md` (to indeks). Krok 3 w `docs/design/HANDOFF.md` nadal wspomina `docs/STATUS.md`; plików w `docs/design/` nie zmieniaj — zapis modułu jest w `docs/status/KRA-<nr>.md`.
7. Agent `reviewer` (model Opus) przegląda `git diff origin/main...HEAD` oraz ewentualne resztki w `git diff` i `git diff --staged`. Samo `git diff` po commitach wykonawcy jest puste. Recenzent uruchamia `pnpm verify:fast`, a gdy diff rusza UI (`src/app/`, `src/components/` albo `e2e/`) także `pnpm ui:shots`, i wkleja wynik do recenzji. Błędy z grupy „Błędy” wracają do wykonawcy według „Pętli recenzji”, zanim powstanie PR.
8. **PR na moduł** do `main`: tytuł `KRA-34 M1.3 Karta urządzenia`, w opisie `Closes KRA-34`, podsumowanie, odstępstwa od makiet, wynik `reviewer` wraz z dowodem poleceń i werdykt `odbior`. PR zostaw otwarty. Nie uruchamiaj `gh pr merge` i nie włączaj auto-merge — scalanie jest w `AGENTS.md`.
9. CI czerwone → popraw na tej samej gałęzi (maks. 3 próby, potem warunek zatrzymania B). To osobny limit od pętli recenzji.

**PR do akceptacji właściciela** (tytuł `[do akceptacji]`): migracja zmieniająca istniejące dane, poszerzenie uprawnień, nowa zależność, zmiana spoza planu. Taki PR scala właściciel. Agent kodujący bierze wtedy kolejny moduł, który od tego PR nie zależy. Zwykły PR też zostaje bez auto-merge.

### Pętla recenzji

Po commitach wykonawcy sesja główna uruchamia `reviewer`. Uwagi z grupy „Błędy” (nie „Ryzyka” i nie „Drobne”):

1. Rundę 1 i 2 poprawia ten sam wykonawca, na tym samym modelu, nowymi commitami.
2. Runda 3 idzie na modelu Opus. Jeśli moduł już był na Opusie, jest to ostatnia próba na Opusie — modelu nie podbijamy dalej.
3. Gdy po trzeciej rundzie zostają „Błędy”: nie zaczynaj czwartej. PR dostaje tytuł `[do akceptacji]`, z listą uwag. Sesja nie uruchamia `gh pr merge`. W `docs/status/KRA-<nr>.md` dopisz sekcję „Recenzja nierozstrzygnięta”. Dalej bierz następny moduł, który od tego PR nie zależy.

Limit trzech prób przy czerwonym CI (krok 9 i warunek B.1) liczy się osobno.

### Warunki zatrzymania

**A. PR do akceptacji, praca idzie dalej.** PR z `[do akceptacji]`, bez `--auto`, z opisem, czego dotyczy decyzja; potem następny moduł, który od tego PR nie zależy:
1. migracja, która zmienia lub usuwa istniejące dane (M0.1 spełniający warunki D2 tu nie należy);
2. poszerzenie uprawnień — polityki RLS, role, to, co widzi klient portalu;
3. nowa zależność (`pnpm add`);
4. zmiana spoza planu albo plan modułu odbiegający od kryteriów odbioru lub warunków z góry (np. D2);
5. po trzech rundach recenzji zostają błędy (dwie tym samym wykonawcą, trzecia na Opusie) — patrz „Pętla recenzji”.

**B. Stop i raport do właściciela.** Zatrzymaj pracę i opisz, co blokuje i jakie są opcje:
1. CI czerwone po 3 próbach poprawki na tej samej gałęzi;
2. pytanie „kod → projekt”, które blokuje wszystkie pozostałe moduły;
3. potrzeba działania poza repo i lokalną bazą — projekt Supabase „Avero”, sekrety, `.env`, usługi zewnętrzne;
4. żaden kolejny moduł nie jest wolny od blokad;
5. paczka doszła do zadanej liczby modułów (domyślnie 3) albo do twardego limitu 5 PR. To koniec paczki, nie awaria: raport i stop, bez kolejnego modułu.

### Tryby pracy

Właściciel wybiera tryb zależnie od tego, ile ma czasu. Komendy są w `.claude/commands/`; każda używa „Pętli modułu” i „Warunków zatrzymania” — różnią się tylko tym, gdzie Claude Code czeka na właściciela.

| Komenda | Kiedy | Gdzie czeka |
|---|---|---|
| `/kontrola [KRA-…]` | jest czas na pracę razem | akceptacja planu i review PR (PR `[do akceptacji]`, bez `--auto`) |
| `/plany [N]` | chwila rano, reszta dnia zajęta | jedna akceptacja planów N modułów, potem bez pytań; PR zostają do scalenia według `AGENTS.md` |
| `/paczka [N]` | brak czasu, praca w tle | nigdzie — tylko „Warunki zatrzymania”; domyślnie 3 moduły, twardo najwyżej 5 PR, potem raport |

`/paczka` bez liczby bierze 3 moduły, nie resztę fazy. Argument większy niż 5 i tak ucina się do 5 PR (liczą się też PR `[do akceptacji]`). Po limicie obowiązuje warunek zatrzymania B.5.

### Modele i oszczędzanie limitu

Sesja główna Claude Code planuje, sprawdza raporty i decyduje. Jest agentem kodującym. Zostaje na modelu subskrypcji; workflow Actions nie podaje `--model`. Raport stanu i migrację prowadzi Manager Projektu (`docs/procedury/`, skład w `docs/AGENCI.md`). Wybór Claude albo Cursor jest w `docs/AGENCI.md`.

`odbior` ma w nagłówku `model: haiku`. `wykonawca` ma `model: sonnet`. `reviewer` ma `model: opus` i zostaje na Opusie także wtedy, gdy wykonawca też jest na Opusie. Recenzent ocenia diff gałęzi (`origin/main...HEAD`) oraz wynik `pnpm verify:fast` (i `pnpm ui:shots` przy UI).

**Etykieta `trudność:wysoka` → sesja główna uruchamia `wykonawca` z modelem Opus** (parametr wywołania wygrywa z polem pliku) i zapisuje to w opisie PR. Workflow Actions wpisuje w polecenie `opus` albo `sonnet` według etykiet zdarzenia. Stachu zakłada etykietę przed wyzwoleniem, gdy moduł:
1. tworzy lub zmienia migracje z RLS, politykami albo uprawnieniami (np. M0.1);
2. zawiera reguły F-gaz / CRO, stany magazynu albo inne pola zablokowane;
3. zmienia architekturę współdzieloną przez wiele modułów (np. M0.4 silnik widoku kolekcji, M0.5 rejestr rozszerzeń).

Sesja bez etykiety, która sama widzi punkt 1–3 w zakresie, też bierze Opus i zapisuje to w opisie PR. Punkt 4 zostaje osobno: dwie rundy poprawek po `reviewer` na Sonnecie, trzecią rundę robi Opus (patrz „Pętla recenzji”), nawet bez etykiety. Czerwone CI na Sonnecie: kolejną próbę robi Opus, w limicie 3 prób z kroku 9.

Żeby nie marnować limitu: wykonawca czyta z makiety w `design/canvas/` tylko potrzebny ekran (wyszukaj atrybut `ekran`), a nie cały plik; sesja główna przekazuje mu ścieżki do konkretnych plików zamiast streszczać je w poleceniu.

### CI i ochrona `main`

- **CI** (`.github/workflows/ci.yml`) na każdym PR: zadanie **„Aplikacja”** (lint, typy, testy, build) i **„Baza danych”** (wszystkie migracje na czystej bazie, lint SQL, pgTAP).
- **Ochrona `main`**: scalenie możliwe tylko, gdy oba zadania CI są zielone; zakaz force-push i usuwania gałęzi. Hooki Claude Code sprawdzają to samo wcześniej, w sesji — CI jest ostatecznym strażnikiem dla każdego PR, także z czatu projektowego.

### Statusy zadań w Linear

| Status | Kto ustawia | Kiedy |
|---|---|---|
| In Progress | **automatycznie** (integracja GitHub ↔ Linear) | pierwszy push gałęzi `kra-…` albo otwarcie PR |
| In Review | **automatycznie** | PR gotowy do przeglądu (jeśli tak ustawiono w Linear) |
| **Done** | **automatycznie** | scalenie PR z `Closes KRA-…` / gałęzią `kra-…` |
| Done (ręcznie) | Claude Code | tylko gdy PR jest scalony, a zadanie zostało otwarte (sprawdź na starcie sesji) |

Automatyczne przejścia ustawia się w Linear: Settings › Teams › Kranz_ › Workflow › Pull request automations. Claude Code ustawia status ręcznie tylko jako zapas, gdy automat nie zadziałał. **Nie zamyka** zadania jako Done przed scaleniem — Done oznacza „jest na `main`”. Zadania „kod → projekt” zamyka czat projektowy po poprawce w `docs/design/`.

### Współpraca z czatem projektowym

Dwie etykiety w Linear:

- **„projekt → kod”** — czat projektowy po zatwierdzeniu ekranu tworzy albo aktualizuje zadanie w Linear: kryteria odbioru, kamień milowy, numer modułu i zależności. Wiersz w tabeli dodaje synchronizacja. Jeśli tabela jest nieaktualna, wykonawca sprawdza status i zależności bezpośrednio w Linear.
- **„kod → projekt”** — Claude Code przy pytaniu, sprzeczności albo błędzie w `docs/design/` lub makiecie tworzy zadanie z tą etykietą (powiązane z zadaniem modułu), dopisuje pytanie w `docs/status/KRA-<nr>.md` z numerem zadania i **przechodzi do innego modułu bez blokad** — nie czeka na odpowiedź, chyba że pytanie blokuje wszystko (wtedy warunek zatrzymania).

#### Synchronizacja tabeli

Workflow „Linear → plan” odczytuje zadania przez `LINEAR_API_KEY`. Do aktualizacji gałęzi i PR używa osobnego sekretu `LINEAR_PLAN_PR_TOKEN`. Ustaw token fine-grained ograniczony do `Yamal7/Avero` z uprawnieniami **Contents** i **Pull requests** (Read and write). Pozostaw wymagane kontrole „Aplikacja” i „Baza danych”. Auto-merge w repozytorium zostaje włączone dla tego workflow (gałąź `bot/linear-plan-sync`); agenci kodujący go nie używają (`AGENTS.md`).

Po ustawieniu sekretu uruchom „Linear → plan” z `main`. W istniejącym PR bota sprawdź, czy CI wystartowało dla aktualnego SHA w zdarzeniu `pull_request` i czy auto-merge nadal jest włączone. Przy wygaśnięciu tokenu odtwórz sekret i ponów ten sam workflow. GitHub wymaga zatwierdzenia przebiegów PR aktualizowanego wbudowanym `GITHUB_TOKEN`, dlatego wynik ręcznego uruchomienia CI na gałęzi nie rozwiązuje problemu tego przebiegu.

## Zmiany planu

**Linear jest jedynym źródłem prawdy o modułach** — zakres, kryteria odbioru, faza, kolejność (numer modułu), zależności i stan. Tabela modułów w tym pliku powstaje z Linear automatycznie; sekcje z kryteriami poniżej tabeli to kopia robocza dla Claude Code — przy rozbieżności obowiązuje zadanie w Linear.

| Zmiana | Co zrobić (czat projektowy, Claude Code albo właściciel) |
|---|---|
| Nowa faza | Kamień milowy „Faza N · nazwa” w Linear (w projekcie „Interfejs Precision UI — wdrożenie makiet” albo „Architektura wielofirmowa…”). |
| Nowy moduł | Zadanie „projekt → kod” z kamieniem milowym fazy, notatką „Moduł w `docs/PLAN.md`: M1.9” i relacjami „blokowane przez”. Claude Code dopisuje sekcję z kryteriami w tym pliku przy starcie modułu. |
| Zmiana kolejności lub fazy | Zmień numer modułu w opisie albo kamień milowy w Linear. |
| Zmiana modułu **niezrobionego** | Popraw zakres i kryteria w zadaniu Linear. |
| Zmiana modułu **zrobionego** (Done, jest na `main`) | Nowe zadanie „projekt → kod” powiązane ze starym (`related`), numer np. `M1.3b`. Starego zadania nie otwieraj — historia ma się zgadzać z kodem. |
| Moduł niepotrzebny | Zadanie → Canceled z jednym zdaniem dlaczego (w tabeli pojawi się przekreślone). |

Zadanie bez numeru modułu trafia do tabeli jako „M?” i na listę pod tabelą — Claude Code nadaje mu numer w opisie zadania na starcie sesji.

## Decyzje właściciela przed startem

| # | Decyzja | Blokuje |
|---|---|---|
| D1 | ✅ **Rozstrzygnięte 2026-11-22: Tailwind v4, wprowadzany stopniowo** (zgoda na zależności `tailwindcss` i `@tailwindcss/postcss`). Szczegóły w M0.2. | — |
| D2 | ✅ **Zaakceptowane z góry 2026-11-22, pod warunkami** z M0.1 (lokalna baza, test liczności, organizacja „Kranz HVACR”, skrypt cofający, wgranie na Supabase „Avero” ręcznie przez właściciela). Plan spełniający warunki — bez zatrzymania; plan, który od nich odbiega — zatrzymanie. | — |

## Stan wyjściowy

Działa (szczegóły w `docs/STATUS.md`): rama aplikacji i skróty, Mój dzień (pierwsza wersja), Zadania (lista, tablica, panel, silnik widoku kolekcji), Firmy i Osoby (lista, filtry, karta firmy — przegląd), Magazyn (tabela, w samochodach, PZ/MM/RW/WZ), Planowanie (dzień, przeciąganie, mapa OSM), Zlecenie serwisowe, Kreator oferty (wygląd).

## Moduły

Tabela poniżej jest **generowana z Linear** (workflow „Linear → plan”: codziennie, po każdym scaleniu do `main` i na żądanie). Nie edytuj jej ręcznie — zmień zadanie w Linear: faza = kamień milowy „Faza N · …”, numer modułu = „Moduł w `docs/PLAN.md`: M1.3” w opisie, zależności = relacje „blokowane przez”, stan = status zadania.

<!-- linear:moduly:start -->
| | Moduł | Linear | Stan | Zależy od |
|---|---|---|---|---|
| **Faza 0 — Wielofirmowość i rejestr rozszerzeń · Fundament UI** | | | | |
| [x] | M0.1 Wielofirmowość: org_id i RLS we wszystkich tabelach | KRA-27 | Done | — |
| [x] | M0.2 Tailwind v4 na tokenach z tokens.css i ikony Phosphor | KRA-26 | Done | — |
| [x] | M0.3 Tabele w jednej linii: logo firmy z kartą podglądu, kolorowe ikony, przewijanie z przypiętą kolumną | KRA-63 | Done | M0.2 |
| [x] | M0.4 Silnik widoku kolekcji: Magazyn, Firmy, Przeglądy | KRA-31 | Done | M0.2, M0.3 |
| [x] | M0.5 Rejestr rozszerzeń i wydzielenie pakietu HVACR | KRA-29 | Done | M0.1 |
| [x] | M0.6 Lewy panel nawigacji: rozwinięty, zwinięty do ikon, ukryty | KRA-68 | Done | M0.2 |
| **Faza 1 — Serwis** | | | | |
| [x] | M1.1 Obiekty: lista i karta obiektu | KRA-48 | Done | M0.4 |
| [x] | M1.2 Karta firmy: pozostałe zakładki i lista Urządzeń | KRA-64 | Done | M0.4, M1.1 |
| [x] | M1.3 Karta urządzenia z F-gaz i CRO | KRA-34 | Done | M0.2, M0.5, M1.2 |
| [x] | M1.4 RW czynnika aktualizuje ładunek urządzenia | KRA-35 | Done | M1.3 |
| [ ] | M1.5 Szablony protokołów: edytor sekcji w Ustawieniach | KRA-65 | Backlog | M0.2, M0.5 |
| [ ] | M1.6 [odłożone] Telefon technika: Mój dzień, zlecenie w terenie, protokół | KRA-36 | Backlog | M0.2, M1.3, M1.5 |
| [x] | M1.7 Zgłoszenia serwisowe według makiety | KRA-37 | Done | M0.4 |
| [x] | M1.8 Przeglądy i umowy serwisowe | KRA-41 | Done | M0.4, M1.3, M1.7 |
| **Faza 2 — Sprzedaż i realizacja** | | | | |
| [ ] | M2.1 Katalog produktów i import cennika | KRA-47 | Backlog | M0.4 |
| [ ] | M2.2 Zakupy: zamówienia do dostawców, dostawcy i cenniki | KRA-46 | Backlog | M0.4, M2.1 |
| [ ] | M2.3 Leady, szanse sprzedaży i nowy wygląd ofert | KRA-45 | Backlog | M0.4, M2.1 |
| [ ] | M2.4 [odłożone] Widoki klienta i portal klienta | KRA-40 | Backlog | M0.2, M2.3 |
| [ ] | M2.5 Zlecenie montażu według makiety | KRA-38 | Backlog | M0.2, M2.3, M2.2 |
| [ ] | M2.6 Faktury i należności: do wystawienia, wszystkie, zaliczki, faktura końcowa | KRA-39 | Backlog | M0.4, M2.5 |
| [ ] | M2.7 Projekty: lista, rekord projektu i oś czasu | KRA-49 | Backlog | M0.4, M2.5 |
| [ ] | M2.8 Reklamacje i gwarancje | KRA-50 | Backlog | M0.4, M1.3, M2.2 |
| [ ] | M2.9 Mój dzień: kolejność sekcji i widżet Sprzedaż (porządki 21 lis) | KRA-66 | Backlog | M1.7, M2.3 |
| **Faza 3 — Ustawienia, raporty, skrzynka · Pakiety i warstwa elastyczna** | | | | |
| [ ] | M3.1 Ustawienia: wszystkie zakładki z makiety | KRA-43 | Backlog | M0.2, M0.1 |
| [ ] | M3.2 Ekran Ustawienia → Moduły i pakiety | KRA-33 | Backlog | M0.5, M3.1 |
| [ ] | M3.3 Wymagania rdzenia ze sprawdzianu (ekran 25) | KRA-28 | Backlog | M3.2, M1.5 |
| [ ] | M3.4 Warstwa elastyczna: pola własne, własne tabele, widoki, import, raporty, akcje | KRA-30 | Backlog | M0.1, M3.2 |
| [ ] | M3.5 Raporty według makiety | KRA-42 | Backlog | M0.2, M2.6 |
| [ ] | M3.6 Skrzynka: poczta M365 / Gmail powiązana z klientami | KRA-44 | Backlog | M0.2, M1.7, KRA-58 |
| [ ] | M3.7 Audyt motywu ciemnego na wszystkich ekranach | KRA-32 | Backlog | M0.2 |
<!-- linear:moduly:end -->

Poza tym planem: zadania czatu projektowego (KRA-53, KRA-54, KRA-55) i pilotaż (projekt „Pilotaż i wdrożenie”, KRA-51–62).

---

## Faza 0 — Fundament

Bez tej fazy każdy kolejny moduł trzeba by potem przerabiać: nowe tabele bez `org_id`, kolory poza tokenami, pojęcia F-gaz w rdzeniu.

### M0.1 Wielofirmowość — KRA-27
Źródła: `DECISIONS.md` 2026-11-20 „Kierunek produktu”, `LAYERS.md` › Zasady dla kodu, `docs/PRODUCT_PLAN.md` (ryzyko „Wiele niezależnych firm”).
**Najpierw plan migracji w trybie planowania.** Właściciel zaakceptował go z góry (D2), jeśli spełnia **wszystkie** warunki:
1. migracja tworzona i testowana wyłącznie na lokalnej bazie (`pnpm db:reset`, `pnpm db:test`);
2. test liczności przed i po migracji — żaden rekord nie ginie;
3. każdy istniejący rekord trafia do organizacji „Kranz HVACR”;
4. dołączony skrypt cofający (osobny plik, opisany w PR) i sprawdzony lokalnie;
5. **nic nie jest wgrywane na projekt Supabase „Avero”** — robi to właściciel ręcznie po scaleniu PR (instrukcja w opisie PR).

Plan spełnia warunki → zapisz go w opisie PR i działaj dalej. Plan musi od któregoś odejść → zatrzymaj się i zapytaj.
- [ ] Tabele organizacji i członkostw; `org_id` w każdej tabeli danych; RPC filtrują po organizacji bieżącego użytkownika.
- [ ] Obecne dane przeniesione do organizacji „Kranz HVACR”; nic nie ginie (test liczności przed / po).
- [ ] pgTAP: użytkownik firmy A nie odczyta ani nie zmieni danych firmy B w żadnej tabeli i RPC; klient portalu widzi tylko swoje.
- [ ] Numeracje dokumentów, profil firmy, NIP i konto — per organizacja, z Ustawień.
- [ ] Przełącznik firmy w ramie przełącza organizację (gdy użytkownik należy do kilku).
- [ ] Pełna regresja (`pnpm test`, `pnpm db:test`) przechodzi.

### M0.2 Tailwind v4 na tokenach, Phosphor — KRA-26
Źródła: `docs/design/tokens.css`, skill `precision-ui`, `DECISIONS.md` (ikony Phosphor zatwierdzone), `STATUS.md` › Odstępstwa (tokeny).
Decyzja D1: **Tailwind v4, stopniowo**. Zależności zatwierdzone: `tailwindcss`, `@tailwindcss/postcss`, `@phosphor-icons/react`. Geist i Geist Mono już są (`next/font/google` w `src/app/layout.tsx`).
- [ ] Tailwind v4 przez PostCSS; konfiguracja w CSS blokiem `@theme` (nie `tailwind.config.js` / `theme.extend` — to zapis z v3, komentarz w `tokens.css` jest nieaktualny, zgłosić w „Pytaniach do projektu”).
- [ ] **Tylko tokeny:** domyślne skale Tailwinda wyłączone (`--color-*: initial`, tak samo promienie, cienie, odstępy spoza siatki 4 px), a w `@theme` wyłącznie wartości z `tokens.css`. Klasa typu `bg-indigo-500` nie generuje stylu.
- [ ] Motyw ciemny przez `[data-theme="dark"]` (wariant `dark` zmapowany na ten atrybut), bez drugiego zestawu klas.
- [ ] `precision.css` i `tokens.css` mają jedną listę zmiennych (bez rozjazdu wartości); stare klasy działają dalej.
- [ ] **Bez rozbijania obecnych ekranów:** reset stylów Tailwinda (preflight) nie zmienia wyglądu istniejących ekranów — warstwy CSS ułożone tak, by `globals.css` / `precision.css` wygrywały tam, gdzie trzeba (zrzuty przed / po w PR).
- [ ] Wspólne elementy przeniesione na Tailwind: rama aplikacji, przyciski, pola, kapsułki, wiersz tabeli (pod M0.3). Pozostałe ekrany przechodzą na Tailwind **przy okazji swojego modułu**, nie wszystkie naraz; style wpisane w komponenty (`style={{…}}`) usuwane przy tej samej okazji.
- [ ] Ikony `@phosphor-icons/react` (Regular) zamiast `design-icons.tsx`.
- [ ] ESLint zgłasza klasy Tailwinda z dowolną wartością (`w-[13px]`, `text-[#fff]`) w `src/components` i `src/app`; hook `after-edit` nadal zgłasza surowe kolory.
- [ ] Opis zasad w `CLAUDE.md` › Stos technologiczny: nowe komponenty tylko w Tailwindzie, bez nowych klas w `precision.css`.

Reguła dla kolejnych modułów: moduł, który przebudowuje ekran, przenosi go na Tailwind i usuwa jego martwe reguły z `precision.css`.

### M0.3 Tabele w jednej linii — KRA-63
Źródła: `DECISIONS.md` 2026-11-21 i 2026-11-22, `design/tools/ui1.py`, `design/tools/tabele_przewijane.py`.
- [ ] Wiersz 36 px (`--row-h`), jedna linia; numer mono w kolumnie „Nr”.
- [ ] Firma jako logo 20 px (kwadrat r6 = firma, koło = osoba), inicjały na kolorze marki, karta podglądu 280 px w portalu (najechanie i fokus).
- [ ] Kolorowe ikony nagłówków i rodzaju prac z `--ic-*`; tekst szary.
- [ ] Przewijanie w poziomie z przypiętymi kolumnami do głównej, cienka linia `--edge`, ← / → o kolumnę.
- [ ] Karta podglądu firmy zawsze nad wierszami i przypiętymi kolumnami, nieucinana przez obszar przewijania (Popover w portalu); paski grup trzymają etykietę w widocznej części.
- [ ] Zastosowane w Firmach, Osobach, Zadaniach, Magazynie.

### M0.4 Silnik widoku kolekcji — KRA-31
Źródła: `screens/02-zadania.md`, `screens/03-magazyn.md`, `screens/04-klienci.md`, `screens/11-przeglady-umowy.md`.
- [ ] Magazyn i Firmy na wspólnym silniku (grupowanie, sortowanie, kolumny, filtry, zapisane widoki, J/K/X); Przeglądy gotowe do podpięcia w M1.8.
- [ ] Filtry i sortowanie po stronie serwera (dziś działają tylko na wczytanej stronie — `STATUS.md`).
- [ ] Pusty stan i skeleton; telefon bez poziomego przewijania strony.

### M0.5 Rejestr rozszerzeń i pakiet HVACR — KRA-29
Źródła: `LAYERS.md` (całość), `DECISIONS.md` 2026-11-21 „Warstwy”.
- [ ] Rejestr punktów rozszerzeń: typy rekordów, sekcje, kolumny, reguły, szablony, widżety, słownik, uprawnienia.
- [ ] Pakiet HVACR włączany per organizacja; dane pakietu w tabelach z prefiksem, z `org_id` i RLS.
- [ ] Istniejące elementy F-gaz (magazyn czynnika, blokada GWP, sekcja F-gaz) wpięte przez rejestr, nie importowane przez rdzeń.
- [ ] Wyłączenie pakietu ukrywa, nie usuwa; ponowne włączenie przywraca (test).
- [ ] „Busy” → „Pojazdy” w tekstach rdzenia.

### M0.6 Lewy panel: rozwinięty, zwinięty, ukryty — KRA-68
Źródła: `DECISIONS.md` 2026-11-23, `design/tools/pasek_boczny.py`, plansze `Panel-zwiniety`, `Panel-ukryty`, `Panel-zwiniety-ciemny`. Zależy od M0.2.
- [ ] Trzy stany: 232 px, 52 px (ikony, podpowiedź z nazwą, licznik jako kropka), ukryty (najechanie na lewą krawędź wysuwa panel nad treścią).
- [ ] Przycisk w górnym pasku i skrót `[`; aria-label, aria-expanded, widoczny fokus; oba motywy.
- [ ] Stan zapamiętany dla użytkownika; tabele z M0.3 wykorzystują dodatkową szerokość.

## Faza 1 — Serwis

### M1.1 Obiekty — KRA-48
Źródła: `screens/19-obiekty.md`, `Obiekty.dc.html`, `Obiekt.dc.html` (+ ciemne).
- [ ] Lista obiektów na silniku kolekcji; kolumna t CO₂e tylko z pakietem.
- [ ] Karta obiektu OB-… z urządzeniami, zleceniami, kontaktami, zgodnie z makietą.

### M1.2 Karta firmy i Urządzenia — KRA-64
Źródła: `screens/04-klienci.md`, `Firma.dc.html`, `Firma-urzadzenia.dc.html`.
- [ ] Zakładki: Obiekty, Urządzenia, Zlecenia, Umowy, Aktywność; Historia F-gaz z pakietu (M1.3).
- [ ] Przegląd: alert o wygasającej umowie, 4 fakty, otwarte sprawy.
- [ ] Lista Urządzeń: szukanie po nr / modelu / SN, filtr typu, grupy wg obiektów, stan Sprawne / Awaria / Wyłączone.
- [ ] J / K działa na każdej zakładce.

### M1.3 Karta urządzenia z F-gaz i CRO — KRA-34
Źródła: `screens/04-klienci.md` (Urządzenia, Historia F-gaz), `Urzadzenie-nowa.dc.html`, `Firma-fgaz-nowa.dc.html`, `LAYERS.md` (pakiet HVACR).
- [ ] Nagłówek ogólny (rdzeń); sekcja „Czynnik i F-gaz” z pakietu.
- [ ] Częstotliwość kontroli z t CO₂e: 5–50 t co 12 mies., 50–500 t co 6, ≥ 500 t co 3; system wykrywania wycieków wydłuża; < 5 t lub czynnik naturalny = „nie dotyczy” (testy graniczne 4,99 / 5 / 50 / 500 t).
- [ ] Pola zablokowane (czynnik, ładunek, częstotliwość) zmienia tylko dokument; próba zmiany poza dokumentem odrzucona przez serwer.
- [ ] Parametry pracy z normą (przed / po naprawie), historia serwisu z dokumentami, wpisy CRO ze statusem.
- [ ] Klient nie widzi zdjęć wewnętrznych ani cen zakupu.

### M1.4 RW czynnika → ładunek — KRA-35
Źródła: `screens/03-magazyn.md` (Wydanie RW), `Magazyn-wydanie.dc.html`.
- [ ] Ilość z ważenia butli (masa przed − po) trafia do karty urządzenia i dziennika F-gaz z CO₂e.
- [ ] Podgląd skutków przed zatwierdzeniem: stan magazynu, karta urządzenia, F-gaz/CRO, koszt na zleceniu.
- [ ] Blokada GWP > 2500 (świeży) w serwisie; regenerowany dozwolony do 2029 (testy dat).
- [ ] Korekta RW koryguje ładunek (test).

### M1.5 Szablony protokołów — KRA-65
Źródła: `screens/05-protokoly.md`, `screens/25-sprawdzian-rdzenia.md`, `Szablony.dc.html`.
- [ ] Biblioteka sekcji, wymagane / opcjonalne, warunki wyświetlenia, normy z karty urządzenia.
- [ ] Tabela pomiarów z wartościami granicznymi i oceną (wymóg rdzenia KRA-28).
- [ ] Trzy szablony z makiety odtworzone na danych; sekcje Czynnik / F-gaz tylko z pakietem.

### M1.6 Telefon technika — KRA-36
> **Odłożone (23 lis 2026, decyzja właściciela) — nie zaczynać.** Kierunek wyglądu do ustalenia; makiety zostają jako materiał do dyskusji. Nic od tego modułu nie zależy.
Źródła: `screens/05-protokoly.md` (Telefon technika), `screens/26-aplikacje-telefon.md`, `Telefon-dzien.dc.html`, `Telefon-menu.dc.html`, `Telefon-wizyta.dc.html`, `Technik.dc.html`, `Technik-montaz.dc.html`, `Technik-pompa.dc.html`, `Technik-wyciek.dc.html`.
- [ ] Wzór Linear mobile: duży tytuł, listy 56 px z ikoną stanu i priorytetu, pływający pasek kart (Mój dzień, Zlecenia, Magazyn auta, Skrzynka) + okrągły przycisk zdjęcia/zgłoszenia, menu jako arkusz.
- [ ] Wizyta jak zadanie: właściwości (stan, priorytet, adres z nawigacją, kontakt, urządzenie, podstawa), kroki, części, aktywność, notatka z dyktowaniem, „Zakończ i podpisz”.
- [ ] 390 px, jedna kolumna, pola 44 px, bez poziomego przewijania.
- [ ] Pomiary z kapsułką normy i ostrzeżeniem poza normą; „Zakończ” aktywny po wymaganych sekcjach.
- [ ] Offline: zapis lokalny i ponowienie bez duplikatów (test idempotencji).
- [ ] Po zakończeniu: karta urządzenia utworzona lub zaktualizowana; czynnik zapisany przez RW (M1.4).
- [ ] Technik widzi tylko swoje wizyty (test ról); kody do drzwi i alarmów nie są przechowywane.

### M1.7 Zgłoszenia — KRA-37
Źródła: `screens/14-zgloszenia-skrzynka.md` (Zgłoszenia), `Zgloszenia.dc.html`.
- [ ] Widoki Otwarte / Bez technika / Z umów / Zamknięte z licznikami; tabela grupowana po statusie.
- [ ] SLA z umowy: odliczanie, pełne godziny w podpowiedzi.
- [ ] Podgląd 360 px ze ścieżką statusu i propozycją technika (z przypisaniem do klienta); „Przydziel i zaplanuj” tworzy wizytę w czasie warszawskim.
- [ ] Klawiatura: J/K, ↵, X, A, P, C.

### M1.8 Przeglądy i umowy — KRA-41
Źródła: `screens/11-przeglady-umowy.md`, `Przeglady.dc.html`, `Umowa-serwisowa.dc.html`, `Klient-przeglad-termin.dc.html`.
- [ ] Rdzeń: przeglądy okresowe z umów i gwarancji, częstotliwość ustawiana przez firmę; pakiet dokłada typ „kontrola szczelności” i widok F-gaz.
- [ ] Zaznaczenie wielu → „Poproś o termin” (SMS tylko po potwierdzeniu) i „Zaplanuj w trasie”.
- [ ] Umowa UM-…: harmonogram 12 mies., rozliczenie ryczałtu, decyzja o odnowieniu z waloryzacją.
- [ ] Klient wybiera termin z linku; wybór trafia do Planowania.

## Faza 2 — Sprzedaż i realizacja

### M2.1 Katalog i import cennika — KRA-47
Źródła: `screens/17-katalog.md`, `Katalog.dc.html`, `Import-cennika.dc.html`, `docs/CATALOG.md`.
- [ ] Kategorie, kod, jednostka, koszt i cena netto, VAT pozycji, archiwum zamiast kasowania; marża = (cena − koszt) / cena.
- [ ] Import cennika z podglądem zmian i potwierdzeniem; technik i klient nie widzą cen zakupu.

### M2.2 Zakupy, dostawcy, cenniki — KRA-46
Źródła: `screens/16-zakupy.md`, `screens/21-dostawcy-cenniki.md`, `Zakupy.dc.html`, `Zamowienie-zakupowe.dc.html`, `Dostawcy.dc.html`, `Cenniki.dc.html`.
- [ ] Zapotrzebowanie: do zamówienia = potrzeby + minima − dostępne − w drodze (testy); grupy po najlepszym dostawcy, próg darmowej dostawy.
- [ ] Zamówienie ZK/…: ścieżka statusu, przyjęcie dostawy tworzy PZ; urządzenie wymaga numeru seryjnego.
- [ ] Wysłanie zamówienia do dostawcy tylko po potwierdzeniu.

### M2.3 Leady, Szanse, Oferty — KRA-45
Źródła: `screens/15-leady-szanse.md`, `screens/08-oferty.md`, `Leady.dc.html`, `Szanse.dc.html`, `Szansa.dc.html`, `Oferta*.dc.html`.
- [ ] Leady: widoki, podgląd, „Zakwalifikuj i umów oględziny” tworzy szansę, oględziny i opiekuna; „Odrzuć” wymaga powodu.
- [ ] Szanse: tablica etapów z sumami i ważoną wartością; reguły przejść (Oferta wymaga oferty, Wygrana — akceptacji, Przegrana — powodu).
- [ ] Kreator oferty: logika kroków 3–5 (warianty, pozycje z dostępnością, marża z progiem 22 %, warunki, wysyłka); parametry pompy ciepła z pakietu.
- [ ] Wysyłka oferty do klienta tylko po potwierdzeniu.

### M2.4 Widoki klienta i portal — KRA-40
> **Odłożone (23 lis 2026, decyzja właściciela) — nie zaczynać.** Kierunek wyglądu do ustalenia; makiety zostają jako materiał do dyskusji. Nic od tego modułu nie zależy.
Źródła: `screens/08-oferty.md` (Widok klienta, Akceptacja), `screens/24-portal-klienta.md`, `Klient-*.dc.html`.
- [ ] Oferta pod linkiem: ceny brutto, **bez cen zakupu, marży, dostępności i zdjęć wewnętrznych** (test na odpowiedzi API, nie tylko na UI).
- [ ] Akceptacja: podpis, zgoda na montaż przed 14 dniami (gdy dotyczy), zaliczka (P24 w trybie testowym), potwierdzenie.
- [ ] Portal klienta zgodny z makietą (bez kart: sekcja „Teraz”, listy w jednej linii); link wygasa zgodnie z ustawieniem.
- Aplikacja klienta na telefon — **odłożona** (23 lis 2026): kierunek do ustalenia przez właściciela; poza zakresem M2.4. Portal w przeglądarce telefonu działa jak dotąd (układ responsywny).

### M2.5 Zlecenie montażu — KRA-38
Źródła: `screens/09-zlecenie-montazu.md`, `Zlecenie-montaz.dc.html`.
- [ ] Powstaje automatycznie z zaakceptowanej oferty (test przepływu oferta → zlecenie).
- [ ] Gotowość do montażu N z 6, plan prac na dni, materiały ze źródłem i stanem; RW przy załadunku busa.

### M2.6 Faktury i należności — KRA-39
Źródła: `screens/10-faktura.md`, `screens/23-faktury-naleznosci.md`, `Faktura-koncowa.dc.html`, `Faktury-*.dc.html`.
- [ ] Do wystawienia, wszystkie (stan KSeF), zaliczki, należności z wiekowaniem.
- [ ] Faktura końcowa: rozliczenie zaliczki z osobnym pomniejszeniem netto i VAT (art. 106f ust. 3) — testy kwot.
- [ ] Konto zamaskowane; NIP i konto z Ustawień; token KSeF tylko jako zmienna środowiskowa.
- [ ] Przypomnienia o należnościach tylko po potwierdzeniu.

### M2.7 Projekty — KRA-49
Źródła: `screens/20-projekty.md`, `Projekty.dc.html`, `Projekty-os.dc.html`, `Projekt.dc.html`.
- [ ] Lista, oś czasu, rekord projektu z etapami; szablony etapów (rdzeń), szablon „Montaż VRV” z pakietu.
- [ ] Etap gotowy do rozliczenia pojawia się w „Faktury do wystawienia”.

### M2.8 Reklamacje i gwarancje — KRA-50
Źródła: `screens/22-reklamacje.md`, `Reklamacje*.dc.html`, `Reklamacja.dc.html`.
- [ ] Od klientów, do dostawców, gwarancje kończące się; rekord RK-… ze ścieżką statusu.

### M2.9 Mój dzień — porządki — KRA-66
Źródła: `screens/01-moj-dzien.md`, `DECISIONS.md` 2026-11-21.
- [ ] Kolejność sekcji: Zagrożone SLA → Wizyty → Bez technika → Skrzynka → Leady → Po terminie → Wzmianki; licznik „Sprawy: N”.
- [ ] Widżet Sprzedaż; sekcje pakietu znikają bez pakietu.

## Faza 3 — Konfiguracja i raporty

### M3.1 Ustawienia — KRA-43
Źródła: `screens/13-ustawienia.md`, `Ustawienia-*.dc.html`, `docs/COMPANY_PROFILE.md`, `docs/ACCESS_MANAGEMENT.md`.
- [ ] Wszystkie zakładki z makiety; zapis z kontrolą wersji (konflikt jak w COMPANY_PROFILE); ⌘S.
- [ ] Ostatniego administratora nie da się zablokować ani zdegradować (test).
- [ ] Macierz uprawnień ról zgodna z ACCESS_MANAGEMENT; egzekwowana przez serwer.

### M3.2 Moduły i pakiety — KRA-33
Źródła: `screens/13-ustawienia.md` (Moduły i pakiety), `Ustawienia-moduly.dc.html`, `LAYERS.md`.
- [ ] Włączanie modułów i pakietów per organizacja; moduły wymagane przez aktywny pakiet nie dają się wyłączyć.
- [ ] Wyłączenie pakietu z obowiązkami prawnymi wymaga potwierdzenia z ostrzeżeniem.

### M3.3 Wymagania rdzenia ze sprawdzianu — KRA-28
Źródła: `screens/25-sprawdzian-rdzenia.md`, `Sprawdzian-*.dc.html`.
- [ ] Własne typy urządzeń z polami; zalecenie z protokołu → szkic oferty; pola użytkownika z datą ważności; dowolne jednostki w magazynie.
- [ ] Organizacja testowa „Volt-Serwis” bez pakietu przechodzi przebieg: Mój dzień → urządzenie → zlecenie → protokół, bez słów branżowych HVACR.

### M3.4 Warstwa elastyczna — KRA-30
Źródła: `screens/18-wlasne-tabele.md`, `Tabela-*.dc.html`, `Ustawienia-pola-wlasne.dc.html`, `DECISIONS.md` 2026-11-20 „Warstwa elastyczna”.
Duży moduł — podziel na kroki z osobnymi commitami: pola własne → własne tabele → widoki → panel boczny z sekcji → import → akcje → uprawnienia.
- [ ] Definicje tabel, pól, widoków i układów per organizacja; wartości walidowane według definicji.
- [ ] Pola własne nie nadpisują pól rdzenia ani pakietu; typu pola nie zmienia się po zapisaniu danych.
- [ ] Akcje działają z uprawnieniami klikającego, nie usuwają danych i nie piszą do klientów bez potwierdzenia.
- [ ] Wyjątki uprawnień per pole obowiązują też w eksporcie i API (test).

### M3.5 Raporty — KRA-42
Źródła: `screens/12-raporty.md`, `screens/18-wlasne-tabele.md` (raport z własnej tabeli), `Raporty.dc.html`, `Raport-przetargi.dc.html`.
- [ ] Raport z własnej tabeli bez kart; panel ustawień wykresu: etykieta i jedno pole wartości w wierszu, grupy Dane / Wygląd / Dostęp.
- [ ] Przegląd miesiąca: 4 fakty, przychód wg rodzaju prac, marża z progiem 22 %, należności, technicy; widok tabeli dla każdego wykresu.
- [ ] Kwoty zgodne z modułami źródłowymi (test sum); zakładka F-gaz z pakietu; raporty z własnych tabel.

### M3.6 Skrzynka — KRA-44
Źródła: `screens/14-zgloszenia-skrzynka.md` (Skrzynka), `Skrzynka.dc.html`, `DECISIONS.md` (poczta, Gmail przez przekierowanie).
- [ ] Trzy kolumny, widoki, kanały; wiadomości z portalu i formularza działają bez integracji poczty.
- [ ] Utworzenie zgłoszenia lub leada z wiadomości; odpowiedź do klienta tylko po potwierdzeniu.
- [ ] Poczta e-mail podłączana po KRA-58 (projekt Pilotaż) — do tego czasu zatrzymaj się na tej części.

### M3.7 Audyt motywu ciemnego — KRA-32
- [ ] Każdy ekran porównany z planszą „-ciemny”; kontrast tekstu i ikon zgodny z WCAG AA.

---

## Dziennik planu

- 2026-11-22 — pierwsza wersja planu: 29 modułów w 4 fazach, powiązanych z zadaniami w Linear (nowe: KRA-63, KRA-64, KRA-65, KRA-66).
- 2026-11-22 — D1 rozstrzygnięta: Tailwind v4 na tokenach, stopniowo (M0.2 przepisane).
- 2026-11-22 — D2 zaakceptowana z góry pod warunkami (M0.1); statusy zadań w Linear i współpraca z czatem projektowym przez etykiety „projekt → kod” / „kod → projekt”.
- 2026-11-22 — sekcja „Zmiany planu”: nowe fazy i moduły, zmiany modułów zrobionych i niezrobionych, rozstrzyganie rozbieżności między planem a Linear.
- 2026-11-22 — CI w GitHub Actions i ochrona `main`; gałąź i PR na moduł z numerem KRA (zamiast gałęzi na fazę), scalanie automatyczne po zielonym CI, statusy w Linear przesuwa integracja.
- 2026-11-22 — tabela modułów generowana z Linear (`scripts/linear-plan-sync.mjs`, workflow „Linear → plan”); Linear jedynym źródłem prawdy o modułach.
- 2026-11-22 — czat projektowy: zmiana niezrobionych modułów M0.3 (karta firmy nad tabelą), M1.6 (telefon technika w stylu Linear mobile), M2.4 (portal bez kart + aplikacja klienta na telefon), M3.5 (raport z tabeli bez kart, czytelny panel); kryteria poprawione tu i w KRA-63, KRA-36, KRA-40, KRA-42.
- 2026-11-23 — dopisana sekcja „Warunki zatrzymania” (była przywoływana, ale jej brakowało; zebrana z zasad PR do akceptacji, CI i D2) oraz „Tryby pracy” z komendami `/kontrola`, `/plany`, `/paczka` i agentem `wykonawca`.
- 2026-11-23 — czat projektowy: aplikacja klienta na telefon odłożona (właściciel szuka innego kierunku niż A/B); usunięta z kryteriów M2.4 tu i w KRA-40. Priorytet: program na komputer.
- 2026-11-23 — czat projektowy: odłożone w całości M1.6 Telefon technika (KRA-36) i M2.4 Portal klienta (KRA-40) — „[odłożone]” w tytule w Linear i adnotacja w sekcjach; priorytet: program na komputer.
- 2026-11-23 — czat projektowy: nowy moduł M0.6 Lewy panel (rozwinięty / zwinięty / ukryty), KRA-68, po M0.2. Skrzynka, Planowanie i Ustawienia zostają w dwóch liniach (wariant „jedna linia” odrzucony) — bez zmian w modułach.
- 2026-11-26 — „Modele i oszczędzanie limitu”: `wykonawca` i `reviewer` na Sonnecie, ówczesny koordynator na Opusie, moduły trudne z wykonawcą na Opusie. Rola koordynatora zniesiona 2026-12-08 (wpis niżej).
- 2026-12-08 — scalanie PR agentów kodujących przechodzi na Managera Projektu (`AGENTS.md`). Skład agentów: `docs/AGENCI.md`. Auto-merge zostaje przy workflow „Linear → plan”.
- 2026-12-08 — obieg agentów: recenzent czyta diff gałęzi i jest na Opusie; pętla recenzji to dwie rundy plus trzecia na Opusie; `/paczka` domyślnie 3 moduły i najwyżej 5 PR; wpis modułu tylko w `docs/status/KRA-<nr>.md`.
- 2026-12-08 — właściciel znosi osobne role koordynatora i specjalisty ds. automatyzacji. Raport stanu, migracja i uruchomienie audytu są procedurami Managera Projektu (`docs/procedury/`). Audyt wykonuje świeży wykonawca, bez kontekstu Managera.
- 2026-12-08 — Claude Code w GitHub Actions jest domyślnym wykonawcą kolejki (subskrypcja, nie klucz API). Odbior na Haiku, wykonawca na Opusie przy etykiecie `trudność:wysoka`. Wybór narzędzia: `docs/AGENCI.md`.

<!-- Dowód KRA-92: ten PR zmienia wyłącznie ten plik, żeby kontrola „Rdzeń” zaraportowała status. Nie scalać. -->
