# Plan: Rdzeń workflow AI (pętle wielokrotnego użytku)

Brief: [`docs/plany/brief-rdzen-workflow.md`](https://github.com/Yamal7/Avero/blob/plan/rdzen-workflow/docs/plany/brief-rdzen-workflow.md) (wersja 2, z decyzjami E3) · Zadanie Linear: `KRA-78` · Wersja: 1 · Data: 2026-12-12

Kontekst repozytorium, na którym oparto plan (stan `main` z 2026-12-12): ścieżki i nazwy niżej odnoszą się do istniejących plików, chyba że zadanie oznacza plik jako **(nowy)**.

## Cel

Zbudować workflow pracy z agentami AI (planowanie i realizacja w pętlach z bezpiecznikami), który najpierw sprawdzamy ręcznie na jednej funkcji Avero (F0), potem automatyzujemy w GitHub Actions z bezpiecznikami w kodzie (F1), a na końcu wydzielamy do osobnego repozytorium dystrybuowanego Copierem i uruchamiamy w drugim projekcie po zmianie wyłącznie adaptera (F2).

## Założenia

1. **Fazy z bramami.** F1 startuje dopiero po bramie T8 (decyzja Pascala po retro F0), F2 dopiero po bramie T28 (drugi projekt wskazany z nazwy, E3.7). Jeśli retro F0 pokaże, że etap procesu wymaga przebudowy, odpowiednie zadanie F1 zmieniamy briefem zmiany (procedura planowania, §7), a nie po cichu.
2. **Pilot F0 to inna funkcja niż KRA-78.** KRA-78 opisuje sam workflow. Pilot to funkcja aplikacji web Avero (E3.8), wybrana przez Pascala (Otwarte pytania, P1).
3. **Orkiestrator w F0 = Grok Bot na koncie Linear Pascala.** Autor zmiany etykiety nie jest wtedy technicznie rozróżnialny (komentarz K1 na KRA-78 ma autora „Pascal”). W F0 każdą bramę Pascal potwierdza dodatkowo w czacie z orkiestratorem (fallback z zasady 5 procedury planowania).
4. **Od F1 etykiety stanu i komentarze K1/K2/K3 zmienia wyłącznie workflow** na tokenie aplikacji Linear z `actor=app` (E3.2, E3.3). Grok Bot nie zmienia etykiet stanu i nie pisze komentarzy K1–K3, bo w Linear wygląda jak Pascal. Grok Bot zostaje: czat, raporty i role recenzentów briefu i planu (E3.6), których wynik zapisuje jako plik na gałęzi planowania.
5. **Workflowy zmienia agent Cursor.** Aplikacja GitHub Claude nie zmienia `.github/workflows` (`docs/AGENCI.md` › „Hooki w przebiegu Actions”). Zadania zmieniające pliki w `.github/workflows/` mają wykonawcę `agent:cursor`; pozostałe zadania kodowe `agent:claude` (domyślna kolejka).
6. **Bez nowych zależności npm.** Skrypty rdzenia używają tylko modułów wbudowanych Node 22, `gh` CLI i `fetch` (wzorzec `scripts/linear-plan-sync.mjs`). Nowe narzędzia poza npm: Cursor CLI (E3.5, E3.6) i Copier przez `pipx` (E3.4) — oba zatwierdzone w E3. Playwright już jest w `devDependencies`.
7. **Testy skryptów rdzenia** leżą w `rdzen/testy/*.test.ts` i importują `.mjs` z typami `.d.mts` (wzorzec `scripts/*.d.mts` + `tests/*.test.ts`). Vitest nie ma własnego `include`, więc domyślny wzorzec je obejmie; `tsconfig.json` obejmuje `**/*.ts`.
8. **Istniejący recenzent w sesji zostaje** (Claude Code: `reviewer` na Opusie; Cursor: `.cursor/agents/reviewer.md` na `grok-4.7`). Recenzja kodu w CI (E3.6) jest dodatkową kontrolą, nie zastępuje pętli z `docs/PLAN.md` › „Pętla recenzji”.
9. **Ręczne zadania Cursora poza fallbackiem bez zmian.** E3.5 dotyczy fallbacku po limicie Claude. Wiersze „Pilna poprawka produkcji” i „Zmiana UI z przeglądarką” w `docs/AGENCI.md` › „Wybór Claude albo Cursor” zostają, poza wierszami o limicie, które zmienia T21.
10. **Czas Pascala na funkcję (E3.7)** — przyjęta metoda pomiaru do potwierdzenia po F0 (P2): zdarzenia właściciela (komentarze, zmiany etykiet bram, recenzje PR, commity) w zadaniach funkcji łączone w sesje, gdy odstęp ≤ 15 min; czas sesji = od pierwszego do ostatniego zdarzenia + 5 min; czas funkcji = suma sesji. Próg ustala retro F0 (T8).
11. **„Pierwsze 10 PR” (E3.7)** liczymy od startu realizacji pilota F0, bez gałęzi `bot/` i `dependabot/` (jak `scripts/agent-metrics.mjs`).
12. Zadania z tego planu w E8 trafią do zespołu KRA i do tabeli w `docs/PLAN.md` przez workflow „Linear → plan” (bierze wszystkie zadania zespołu). Przyjmujemy to; nie zmieniamy `scripts/linear-plan-sync.mjs`.

## Ryzyka

| Ryzyko | Skutek | Odpowiedź w planie |
| --- | --- | --- |
| **Najbardziej ryzykowne:** historia zadania w Linear nie pozwala skryptowi odróżnić zmiany etykiety bramy przez Pascala od zmiany przez orkiestratora (pola `actor` / `botActor` w `IssueHistory`) | Bramy „tylko właściciel” w F1 są nieegzekwowalne, cała automatyzacja F1 (E3.2, E3.3) traci podstawę | T5 (prototyp w F0, tylko odczyt) sprawdza dostępność pól na KRA-78; T16 potwierdza rozróżnienie po utworzeniu aplikacji (T13). Jeśli T5 wykaże brak pól → stop F1 i decyzja Pascala na bramie T8 |
| Pilot F0 nie dojdzie do `zadania-utworzone` bez `plan-eskalacja` | Kryterium sukcesu 1 niespełnione, procedury do poprawy przed automatyzacją | T6 z dziennikiem; T8 poprawia procedury, zanim powstanie automat |
| Cursor CLI z modelem Claude rozlicza się po cenie API (`docs/AGENCI.md` › „Cursor a pole model”) | Nieprzewidziany koszt fallbacku | T21: przełącznik `CURSOR_FALLBACK` (zmienna repozytorium), fallback tylko bez `trudność:wysoka`; limit wydatków w panelu Cursora (D6) |
| Recenzent CI z tej samej rodziny co autor PR wykonanego w Cursorze (Grok) | Łamie regułę „recenzent ≠ rodzina autora” (E3.6) | T15: mapowanie zależne od rodziny autora; T22 wybiera model według etykiety `model:*` (D8) |
| Wymóg recenzji Code Owners blokuje PR z `.claude/` i workflowów, które dziś scala Manager Projektu | Więcej PR czeka na Pascala | Świadomie przyjęte w E3.3; T11 aktualizuje `AGENTS.md` pkt 8 i `docs/agenci-mcp.md` |
| Podglądy Vercel są chronione albo nie wysyłają `deployment_status` do GitHub | Brak zrzutów z podglądu PR (E3.8) | T13: sekret obejścia ochrony; T23 zaczyna od sprawdzenia zdarzenia na jednym PR; zapas: zostaje obecny tryb lokalny `ui-screenshots.yml` |
| Zdarzenia tworzone przez `GITHUB_TOKEN` nie uruchamiają innych workflowów, a `claude-code.yml` przyjmuje tylko nadawcę typu `User` | Workflow realizacji nie wyzwoli Claude Code | T13: osobny token `ORKIESTRATOR_GH_TOKEN`; T24 używa go do etykiety `agent:claude` |
| Ręczna kopia ZIP na claude.ai rozjedzie się z repo | Czat pracuje na starej wersji skilla | T4 (`syncClaudeAiSkills: false`), T25 (ZIP przy tagu, instrukcja wgrania) |
| Copier wymaga dostępu do prywatnego repozytorium rdzenia | `copier update` nie działa w Actions | T29: token `RDZEN_REPO_TOKEN` tylko do odczytu |

## Pre-mortem

1. **Automat zbudowany na procesie, który się zmienił** — odpowiedź: F0 przed F1, retro T8 z listą „etap → zmieniony w F0?”, automatyzacja tylko etapów oznaczonych jako stabilne; reszta briefem zmiany.
2. **Bramy dalej przechodzą „jako Pascal”** — odpowiedź: T5 (wczesny prototyp), T13 (aplikacja `actor=app`), T16 (sprawdzanie autora w kodzie), założenie 4 (Grok Bot nie zmienia etykiet stanu od F1).
3. **Pascal i tak poprawia większość PR** (kryterium 70% z 10 PR) — odpowiedź: T26 liczy metrykę od pilota F0, T8 i T27 raportują ją na bramach; recenzja CI (T22) i zrzuty z podglądu (T23) skracają przegląd. Jeśli próg nie zostanie osiągnięty po F1, brama T28 decyduje o F2 — akceptujemy, bo próg ma sens dopiero na realnej próbie.
4. **Rdzeń „przecieka” treścią Avero i nie da się go przenieść** — odpowiedź: T10 (kontrola neutralności w CI od F1), T33 (drugi projekt tylko z adapterem).
5. **Dwa wykonawcy dają różne wyniki** — odpowiedź: T21 (ten sam workflow, ten sam prompt, te same kontrole), T26 (metryki z podziałem na `agent:*`).

## Katalog etapów (zakładany w T2 jako `rdzen/etapy/katalog.md`)

Katalog nie istnieje w repozytorium; ścieżki zadań poniżej używają wyłącznie tych etapów. T2 zapisuje je w tej samej postaci.

| Etap | Kto | Co musi powstać | Kiedy obowiązkowy |
| --- | --- | --- | --- |
| `implementacja` | wykonawca (Claude Code: sesja główna → `wykonawca`; Cursor: agent) | commity na gałęzi zadania, testy razem z kodem | zadanie zmienia kod, skrypt albo workflow |
| `testy` | wykonawca + CI | zielone `pnpm verify:fast` (przy `supabase/`: `pnpm verify`), zielone „Aplikacja”/„Baza danych”, dla workflowów: link do udanego przebiegu | po `implementacja` |
| `recenzja-kodu` | `reviewer` w sesji; od T22 także recenzja CI | raport recenzji w PR | po `testy` |
| `recenzja-designu` | F0/F1: zrzuty Playwright (jasny, ciemny) oceniane przez Pascala; model-recenzent dopiero po pilotażu (E3.8) | zrzuty dołączone do PR | zadanie zmienia UI (etap opcjonalny dla projektów bez UI) |
| `odbior` | subagent `odbior` | werdykt w opisie PR | każdy PR agenta |
| `dokumentacja` | wykonawca | zmiana tylko plików tekstowych procedur/konfiguracji agentów; zielone CI | zadanie bez kodu |
| `konfiguracja-reczna` | Pascal | krok w panelu usługi (GitHub, Linear, Vercel, Cursor); dowód w komentarzu zadania Linear; bez PR | zadanie wymaga uprawnień właściciela lub sekretów |
| `operacja-orkiestratora` | orkiestrator przez API (Linear/GitHub), bez zmiany kodu | dowód w komentarzu zadania Linear | zmiana danych w narzędziach |
| `pilotaz` | orkiestrator + role + Pascal | przejście procesu na realnej funkcji z dziennikiem | zadania pilotażu |
| `przeglad-wlasciciela` | Pascal | scalenie PR albo decyzja bramy w Linear | każde zadanie z PR i każda brama faz |

## Kamienie milowe

1. **M1 – Adapter, katalog etapów i spisany proces realizacji (F0):** T1, T2, T3, T4, T5. Przyrost: `docs/adapter-rdzenia.json`, `rdzen/etapy/katalog.md`, `docs/procedury/proces-realizacji.md` na `main`; `node rdzen/skrypty/autor-bramy.mjs KRA-78 brief-zatwierdzony` wypisuje werdykt.
2. **M2 – Ręczny pilotaż (F0):** T6, T7, T8. Przyrost: funkcja pilotażowa zaplanowana i zrealizowana według procedur, dziennik i retro na `main`, decyzja o F1.
3. **M3 – Rdzeń w `rdzen/` i kontrole (F1):** T9, T10, T11, T12, T13, T14, T15. Przyrost: źródła rdzenia w `rdzen/` z kontrolą „Rdzeń” w CI, ochrona `main` z Code Owners, tożsamość aplikacji w Linear, grupa etykiet `stan`.
4. **M4 – Automatyczne planowanie (F1):** T16, T17, T18, T19, T20. Przyrost: testowy brief przechodzi E1–E8 przez `planowanie.yml` z bezpiecznikami w kodzie.
5. **M5 – Realizacja i kontrole PR (F1):** T21, T22, T23, T24, T25, T26. Przyrost: fallback Cursor CLI, recenzja kodu w CI, zrzuty z podglądu, wyzwalanie realizacji z Linear, ZIP skilli, metryki.
6. **M6 – Pilot F1 (F1):** T27, T28. Przyrost: druga funkcja Avero przez automat, metryki z kryteriów sukcesu, decyzja o F2 z nazwą drugiego projektu.
7. **M7 – Osobne repozytorium i drugi projekt (F2):** T29, T30, T31, T32, T33. Przyrost: rdzeń jako szablon Copier, Avero i drugi projekt na tej samej wersji, aktualizacja przez PR.

## Zadania

Pola: **Wykonawca** = etykieta dyspozycji z `docs/AGENCI.md` albo osoba; **Pliki** = co powstaje **(nowy)** lub się zmienia; **Weryfikacja** = jak sprawdzić kryterium.

### Faza F0 — ręczny pilotaż

### T1 – Adapter rdzenia: `docs/adapter-rdzenia.json`
- Opis: Plik z parametrami, które rdzeń czyta z projektu (tabela §2 `docs/procedury/proces-planowania.md`) z rzeczywistymi wartościami Avero, plus pola potrzebne dalej w planie. Klucze: `wlasciciel` (imię, login GitHub `Yamal7`, identyfikator użytkownika Linear), `zespol_linear` (`KRA`, identyfikator zespołu Kranz_), `katalog_planow` (`docs/plany/`), `galaz_planowania_prefiks` (`plan/`), `katalog_skilli` (`.claude/skills/`), `katalog_etapow` (`rdzen/etapy/`), `limit_rund_planu` (3), `limit_czasu_etapu` (30 min), `etykieta_sciezki_prefiks` (`sciezka:`), `limit_rownoleglych_zadan` (2; brief: 2–3), `role_modele` (rola → narzędzie, model, rodzina; wartości z `AGENTS.md` › „Modele” i E3.6), `zakazane_w_rdzeniu` (lista słów projektowych, m.in. „Avero”, „HVACR”, „KRA-”, „Kranz”, „Stachu”, „Ziutek”), `skille_fazy_czatu` (`["przygotuj-brief"]`), `wersja_rdzenia` (`0.1.0`). `AGENTS.md` dostaje jedno zdanie z odnośnikiem w akapicie „Procedury operacyjne”. `docs/procedury/proces-planowania.md` §2: „adapter” wskazuje ten plik.
- Pliki: `docs/adapter-rdzenia.json` (nowy), `tests/adapter-rdzenia.test.ts` (nowy), `AGENTS.md`, `docs/procedury/proces-planowania.md`.
- Kryterium ukończenia: test `tests/adapter-rdzenia.test.ts` przechodzi i sprawdza, że JSON się parsuje, ma wszystkie klucze z tabeli §2 procedury oraz `role_modele`, `zakazane_w_rdzeniu`, `skille_fazy_czatu`, `limit_rownoleglych_zadan` ∈ {2, 3}; `AGENTS.md` i §2 procedury linkują do pliku.
- Weryfikacja: `pnpm verify:fast`; CI „Aplikacja”.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:claude`
- Zależy od: —
- Sekwencyjne: tak (`AGENTS.md` i `proces-planowania.md` zmieniają też T3, T8, T11)
- Ryzyka: identyfikatory Linear wpisane z błędem → test nie wykryje; wartości odczytuje orkiestrator z Linear i podaje w zadaniu.

### T2 – Szkielet `rdzen/`, katalog etapów i pominięcie wdrożenia Vercel
- Opis: Katalog `rdzen/` z `README.md` (zasada „bez treści projektowych”, struktura: `etapy/`, `skille/`, `procedury/`, `skrypty/`, `testy/`, `szablony/`) i `rdzen/etapy/katalog.md` z dziesięcioma etapami z sekcji „Katalog etapów” tego planu (nazwa, kto, co musi powstać, kiedy obowiązkowy, znacznik „opcjonalny dla projektów bez UI” przy `recenzja-designu`). `scripts/vercel-ignore.sh` dostaje wyjątek `:(exclude)rdzen`, żeby zmiany tylko w rdzeniu nie uruchamiały wdrożenia (dziś `rdzen/` by je uruchamiał).
- Pliki: `rdzen/README.md` (nowy), `rdzen/etapy/katalog.md` (nowy), `scripts/vercel-ignore.sh`, `tests/vercel-ignore.test.ts`, `AGENTS.md` (lista ścieżek pomijających wdrożenie w akapicie o Vercel).
- Kryterium ukończenia: `tests/vercel-ignore.test.ts` ma przypadek „commit tylko w `rdzen/` → kod 0” i przechodzi; `rdzen/etapy/katalog.md` zawiera dokładnie etapy: implementacja, testy, recenzja-kodu, recenzja-designu, odbior, dokumentacja, konfiguracja-reczna, operacja-orkiestratora, pilotaz, przeglad-wlasciciela; `grep -riE "avero|hvacr|kra-" rdzen/` nie zwraca wyników.
- Weryfikacja: `pnpm verify:fast`; ręczny `grep` z kryterium wklejony w PR.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:claude`
- Zależy od: T1
- Sekwencyjne: tak (`AGENTS.md`)

### T3 – Spisanie `docs/procedury/proces-realizacji.md` (stan obecny)
- Opis: Procedura realizacji w obecnym kształcie, zanim cokolwiek zmienimy (decyzja briefu): wyzwalacz `zadania-utworzone`, wybór zadań gotowych (zależności scalone, najwyżej `limit_rownoleglych_zadan` naraz), dyspozycja na Claude Code w Actions (`.github/workflows/claude-code.yml`, etykiety `agent:claude`, `trudność:wysoka`) albo Cursor (`agent:cursor`), pętla w sesji (sesja główna → `wykonawca` → `reviewer` → `odbior`), bramki PR (CI, `pr-body.yml`, `agent-labels.yml`), limity (3 rundy recenzji, 3 próby czerwonego CI, 180 min przebiegu, 1 slot subskrypcji), przypadek limitu (`limit-claude`), raport do właściciela, scalenie. Tekst neutralny: role i nazwy przez parametry adaptera (`wlasciciel`, orkiestrator, narzędzia wykonawców), z odnośnikami do źródeł reguł w projekcie (`AGENTS.md`, `docs/AGENCI.md`, `docs/PLAN.md`). Poprawić odnośnik w `docs/procedury/proces-planowania.md` §7 (dziś `procesy/realizacja.md`, plik nie istnieje) i dopisać procedurę do listy w `AGENTS.md`.
- Pliki: `docs/procedury/proces-realizacji.md` (nowy), `docs/procedury/proces-planowania.md`, `AGENTS.md`.
- Kryterium ukończenia: plik ma sekcje „Wyzwalacz”, „Wejście”, „Kroki”, „Bezpieczniki” (tabela z wartościami wyżej, każda z odnośnikiem do źródła), „Limit subskrypcji”, „Wyjście i raport”; `grep -iE "avero|hvacr|stachu|ziutek|kra-[0-9]" docs/procedury/proces-realizacji.md` nie zwraca wyników; §7 procedury planowania linkuje do istniejącego pliku.
- Weryfikacja: przegląd Pascala; `grep` z kryterium wklejony w PR; CI zielone.
- Ścieżka: dokumentacja → przeglad-wlasciciela
- Wykonawca: `agent:claude`
- Zależy od: T1
- Sekwencyjne: tak (`AGENTS.md`, `proces-planowania.md`)

### T4 – `syncClaudeAiSkills: false` w `.claude/settings.json`
- Opis: Wyłączenie pobierania skilli z konta claude.ai w sesjach projektu (E3.9), żeby role w repozytorium widziały tylko wersję z repo. Najpierw sprawdzić klucz w dokumentacji ustawień Claude Code i podać odnośnik w PR.
- Pliki: `.claude/settings.json`, `tests/agent-hooks.test.ts` albo `tests/claude-settings.test.ts` (nowy) — test, że klucz ma wartość `false` i że listy `allow/ask/deny` się nie zmieniły.
- Kryterium ukończenia: test przechodzi; odnośnik do dokumentacji klucza w opisie PR. Jeśli dokumentacja nie zna klucza — PR z tytułem `[do akceptacji]` z opisem i propozycją zamiennika, bez zgadywania.
- Weryfikacja: `pnpm verify:fast`.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:claude`
- Zależy od: —
- Sekwencyjne: nie

### T5 – Prototyp: autor bramy z historii Linear (najbardziej ryzykowne założenie)
- Opis: Czysta funkcja `autorBramy(historia, etykieta, wlasciciel)` zwracająca `wlasciciel` | `inny` | `nierozstrzygalny` na podstawie ostatniego wpisu historii zadania, który dodał etykietę (pola `actor`, `botActor`, `addedLabels` z `IssueHistory` w API GraphQL Linear) oraz tryb CLI `node rdzen/skrypty/autor-bramy.mjs <ZADANIE> <ETYKIETA>`, który czyta historię kluczem `LINEAR_API_KEY` (tylko odczyt, wzorzec `scripts/linear-plan-sync.mjs`) i wypisuje werdykt. „Nierozstrzygalny” = wpis zrobiony kontem właściciela, gdy w adapterze nie ma jeszcze tożsamości aplikacji orkiestratora (stan dziś).
- Pliki: `rdzen/skrypty/autor-bramy.mjs` (nowy), `rdzen/skrypty/autor-bramy.d.mts` (nowy), `rdzen/testy/autor-bramy.test.ts` (nowy) z danymi przykładowymi w teście.
- Kryterium ukończenia: testy pokrywają 4 przypadki (właściciel bez aplikacji w adapterze → nierozstrzygalny; aplikacja/bot → inny; inny użytkownik → inny; brak wpisu → inny) i przechodzą; Pascal uruchamia CLI lokalnie na `KRA-78 brief-zatwierdzony` i wkleja wynik w komentarz zadania (oczekiwane: `nierozstrzygalny` oraz widoczne pola `actor`/`botActor`). Jeśli API nie zwraca tych pól — wynik trafia jako blokada do retro T8.
- Weryfikacja: `pnpm verify:fast`; komentarz z wynikiem CLI.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:claude` (uruchomienie CLI: Pascal, bo klucz Linear jest tylko u właściciela i w sekretach)
- Zależy od: T2
- Sekwencyjne: nie

### T6 – Pilot F0: planowanie funkcji Avero ręcznie (E1–E8)
- Opis: Pascal wybiera funkcję pilotażową (P1) i zamyka czat skillem `przygotuj-brief`. Orkiestrator prowadzi ręcznie etapy E1–E8 procedury planowania w świeżych sesjach ról (recenzent briefu i planu: Grok Bot, planista: Claude Code w `Plan Mode`), z bramami potwierdzanymi także w czacie (założenie 3). Przed startem orkiestrator zakłada brakujące etykiety stanu: `plan-poprawki`, `plan-zaakceptowany`, `zadania-utworzone`, `proces-blad`. Na gałęzi planowania pilota prowadzi `docs/plany/pilot-f0-dziennik.md`: dla każdego etapu znacznik czasu, rola, model, liczba rund, odstępstwa od procedury, zdarzenia Pascala (do metody z założenia 10).
- Pliki: `docs/plany/brief-<pilot>.md`, `recenzja-briefu-<pilot>.md`, `plan-<pilot>.md`, `recenzja-planu-<pilot>-r<N>.md`, `pilot-f0-dziennik.md` (wszystkie nowe, przez PR gałęzi `plan/<pilot>`).
- Kryterium ukończenia: zadanie pilota ma etykietę `zadania-utworzone` i w historii nie miało `plan-eskalacja` (kryterium sukcesu z E3.7); dziennik ma wpis dla każdego etapu E1–E8; PR planowania pilota scalony do `main`.
- Weryfikacja: historia etykiet zadania w Linear; dziennik w PR.
- Ścieżka: pilotaz → przeglad-wlasciciela
- Wykonawca: orkiestrator (Grok Bot) + role w świeżych sesjach; bramy: Pascal
- Zależy od: T1, T2, T4
- Sekwencyjne: nie

### T7 – Pilot F0: realizacja zadań pilota według `proces-realizacji.md`
- Opis: Zadania utworzone w T6 przechodzą proces z T3 bez zmian w automatyzacji. Dziennik pilota dostaje sekcję realizacji: dla każdego PR wykonawca (`agent:*`), model, rundy recenzji, próby CI, commity Pascala, recenzje Pascala z żądaniem zmian, zdarzenia Pascala.
- Pliki: `docs/plany/pilot-f0-dziennik.md` (dopisanie; PR dokumentacyjny po zakończeniu); kod pilota powstaje w zadaniach pilota, nie w tym zadaniu.
- Kryterium ukończenia: każde zadanie pilota ma scalony PR albo PR z `[do akceptacji]` i decyzją Pascala; dziennik ma wiersz dla każdego PR z polami wyżej.
- Weryfikacja: lista PR z `Closes KRA-…` zadań pilota; dziennik.
- Ścieżka: pilotaz → przeglad-wlasciciela
- Wykonawca: orkiestrator; PR pilota: `agent:claude`/`agent:cursor` według `docs/AGENCI.md`
- Zależy od: T3, T6
- Sekwencyjne: nie

### T8 – Retro F0 i brama F0 → F1
- Opis: `docs/plany/retro-f0.md`: (a) tabela „etap E1–E8 i kroki realizacji → zmieniony w F0? tak/nie, dlaczego”, (b) poprawki procedur z pilota naniesione w `docs/procedury/proces-planowania.md` i `proces-realizacji.md` w tym samym PR, (c) metryki pilota (rundy, eskalacje, PR bez poprawek Pascala, czas Pascala wg założenia 10), (d) propozycja progu czasu Pascala na funkcję z uzasadnieniem (E3.7: próg po F0), (e) wynik T5, (f) lista zadań F1, które trzeba zmienić briefem zmiany. Pascal zatwierdza próg i start F1 komentarzem w Linear.
- Pliki: `docs/plany/retro-f0.md` (nowy), `docs/procedury/proces-planowania.md`, `docs/procedury/proces-realizacji.md`.
- Kryterium ukończenia: retro zawiera punkty (a)–(f); próg czasu jest liczbą minut; komentarz Pascala „start F1” (lub decyzja o stopie) w zadaniu T8; PR scalony.
- Weryfikacja: przegląd Pascala.
- Ścieżka: dokumentacja → przeglad-wlasciciela
- Wykonawca: `agent:claude` (tekst z dziennika), decyzja: Pascal
- Zależy od: T5, T7
- Sekwencyjne: tak (procedury)

### Faza F1 — automatyzacja z bezpiecznikami w kodzie

### T9 – Źródła rdzenia w `rdzen/` i rozkładanie kopii
- Opis: Źródłem plików rdzenia staje się `rdzen/` (E3.1): `rdzen/skille/{napisz-plan,recenzja-planu,przygotuj-brief,recenzja-briefu}/SKILL.md` oraz `rdzen/procedury/{proces-planowania,proces-realizacji}.md`. Skrypt `rdzen/skrypty/rozloz.mjs` kopiuje je jednokierunkowo tam, gdzie czytają je narzędzia (`.claude/skills/<nazwa>/SKILL.md`, `docs/procedury/`), dopisując pod nagłówkiem YAML komentarz „plik generowany z `rdzen/…`, nie edytuj”; tryb `--check` kończy się kodem 1 przy różnicy. Skille projektowe (`migracja-supabase`, `precision-ui`) i procedury projektowe (`audyt-przeplywu`, `migracja`, `raport-stanu`) zostają poza rdzeniem. Wariant do akceptacji: D1.
- Pliki: `rdzen/skille/…`, `rdzen/procedury/…` (nowe, przeniesione), `rdzen/skrypty/rozloz.mjs` + `.d.mts` (nowe), `rdzen/testy/rozloz.test.ts` (nowy), kopie w `.claude/skills/` i `docs/procedury/` (regenerowane), `rdzen/README.md`.
- Kryterium ukończenia: test sprawdza, że `--check` zwraca 0 na zgodnym drzewie i 1 po zmianie kopii; `node rdzen/skrypty/rozloz.mjs --check` zwraca 0 na gałęzi PR; nagłówek `name` w kopiach jest pierwszą sekcją pliku (Cursor i Claude Code dalej widzą skille).
- Weryfikacja: `pnpm verify:fast`; wynik `--check` w PR.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:claude`
- Zależy od: T8
- Sekwencyjne: tak (przenosi procedury zmieniane w T3, T8)

### T10 – Kontrola CI „Rdzeń”: neutralność, nagłówki skilli, zgodność kopii
- Opis: `rdzen/skrypty/sprawdz.mjs` uruchamia wszystkie `rdzen/skrypty/sprawdz-*.mjs` (kolejne kontrole dochodzą bez zmiany workflowu). Na start: `sprawdz-neutralnosc.mjs` (słowa z `zakazane_w_rdzeniu` adaptera, bez rozróżniania wielkości liter, w `rdzen/**`), `sprawdz-skille.mjs` (pole `name` = nazwa folderu dla każdego `.claude/skills/*/SKILL.md` — wymóg Cursora), `rozloz.mjs --check`. Nowy workflow `.github/workflows/rdzen.yml` (job „Rdzeń”) na `pull_request` ze ścieżkami `rdzen/**`, `.claude/skills/**`, `docs/procedury/**`, `docs/adapter-rdzenia.json`.
- Pliki: `rdzen/skrypty/sprawdz.mjs`, `sprawdz-neutralnosc.mjs`, `sprawdz-skille.mjs` + `.d.mts` (nowe), `rdzen/testy/sprawdz.test.ts` (nowy), `.github/workflows/rdzen.yml` (nowy).
- Kryterium ukończenia: testy pokazują porażkę dla słowa z listy w pliku `rdzen/`, dla `name` niezgodnego z folderem i dla rozjechanej kopii; przebieg „Rdzeń” na PR jest zielony (link w PR).
- Weryfikacja: `pnpm verify:fast`; przebieg workflowu.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor` (nowy workflow)
- Zależy od: T9
- Sekwencyjne: nie

### T11 – `CODEOWNERS` dla rdzenia i konfiguracji agentów
- Opis: E3.3. `.github/CODEOWNERS` dostaje `@Yamal7` dla `/rdzen/`, `/docs/adapter-rdzenia.json`, `/docs/procedury/`, `/.claude/`, `/.github/workflows/`, `/AGENTS.md`, `/CLAUDE.md` (obok istniejących `supabase/`). `docs/agenci-mcp.md` › „Wymóg recenzji CODEOWNERS”: decyzja właściciela z E3 włącza wymóg, lista wymaganych kontroli („Aplikacja”, „Baza danych”, „Rdzeń”). `AGENTS.md` pkt 8: nowe ścieżki czekają na właściciela.
- Pliki: `.github/CODEOWNERS`, `docs/agenci-mcp.md`, `AGENTS.md`.
- Kryterium ukończenia: plik ma 7 nowych wpisów; `docs/agenci-mcp.md` i `AGENTS.md` pkt 8 są z nim zgodne; `docs/PLAN.md` nie jest objęty (auto-merge „Linear → plan” dalej działa).
- Weryfikacja: przegląd Pascala; GitHub pokazuje Code Owners na PR zmieniającym `rdzen/`.
- Ścieżka: dokumentacja → przeglad-wlasciciela
- Wykonawca: `agent:cursor` (plik w `.github/` obok workflowów; bezpieczniej poza aplikacją Claude)
- Zależy od: T9
- Sekwencyjne: tak (`AGENTS.md`)

### T12 – Ochrona `main`: Code Owners i kontrola „Rdzeń” (krok ręczny)
- Opis: Pascal w Settings → Branches → reguła `main` włącza „Require a pull request before merging”, „Require review from Code Owners” i dodaje „Rdzeń” do wymaganych kontroli (obok „Aplikacja”, „Baza danych”).
- Pliki: —
- Kryterium ukończenia: zrzut ustawień reguły w komentarzu zadania; testowy PR zmieniający `rdzen/README.md` pokazuje wymaganą recenzję `@Yamal7` i kontrolę „Rdzeń”.
- Weryfikacja: komentarz z dowodem.
- Ścieżka: konfiguracja-reczna → przeglad-wlasciciela
- Wykonawca: Pascal
- Zależy od: T10, T11
- Sekwencyjne: nie

### T13 – Tożsamość orkiestratora i sekrety F1 (krok ręczny)
- Opis: Pascal: (1) tworzy w Linear aplikację OAuth orkiestratora i token z `actor=app` (zakres: odczyt, zapis zadań i komentarzy, etykiety) → sekret repozytorium `LINEAR_ORKIESTRATOR_TOKEN`; (2) zapisuje identyfikator aktora aplikacji w komentarzu (trafia do adaptera w T16); (3) `CURSOR_API_KEY` (Cursor CLI w Actions); (4) w Vercel „Protection Bypass for Automation” → sekret `VERCEL_AUTOMATION_BYPASS_SECRET`; (5) fine-grained token z uprawnieniem Issues (read/write) do `Yamal7/Avero` → `ORKIESTRATOR_GH_TOKEN` (zdarzenia z `GITHUB_TOKEN` nie uruchamiają innych workflowów); (6) limit wydatków na żądanie w panelu Cursora (D6).
- Pliki: —
- Kryterium ukończenia: komentarz w zadaniu z listą 5 nazw sekretów widocznych w Settings → Secrets (bez wartości), identyfikatorem aktora aplikacji i ustawionym limitem wydatków.
- Weryfikacja: komentarz; pierwsze użycie w T16/T17/T21/T23/T24.
- Ścieżka: konfiguracja-reczna → przeglad-wlasciciela
- Wykonawca: Pascal
- Zależy od: T8
- Sekwencyjne: nie

### T14 – Grupa etykiet `stan` w Linear
- Opis: E3.2 („jedna etykieta stanu – grupa w Linear”). Orkiestrator: sprawdza, że żadne zadanie zespołu KRA nie ma dwóch etykiet stanu; tworzy grupę `stan` (pojedynczy wybór) i przenosi do niej 12 etykiet z §3 procedury planowania (tworząc brakujące). `rdzen/procedury/proces-planowania.md` §3 zapisuje grupę jako źródło „dokładnie jednej” etykiety — zmiana tekstu w T16.
- Pliki: — (zmiana w Linear)
- Kryterium ukończenia: lista etykiet zespołu pokazuje 12 etykiet z rodzicem `stan`; na zadaniu testowym dodanie drugiej etykiety stanu zastępuje pierwszą (dowód w komentarzu).
- Weryfikacja: komentarz z wynikiem listy etykiet i testem.
- Ścieżka: operacja-orkiestratora → przeglad-wlasciciela
- Wykonawca: orkiestrator
- Zależy od: T8
- Sekwencyjne: nie

### T15 – Mapowanie „rola → model” i kontrola rodzin modeli
- Opis: E3.6. `role_modele` w adapterze: `planista` i `wykonawca` = Claude; `wykonawca_fallback` = Cursor CLI z modelem Claude (identyfikator z `agent --list-models`, wpisany w tym zadaniu); `recenzent_briefu`, `recenzent_planu` = Grok Bot; `recenzent_kodu_ci` = mapa „rodzina autora → model Cursor CLI” (claude → `grok-4.7`; grok/composer → model spoza rodzin Claude i Grok, D8). `rdzen/skrypty/sprawdz-modele.mjs` (uruchamiany przez `sprawdz.mjs` z T10) sprawdza: każdy recenzent ma inną rodzinę niż autor, którego recenzuje; `recenzent_kodu_ci` nigdy nie jest Claude; `.cursor/agents/reviewer.md` ma pin zgodny z adapterem.
- Pliki: `docs/adapter-rdzenia.json`, `rdzen/skrypty/sprawdz-modele.mjs` + `.d.mts` (nowe), `rdzen/testy/sprawdz-modele.test.ts` (nowy).
- Kryterium ukończenia: testy pokazują porażkę dla recenzenta z rodziny autora i dla Claude jako `recenzent_kodu_ci`; kontrola „Rdzeń” zielona na PR.
- Weryfikacja: `pnpm verify:fast`; przebieg „Rdzeń”.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:claude`
- Zależy od: T10, T13
- Sekwencyjne: tak (adapter: T1, T16, T24)

### T16 – Moduł stanu: bezpieczniki w kodzie
- Opis: `rdzen/skrypty/stan.mjs` — czyste funkcje: `etykietaStanu(etykiety)` (dokładnie jedna z grupy `stan`, inaczej `proces-blad`), `bramaWazna(historia, etykieta, adapter)` (z T5; aktor = właściciel z adaptera i brak `botActor`; aktor aplikacji z adaptera = zmiana orkiestratora), `licznikRund(pliki, nazwa)` (liczba `recenzja-planu-<nazwa>-r<N>.md`), `decyzjaPoRundzie(status, N, limit, uwagiPoprzednie)` (E6: gotowy / poprawki / eskalacja z oscylacją i brakiem postępu), `nastepnyEtap(stan, pliki)`. Adapter dostaje identyfikator aktora aplikacji z T13. §3 i §5 `rdzen/procedury/proces-planowania.md` wskazują, które bezpieczniki egzekwuje ten skrypt.
- Pliki: `rdzen/skrypty/stan.mjs` + `.d.mts` (nowe), `rdzen/testy/stan.test.ts` (nowy), `docs/adapter-rdzenia.json`, `rdzen/procedury/proces-planowania.md` (+ kopia przez `rozloz.mjs`).
- Kryterium ukończenia: testy mają co najmniej jeden przypadek dla każdego wiersza tabeli bezpieczników §5 i dla każdej etykiety z §3 i przechodzą; `autor-bramy.mjs` uruchomiony przez Pascala po T13 na zadaniu testowym zwraca `wlasciciel` dla etykiety ustawionej ręcznie i `inny` dla etykiety ustawionej tokenem aplikacji (dowód w PR) — to zamyka weryfikację najbardziej ryzykownego założenia.
- Weryfikacja: `pnpm verify:fast`; dowód z dwóch uruchomień CLI.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:claude`
- Zależy od: T5, T9, T13, T14, T15
- Sekwencyjne: tak (adapter, procedura planowania)

### T17 – Workflow planowania: szkielet, bramy i etapy deterministyczne
- Opis: `.github/workflows/planowanie.yml` (nowy) z wyzwalaczami `schedule` i `workflow_dispatch` (wejście: identyfikator zadania; D3) i `concurrency` na zadanie. Job czyta zadania z etykietami grupy `stan` tokenem `LINEAR_ORKIESTRATOR_TOKEN`, woła `stan.mjs` i wykonuje etapy bez modelu: E1 (kontrola 9 sekcji briefu, gałąź `plan/<nazwa>`, draft PR, zapis briefu), przekazanie do recenzji briefu (etykieta `brief-recenzja`, oczekiwanie na plik `recenzja-briefu-<nazwa>.md` od Grok Bota), K1 z sekcji „Pytania do decyzji” pliku recenzji, E4 (dosłowne przepisanie odpowiedzi właściciela i treści potwierdzonych propozycji K1 do briefu), E7 (PR gotowy do przeglądu, K2). Przy bramie ustawionej nie przez właściciela: cofnięcie etykiety i komentarz (§5). Drugi błąd narzędzia → `proces-blad`. Tryb `DRY_RUN` tylko komentuje.
- Pliki: `.github/workflows/planowanie.yml` (nowy), `rdzen/skrypty/planowanie.mjs` + `.d.mts` (nowe, logika kroków), `rdzen/skrypty/linear.mjs` (nowy, klient GraphQL na `fetch`), `rdzen/testy/planowanie.test.ts` (nowy, z atrapą klienta).
- Kryterium ukończenia: testy pokrywają E1 (komplet/braki), K1, E4 (dosłowne przepisanie), cofnięcie bramy obcego aktora i `proces-blad`; przebieg w `DRY_RUN` na zadaniu testowym publikuje komentarze opisujące zamierzone kroki; przebieg na żywo przeprowadza testowe zadanie od `brief` do `brief-decyzje` z etykietami ustawionymi przez aplikację (widoczne w historii Linear).
- Weryfikacja: `pnpm verify:fast`; linki do przebiegów i historii zadania testowego.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor` (nowy workflow)
- Zależy od: T13, T16
- Sekwencyjne: tak (T18, T19 rozbudowują ten sam workflow)

### T18 – Pętla E5–E6 w workflow planowania
- Opis: `planowanie.yml` uruchamia planistę jako sesję bezgłową Claude Code w trybie tylko do odczytu (skill `napisz-plan` w trybie automatycznym, wejście z §4 E5 procedury) na subskrypcji (`CLAUDE_CODE_OAUTH_TOKEN`, ta sama grupa `concurrency` `claude-subskrypcja` co `claude-code.yml`), zapisuje wynik jako `plan-<nazwa>.md` z podniesioną wersją, czeka na plik `recenzja-planu-<nazwa>-r<N>.md` od Grok Bota, a potem `decyzjaPoRundzie` wybiera E5 (poprawki), E7 albo K3 + `plan-eskalacja`. Komentarz z licznikiem „Runda N/3”. Limit czasu roli z adaptera, jedno ponowienie, potem `proces-blad`.
- Pliki: `.github/workflows/planowanie.yml`, `rdzen/skrypty/planowanie.mjs`, `rdzen/testy/planowanie.test.ts`.
- Kryterium ukończenia: testy pokrywają przejścia: gotowy → E7, poprawki → E5 z N+1, limit/oscylacja/brak postępu → K3 i `plan-eskalacja`; przebieg na zadaniu testowym zapisuje plan w PR i komentarz „Runda 1/3”.
- Weryfikacja: `pnpm verify:fast`; link do przebiegu i PR testowego.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T17
- Sekwencyjne: tak (ten sam workflow)

### T19 – E8: zadania w Linear z zaakceptowanego planu
- Opis: `rdzen/skrypty/zadania-z-planu.mjs` parsuje sekcję „Zadania” planu (nagłówki `### T<n> – <tytuł>`, pola Opis, Kryterium ukończenia, Ścieżka, Zależy od, Sekwencyjne). `planowanie.yml` po `plan-zaakceptowany` ustawionym przez właściciela sprawdza scalenie PR planu do `main` (inaczej komentarz z prośbą o scalenie), tworzy zadania z etykietami `sciezka:<etap>` (+ `sekwencyjne`), relacjami „blokuje” i rodzicem = zadanie briefu, pomija istniejące (po identyfikatorze T i rodzicu) i ustawia `zadania-utworzone`.
- Pliki: `rdzen/skrypty/zadania-z-planu.mjs` + `.d.mts` (nowe), `rdzen/testy/zadania-z-planu.test.ts` (nowy; danymi testowymi jest ten plan), `.github/workflows/planowanie.yml`.
- Kryterium ukończenia: test na tym planie zwraca 33 zadania z poprawnymi zależnościami i bez cykli; ponowne uruchomienie na zadaniu testowym nie tworzy duplikatów (dowód z dwóch przebiegów).
- Weryfikacja: `pnpm verify:fast`; linki do przebiegów.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T18
- Sekwencyjne: tak (ten sam workflow)

### T20 – Kontrakt Grok Bota: recenzje briefu i planu, czat i raporty
- Opis: §8 `rdzen/procedury/proces-planowania.md` opisuje podział od F1: workflow = stan, etykiety, komentarze K1–K3, licznik rund; Grok Bot = recenzja briefu (E2) i planu (E6) w świeżej sesji tylko do odczytu, zapis raportu jako pliku na gałęzi planowania, wyzwolenie `workflow_dispatch` po zapisie, raporty w czacie; Grok Bot nie zmienia etykiet stanu (założenie 4). Orkiestrator aktualizuje swoją instrukcję poza repozytorium tak, żeby tylko odsyłała do tego pliku (`docs/AGENCI.md` › „Gdzie co żyje”).
- Pliki: `rdzen/procedury/proces-planowania.md` (+ kopia), instrukcja Grok Bota (poza repo).
- Kryterium ukończenia: §8 ma tabelę „krok → wykonawca (workflow / Grok Bot / człowiek)” dla E1–E8; testowe zadanie z T17–T18 przechodzi recenzję planu wykonaną przez Grok Bota i workflow sam podejmuje decyzję po rundzie.
- Weryfikacja: przegląd Pascala; historia zadania testowego.
- Ścieżka: dokumentacja → przeglad-wlasciciela
- Wykonawca: `agent:claude` (plik), orkiestrator (instrukcja)
- Zależy od: T17
- Sekwencyjne: tak (procedura planowania)

### T21 – Fallback: job Cursor CLI w `claude-code.yml`
- Opis: E3.5. Prompt wykonawcy przeniesiony do `env` na poziomie workflowu i używany przez oba joby. Job `claude` wystawia wyjście `limit` (z `scripts/claude-limit-signal.mjs`, który już rozpoznaje limit przez `scripts/claude-limit.mjs`). Nowy job `cursor`: `needs: claude`, uruchamia się, gdy `limit == 'true'`, zadanie nie ma `trudność:wysoka` i zmienna repozytorium `CURSOR_FALLBACK` ≠ `off`; własna grupa `concurrency`; instaluje Cursor CLI, uruchamia `agent -p` z modelem `wykonawca_fallback` z adaptera i tym samym promptem na tej samej gałęzi `kra-…`, otwiera PR według `.github/pull_request_template.md` z sekcją „## Agent” (Cursor CLI, model). Zadanie z `trudność:wysoka` zostaje z `limit-claude` i komentarzem „czeka na reset limitu”. Wejście `workflow_dispatch` `wymus_fallback` do testu bez wyczerpania limitu. `docs/AGENCI.md` › „Wybór Claude albo Cursor”: wiersze o limicie zgodnie z E3.5 i zapis wyjątku właściciela na model Claude w Cursor CLI (E3.5).
- Pliki: `.github/workflows/claude-code.yml`, `scripts/claude-limit-signal.mjs`, `tests/claude-limit-signal.test.ts` (nowy), `docs/AGENCI.md`.
- Kryterium ukończenia: test wyjścia `limit` przechodzi; przebieg z `wymus_fallback` na zadaniu testowym otwiera PR Cursora, na którym przechodzą te same kontrole co przy Claude Code („Aplikacja”, „Baza danych”, „Opis PR”, „Etykiety”, „Rdzeń” przy zmianie rdzenia) i PR dostaje `agent:cursor` — kryterium sukcesu „zadania Cursora przechodzą te same kontrole CI”.
- Weryfikacja: `pnpm verify:fast`; link do przebiegu i PR testowego.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T13, T15
- Sekwencyjne: tak (`claude-code.yml` zmienia też T24; `docs/AGENCI.md` — T22)

### T22 – Recenzja kodu w CI: Cursor CLI w `--mode=ask`
- Opis: E3.6. Nowy workflow `.github/workflows/recenzja-kodu.yml` na `pull_request` (bez draftów i gałęzi `bot/`, `dependabot/`). Model z `recenzent_kodu_ci` według rodziny autora z etykiety `model:*` (`scripts/agent-labels.mjs`); `agent -p --mode=ask` z poleceniem: przeczytaj `.claude/agents/reviewer.md` i oceń `git diff origin/main...HEAD`. Wynik jako jeden komentarz PR aktualizowany przy kolejnym pushu. W F1 kontrola informacyjna (D4): job pada tylko przy błędzie technicznym. `docs/AGENCI.md` › „Poza składem”: recenzja CI to krok workflowu, nie nowy agent.
- Pliki: `.github/workflows/recenzja-kodu.yml` (nowy), `rdzen/skrypty/model-recenzenta.mjs` + `.d.mts` (nowe), `rdzen/testy/model-recenzenta.test.ts` (nowy), `docs/AGENCI.md`.
- Kryterium ukończenia: test wyboru modelu (claude → `grok-4.7`; grok/composer → model z D8; brak etykiety → błąd) przechodzi; na testowym PR pojawia się komentarz recenzji z nazwą modelu, a drugi push go aktualizuje zamiast dodać nowy.
- Weryfikacja: `pnpm verify:fast`; link do PR testowego.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T13, T15
- Sekwencyjne: tak (`docs/AGENCI.md` — T21)

### T23 – Zrzuty Playwright z podglądu PR na Vercelu
- Opis: E3.8. `playwright.config.ts`: przy zmiennej `UI_BASE_URL` bez `webServer` i z nagłówkami `x-vercel-protection-bypass` (sekret z T13) oraz `x-vercel-set-bypass-cookie`; bez zmiennej działa jak dziś (lokalnie, `pnpm ui:shots`). `.github/workflows/ui-screenshots.yml`: job na `deployment_status` (stan `success`, środowisko podglądu) z `target_url` jako `UI_BASE_URL`, trasy z `scripts/changed-screens.mjs`, artefakt `ui-shots` i komentarz w PR z listą zrzutów. Pierwszy krok zadania: potwierdzić na jednym PR, że Vercel wysyła `deployment_status`; jeśli nie — zostaje job lokalny, a zadanie wraca z opisem do Pascala.
- Pliki: `playwright.config.ts`, `.github/workflows/ui-screenshots.yml`, `e2e/screenshots.mjs` (tylko jeśli trzeba podać bazowy adres).
- Kryterium ukończenia: na PR zmieniającym `src/` przebieg z `deployment_status` tworzy artefakt z co najmniej dwoma PNG (`/ui-preview` jasny i ciemny) z adresu podglądu (host widoczny w logu) i komentarz w PR; `pnpm ui:shots` lokalnie działa bez zmian.
- Weryfikacja: link do przebiegu; zrzuty ocenione przez Pascala.
- Ścieżka: implementacja → testy → recenzja-kodu → recenzja-designu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T13
- Sekwencyjne: nie

### T24 – Wyzwalanie realizacji z Linear z limitem równoległości
- Opis: Brief: „orkiestrator pobiera zadania z Linear i zleca je do Claude Code przez GitHub Actions”, „maksymalnie 2–3 zadania równolegle”; E3.2: role uruchamia workflow. Nowy workflow `.github/workflows/realizacja.yml` (`schedule` + `workflow_dispatch`): dla zadań-dzieci briefu z `zadania-utworzone` wybiera gotowe (blokujące zadania Done), najwyżej `limit_rownoleglych_zadan` w toku, w kolejności planu; dla każdego zakłada issue GitHub w formacie z `docs/AGENCI.md` (`<nr> <slug>`) z `trudność:wysoka` (gdy w Linear) i `agent:claude` tokenem `ORKIESTRATOR_GH_TOKEN`, co uruchamia istniejący `claude-code.yml`. Komentarz w zadaniu Linear z linkiem do issue.
- Pliki: `.github/workflows/realizacja.yml` (nowy), `rdzen/skrypty/realizacja.mjs` + `.d.mts` (nowe), `rdzen/testy/realizacja.test.ts` (nowy), `rdzen/procedury/proces-realizacji.md` (+ kopia), `docs/adapter-rdzenia.json` (jeśli potrzebne nowe pola).
- Kryterium ukończenia: testy: przy 3 gotowych zadaniach i limicie 2 wybiera 2; zadanie z niescaloną zależnością pominięte; drugie uruchomienie nie zakłada duplikatu issue; przebieg na zadaniach testowych uruchamia `claude-code.yml` (link).
- Weryfikacja: `pnpm verify:fast`; linki do przebiegów.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T13, T16, T21
- Sekwencyjne: tak (adapter, `proces-realizacji.md`)

### T25 – ZIP-y skilli fazy czatu przy tagu rdzenia
- Opis: E3.9. Nowy workflow `.github/workflows/rdzen-skille-zip.yml` na `push` tagów `rdzen-v*`: dla każdej nazwy z `skille_fazy_czatu` pakuje `rdzen/skille/<nazwa>/` do `<nazwa>.zip` (folder skilla w korzeniu archiwum) jako artefakt; krok sprawdza `unzip -l` i zgodność `SKILL.md` ze źródłem. `rdzen/README.md`: instrukcja ręcznego wgrania na claude.ai i informacja, że tylko te skille są na koncie.
- Pliki: `.github/workflows/rdzen-skille-zip.yml` (nowy), `rdzen/README.md`.
- Kryterium ukończenia: tag `rdzen-v0.1.0` (zakłada Pascal po scaleniu) daje artefakt z `przygotuj-brief.zip` zawierającym `przygotuj-brief/SKILL.md` identyczny ze źródłem.
- Weryfikacja: link do przebiegu.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T9, T10
- Sekwencyjne: nie

### T26 – Metryki kryteriów sukcesu w raportach orkiestratora
- Opis: E3.7 i brief („trzy liczby z raportów orkiestratora”). `rdzen/skrypty/metryki.mjs` (bez sieci, jak `scripts/agent-metrics.mjs`) liczy z danych `gh pr list --json` i z komentarzy workflowu planowania: rundy recenzji planu na brief, liczbę eskalacji, odsetek z pierwszych 10 PR (założenie 11) scalonych bez commitów i bez recenzji `CHANGES_REQUESTED` od loginu właściciela, z podziałem na `agent:claude`/`agent:cursor`, oraz czas Pascala na funkcję (założenie 10, próg z T8). `.github/workflows/agent-metrics.yml` dostaje krok z tym raportem w podsumowaniu przebiegu.
- Pliki: `rdzen/skrypty/metryki.mjs` + `.d.mts` (nowe), `rdzen/testy/metryki.test.ts` (nowy), `.github/workflows/agent-metrics.yml`.
- Kryterium ukończenia: testy na danych przykładowych liczą każdą metrykę (w tym PR z commitem właściciela = „z poprawką”); poniedziałkowy przebieg (albo ręczny) pokazuje sekcję z czterema liczbami i porównaniem z progami.
- Weryfikacja: `pnpm verify:fast`; link do przebiegu.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T17, T21
- Sekwencyjne: nie

### T27 – Pilot F1: druga funkcja Avero przez automat
- Opis: Druga funkcja web Avero (P3) przechodzi planowanie przez `planowanie.yml` (recenzje: Grok Bot) i realizację przez `realizacja.yml` + `claude-code.yml` z recenzją CI i zrzutami z podglądu. Orkiestrator zbiera metryki z T26 i odstępstwa w `docs/plany/pilot-f1-raport.md`.
- Pliki: artefakty planowania pilota w `docs/plany/` (przez workflow), `docs/plany/pilot-f1-raport.md` (nowy).
- Kryterium ukończenia: zadanie pilota dochodzi do `zadania-utworzone` bez `plan-eskalacja`, wszystkie etykiety stanu po `brief` ustawione przez aplikację, bramy przez Pascala (historia Linear); raport zawiera wartości czterech metryk z T26 i porównanie z progami E3.7 (70% z 10 PR, próg czasu z T8).
- Weryfikacja: historia zadania; raport.
- Ścieżka: pilotaz → przeglad-wlasciciela
- Wykonawca: orkiestrator (workflow + Grok Bot); bramy: Pascal
- Zależy od: T12, T19, T20, T22, T23, T24, T26
- Sekwencyjne: nie

### T28 – Brama F1 → F2: nazwa drugiego projektu
- Opis: E3.7: drugi projekt wskazany z nazwy przed F2. Pascal decyduje na podstawie raportu T27, podaje nazwę i repozytorium drugiego projektu oraz jego typ (web/mobile/inne — etapy UI są opcjonalne).
- Pliki: —
- Kryterium ukończenia: komentarz Pascala w zadaniu T28 z nazwą drugiego projektu, repozytorium i decyzją „start F2” (albo stop z powodem).
- Weryfikacja: komentarz.
- Ścieżka: przeglad-wlasciciela
- Wykonawca: Pascal
- Zależy od: T27
- Sekwencyjne: nie

### Faza F2 — osobne repozytorium rdzenia i drugi projekt

### T29 – Repozytorium rdzenia i dostęp (krok ręczny)
- Opis: Pascal zakłada prywatne repozytorium rdzenia (D5) i token tylko do odczytu jego zawartości → sekret `RDZEN_REPO_TOKEN` w Avero i w drugim projekcie; ochrona gałęzi głównej repozytorium rdzenia (PR + Code Owners `@Yamal7`).
- Pliki: —
- Kryterium ukończenia: komentarz z nazwą repozytorium, potwierdzeniem sekretu w obu projektach i zrzutem reguły ochrony.
- Weryfikacja: komentarz.
- Ścieżka: konfiguracja-reczna → przeglad-wlasciciela
- Wykonawca: Pascal
- Zależy od: T28
- Sekwencyjne: nie

### T30 – Rdzeń jako szablon Copier
- Opis: E3.4. W repozytorium rdzenia: zawartość `rdzen/` z Avero jako szablon Copier — `copier.yml` z pytaniami = klucze adaptera, które wpływają na generowane pliki; szablon generuje `.claude/skills/<skille rdzenia>/`, `docs/procedury/proces-planowania.md`, `proces-realizacji.md`, katalog etapów, skrypty i testy rdzenia; CI repozytorium rdzenia uruchamia `sprawdz.mjs` i testy; workflow ZIP z T25 przeniesiony tutaj (tagi `v*`). Tag `v1.0.0` = stan z Avero po F1. Generowane pliki nie zawierają treści projektowych (kontrola neutralności w CI rdzenia).
- Pliki (repozytorium rdzenia): `copier.yml`, `template/…`, `.github/workflows/ci.yml`, `.github/workflows/skille-zip.yml`, `README.md` (wszystkie nowe).
- Kryterium ukończenia: `copier copy --vcs-ref v1.0.0` do pustego katalogu z odpowiedziami Avero daje pliki identyczne z kopiami rdzenia w Avero (`diff -r` pusty poza komentarzem „plik generowany”); CI rdzenia zielone; tag `v1.0.0` istnieje.
- Weryfikacja: wynik `diff -r` w PR; przebieg CI.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor` (workflowy w nowym repozytorium)
- Zależy od: T29
- Sekwencyjne: nie

### T31 – Avero na Copierze
- Opis: W Avero `copier copy --vcs-ref v1.0.0` z odpowiedziami z adaptera tworzy `.copier-answers.yml` (wersja rdzenia w projekcie, E3.4); usunięcie źródeł z `rdzen/skille/`, `rdzen/procedury/`, `rdzen/skrypty/rozloz.mjs` i kontroli kopii (zastępuje je Copier); adapter i kontrola „Rdzeń” zostają w wersji z szablonu; `wersja_rdzenia` w adapterze zastąpiona odwołaniem do `.copier-answers.yml`.
- Pliki: `.copier-answers.yml` (nowy), pliki z szablonu, usunięte źródła w `rdzen/`, `docs/adapter-rdzenia.json`, `rdzen/README.md`.
- Kryterium ukończenia: `copier update --pretend` nie zgłasza zmian; `pnpm verify:fast` i kontrola „Rdzeń” zielone; skille rdzenia w `.claude/skills/` bez różnic treści względem stanu sprzed zadania.
- Weryfikacja: wynik `copier update --pretend` w PR; CI.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T30
- Sekwencyjne: tak (zmienia `rdzen/` i adapter)

### T32 – Zaplanowana aktualizacja rdzenia przez PR
- Opis: E3.4. Nowy workflow `.github/workflows/rdzen-aktualizacja.yml` (cotygodniowy `schedule` + `workflow_dispatch`): `pipx install copier==<przypięta wersja>`, `copier update --defaults` do najnowszego tagu repozytorium rdzenia (dostęp `RDZEN_REPO_TOKEN`), gałąź `bot/rdzen-aktualizacja` i PR przez `gh pr create` (wzorzec `linear-plan-sync.yml`), bez auto-merge (ścieżki pod Code Owners). Konflikty Copiera zostają w PR jako znaczniki do decyzji Pascala.
- Pliki: `.github/workflows/rdzen-aktualizacja.yml` (nowy), `rdzen/README.md`.
- Kryterium ukończenia: po tagu `v1.0.1` z drobną zmianą w rdzeniu przebieg ręczny tworzy PR w Avero z tą zmianą i nowym `_commit` w `.copier-answers.yml`; drugi przebieg bez nowego tagu nie tworzy PR.
- Weryfikacja: linki do przebiegów i PR.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T31
- Sekwencyjne: nie

### T33 – Drugi projekt na rdzeniu po zmianie wyłącznie adaptera
- Opis: Kryterium sukcesu briefu. W repozytorium projektu z T28: `copier copy` rdzenia i własny `docs/adapter-rdzenia.json` (oraz `AGENTS.md` projektu jako adapter instrukcji), workflow aktualizacji z T32; jeden brief tego projektu przechodzi E1–E4 przez `planowanie.yml`.
- Pliki (drugi projekt): `.copier-answers.yml`, pliki z szablonu, `docs/adapter-rdzenia.json` (nowe).
- Kryterium ukończenia: w PR podłączenia jedyne pliki spoza szablonu to adapter i `.copier-answers.yml` (i `AGENTS.md`, jeśli projekt go nie miał); `copier update --pretend` nie zgłasza zmian; testowy brief dochodzi do `plan-w-toku` bez zmian w plikach rdzenia.
- Weryfikacja: lista plików PR; historia zadania testowego.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T28, T31, T32
- Sekwencyjne: nie

## Pokrycie briefu i decyzji E3

| Wymaganie / decyzja | Zadania |
| --- | --- |
| Przebieg czat → brief → plan w pętli → akceptacja → realizacja w pętlach; niezależne zadania równolegle | T3, T6, T7, T17–T19, T24 |
| Planowanie uruchamiane komendą na końcu czatu, automatyczna recenzja planu | T6 (ręcznie), T17, T18, T20 |
| Recenzja wyłapuje przytakiwanie; każde pytanie z propozycją | istniejące skille `recenzja-briefu`, `recenzja-planu` i reguła 9 procedury (przeniesione w T9); K1–K3 z propozycjami w T17, T18 |
| Orkiestracja: Grok Bot → GitHub Actions (E3.2) | T17–T20, T24 |
| Etapy z puli (katalog etapów) | T2; ścieżki w E8: T19 |
| Podział rdzeń / adapter; rdzeń bez treści projektowych | T1, T2, T9, T10 |
| E3.1 fazy F0/F1/F2, `rdzen/` w Avero, kontrola CI | T6–T8, T9, T10, T28 |
| E3.2 licznik rund, autor bramy, jedna etykieta stanu w kodzie | T5, T14, T16, T17, T18 |
| E3.3 aplikacja OAuth `actor=app`, `CODEOWNERS`, ochrona `main` | T11, T12, T13, T16 |
| E3.4 Copier, `.copier-answers.yml`, PR z `copier update` | T29–T32 |
| E3.5 fallback Cursor CLI w tym samym workflow, model Claude, `trudność:wysoka` czeka | T21 |
| E3.6 recenzje briefu/planu przez Grok Bota, recenzja kodu w CI poza Claude, mapowanie sprawdzane skryptem | T15, T20, T22 |
| E3.7 kryteria sukcesu z progami | T6, T8, T26, T27, T28 |
| E3.8 pilot web, zrzuty Playwright z podglądu, model-recenzent designu po pilotażu | T6, T23; etap `recenzja-designu` w T2 |
| E3.9 skille fazy czatu na claude.ai, ZIP przy tagu, `syncClaudeAiSkills: false` | T4, T25 |
| Wersjonowanie tagami | T25 (`rdzen-v*`), T30 (`v*`) |
| Ścieżkę przypisuje planista, recenzent sprawdza, Pascal akceptuje, orkiestrator wykonuje | T2, T19, T24 |
| Warunek końca: checklista, zero blokujących, maks. 3 rundy | T16, T18 |
| `proces-realizacji.md` spisany przed zmianą, wyzwalacz `zadania-utworzone` | T3 (przed T21, T24) |
| Te same kontrole CI dla Cursora i Claude Code | T21 |
| Rdzeń działa w drugim projekcie po zmianie wyłącznie adaptera | T33 |
| Maks. 2–3 zadania równolegle | T1 (`limit_rownoleglych_zadan`), T24 |

## Decyzje do akceptacji

- **D1 – Gdzie leżą źródła rdzenia do F2.** (A) Źródła w `rdzen/`, kopie w `.claude/skills/` i `docs/procedury/` generowane przez `rozloz.mjs` z kontrolą `--check` w CI. (B) Pliki zostają tam, gdzie są, a `rdzen/` ma tylko manifest ścieżek rdzenia i nowe pliki (etapy, skrypty). (A) dosłownie realizuje E3.1 i daje w F2 gotowy układ szablonu, kosztem jednokierunkowej kopii w jednym repo (nie jest to dystrybucja między projektami, którą w F2 przejmuje Copier). (B) nie ma kopii, ale rdzeń jest rozproszony i trudniej pilnować neutralności. **Propozycja: A** (dlaczego: zgodne z E3.1, kontrola neutralności obejmuje jeden katalog).
- **D2 – Format i miejsce adaptera.** (A) `docs/adapter-rdzenia.json` z odnośnikiem w `AGENTS.md`. (B) Sekcja parametrów w `AGENTS.md`. **Propozycja: A** (dlaczego: skrypty czytają JSON bez parsowania markdownu, a `docs/` nie uruchamia wdrożenia Vercel).
- **D3 – Wyzwalacz workflowu planowania.** (A) `schedule` co 15 min + `workflow_dispatch` wywoływany przez Grok Bota po zapisie recenzji. (B) Webhook Linear przez własny przekaźnik (np. funkcja na Vercelu) do `repository_dispatch`. (C) Tylko ręczne uruchomienie. **Propozycja: A** (dlaczego: bez nowej infrastruktury; workflow i tak czyta stan z Linear, więc opóźnienie lub podwójne wywołanie nic nie psuje).
- **D4 – Status recenzji kodu w CI w F1.** (A) Informacyjna: komentarz w PR, bez blokowania scalenia. (B) Wymagana kontrola, która pada przy uwagach blokujących. **Propozycja: A** w F1, decyzja o B po pilocie F1 (dlaczego: najpierw trzeba zmierzyć szum uwag nowego recenzenta na realnych PR).
- **D5 – Repozytorium rdzenia w F2.** Nazwa `Yamal7/rdzen-workflow`, prywatne, dostęp przez `RDZEN_REPO_TOKEN`. **Propozycja: tak** (dlaczego: spójne z kontem właściciela; prywatność nie blokuje Copiera przy tokenie).
- **D6 – Koszt fallbacku Cursor CLI z modelem Claude.** Model Claude w Cursorze idzie z ceny API (`docs/AGENCI.md`). **Propozycja:** limit wydatków w panelu Cursora ustawiony przez Pascala w T13 i zmienna `CURSOR_FALLBACK=off` jako wyłącznik (dlaczego: E3.5 wybrało model Claude, a limit chroni przed niekontrolowanym kosztem).
- **D7 – Grok Bot w Linear od F1.** Grok Bot działa na koncie Pascala, więc jego zmiany wyglądają jak zmiany właściciela. **Propozycja:** od F1 Grok Bot nie zmienia etykiet stanu i nie pisze K1–K3; robi to tylko workflow na tokenie aplikacji (dlaczego: inaczej sprawdzanie autora bramy z E3.2/E3.3 znów jest puste).
- **D8 – Recenzent CI dla PR wykonanych w Cursorze na Groku.** E3.6 wymaga modelu spoza Claude, a reguła „recenzent ≠ rodzina autora” wyklucza wtedy też Groka. **Propozycja:** dla autora z rodziny Grok/Composer recenzent CI to model spoza rodzin Claude i Grok dostępny w Cursor CLI (identyfikator wybrany i wpisany w adapter w T15) (dlaczego: zachowuje obie reguły bez nowego dostawcy).

## Poza zakresem

- Treść funkcji pilotażowych Avero: ich zadania powstają w ich własnym procesie planowania (T6, T27), nie w tym planie.
- Model-recenzent designu jako rola — dopiero po pilotażu (E3.8); ten plan zostawia etap `recenzja-designu` na zrzutach i ocenie Pascala.
- Zmiana pętli w sesji (`wykonawca` → `reviewer` → `odbior`), modeli w `.claude/agents/` i reguł Precision UI.
- Nowi stali agenci (odrzucone „dużo agentów od startu”); recenzja CI to krok workflowu.
- Reguły w `.cursor/rules/`, symlinki i submoduły, ocena liczbowa jako warunek końca, recenzent z prawem edycji (odrzucone opcje briefu).
- Własny mechanizm synchronizacji między repozytoriami (zastąpiony Copierem w E3.4).
- Zmiana `scripts/linear-plan-sync.mjs` i tabeli `docs/PLAN.md`.

## Otwarte pytania

- **P1 – Która funkcja Avero jest pilotem F0?** · Propozycja / przyjęte założenie: Pascal wybiera z backlogu KRA najmniejszą niezrealizowaną funkcję web z UI (żeby sprawdzić zrzuty), bez migracji RLS i uprawnień, na 2–3 zadania; orkiestrator przed T6 podaje w komentarzu dwóch kandydatów do potwierdzenia (dlaczego: mała funkcja daje pełne przejście procesu w krótkim czasie, a UI sprawdza etap `recenzja-designu`).
- **P2 – Jak liczyć czas Pascala na funkcję?** · Propozycja: metoda z założenia 10 (sesje ze zdarzeń właściciela, przerwa > 15 min zamyka sesję, +5 min na sesję); retro T8 może ją skorygować z zapisanym powodem (dlaczego: liczy się deterministycznie z danych Linear i GitHub, bez ręcznego raportowania).
- **P3 – Która funkcja jest pilotem F1?** · Propozycja: następna funkcja web z tymi samymi kryteriami co P1, wskazana na bramie T8 (dlaczego: porównywalność metryk F0 i F1).
- **P4 – Częstotliwość `schedule` dla `planowanie.yml` i `realizacja.yml`.** · Propozycja: co 15 min w godzinach 6–22 czasu polskiego, poza nimi co godzinę (dlaczego: kompromis między czasem reakcji a minutami Actions; Grok Bot i tak przyspiesza przez `workflow_dispatch`).
