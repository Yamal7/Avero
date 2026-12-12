# Plan: Rdzeń workflow AI (pętle wielokrotnego użytku)

Brief: [`docs/plany/brief-rdzen-workflow.md`](brief-rdzen-workflow.md) (wersja 2, z decyzjami E3) · Zadanie Linear: `KRA-78` · Wersja: 3 (po rundach 1 i 2 recenzji: [`recenzja-planu-rdzen-workflow.md`](recenzja-planu-rdzen-workflow.md)) · Data: 2026-12-12

Ścieżki i nazwy niżej odnoszą się do plików istniejących na `main` (stan z 2026-12-12), chyba że zadanie oznacza plik jako **(nowy)**.

## Cel

Zbudować workflow pracy z agentami AI (planowanie i realizacja w pętlach z bezpiecznikami), który najpierw sprawdzamy ręcznie na jednej funkcji Avero (F0), potem automatyzujemy w GitHub Actions z bezpiecznikami w kodzie (F1), a na końcu wydzielamy do osobnego repozytorium dystrybuowanego Copierem i uruchamiamy w drugim projekcie po zmianie wyłącznie adaptera (F2).

## Założenia

1. **Fazy z bramami.** F1 startuje dopiero po bramie T9 (decyzja Pascala po retro F0), F2 dopiero po bramie T33 (drugi projekt wskazany z nazwy, E3.7). Jeśli retro F0 pokaże, że etap procesu wymaga przebudowy, odpowiednie zadanie F1 zmieniamy briefem zmiany (procedura planowania, §7), a nie po cichu.
2. **Pilot F0 to inna funkcja niż KRA-78.** KRA-78 opisuje sam workflow. Pilot to funkcja aplikacji web Avero (E3.8), wybrana przez Pascala (P1).
3. **Orkiestrator w F0 = Grok Bot na koncie Linear Pascala.** Autor zmiany etykiety nie jest wtedy rozróżnialny (komentarz K1 na KRA-78 ma autora „Pascal”). W F0 każdą bramę Pascal potwierdza dodatkowo w czacie z orkiestratorem (fallback z zasady 5 procedury planowania).
4. **Podział ról od F1 (E3.2, E3.3, D7, D10).** Etykiety stanu, komentarze K1/K2/K3, zapis plików na gałęzi planowania i PR robi wyłącznie workflow: w Linear tokenem aplikacji z `actor=app` (T5), w GitHub tokenem aplikacji GitHub „orkiestrator” (T11, D11). Grok Bot nie zmienia etykiet stanu, nie pisze K1–K3 i nie commituje. Grok Bot: czat, raporty, przyjęcie „komendy na końcu czatu” (T20) i role recenzentów briefu i planu (E3.6) — recenzent jest tylko do odczytu i oddaje raport jako wejście `workflow_dispatch`, a plik zapisuje workflow (T21).
5. **Kto zmienia workflowy.** Aplikacja GitHub Claude nie zmienia `.github/workflows` (`docs/AGENCI.md` › „Hooki w przebiegu Actions”). Zadania zmieniające pliki w `.github/workflows/` (w tym T12, który przepina workflowy na skrypty w `rdzen/skrypty/` i parametry z adaptera) mają wykonawcę `agent:cursor`; pozostałe zadania kodowe `agent:claude`. Wartości pola „Wykonawca” w tym planie pochodzą wyłącznie ze słownika wykonawców (sekcja „Katalog etapów”). Od T26 zadania `agent:cursor` wykonuje job Cursor CLI w Actions (D12); wcześniej — agent Cursor uruchamiany przez orkiestratora według `docs/AGENCI.md`.
6. **Bez nowych zależności npm.** Skrypty rdzenia używają modułów wbudowanych Node 22, `gh` CLI i `fetch` (wzorzec `scripts/linear-plan-sync.mjs`). Nowe narzędzia poza npm, zatwierdzone w E3 lub do akceptacji: Cursor CLI (E3.5, E3.6), Copier przez `pipx` (E3.4), akcja `actions/create-github-app-token` przypięta do SHA jak pozostałe akcje (D11), `actionlint` jako binarka w przypiętej wersji z kontrolą sumy SHA-256 (D13). Playwright już jest w `devDependencies`.
7. **Testy skryptów rdzenia** leżą w `rdzen/testy/*.test.ts` i importują `.mjs` z typami `.d.mts` (wzorzec `scripts/*.d.mts` + `tests/*.test.ts`). Vitest nie ma własnego `include`, więc domyślny wzorzec je obejmie; `tsconfig.json` obejmuje `**/*.ts`. Dane testowe w `rdzen/testy/` są syntetyczne i neutralne (bez nazw i identyfikatorów projektu), bo obejmuje je kontrola neutralności.
8. **Istniejący recenzent w sesji zostaje** (Claude Code: `reviewer` na Opusie; Cursor: `.cursor/agents/reviewer.md` na `grok-4.7`). Recenzja kodu w CI (E3.6) jest dodatkową kontrolą.
9. **Ręczne zadania Cursora poza fallbackiem.** Wiersze „Pilna poprawka produkcji” i „Zmiana UI z przeglądarką” w `docs/AGENCI.md` › „Wybór Claude albo Cursor” zostają; T26 zmienia wiersze o limicie (E3.5) i dopisuje job Cursor CLI (D12).
10. **Czas Pascala na funkcję (E3.7)** — metoda do potwierdzenia po F0 (P2): zdarzenia właściciela w zadaniach funkcji (komentarze, zmiany etykiet bram, recenzje PR, commity) łączone w sesje, gdy odstęp ≤ 15 min; czas sesji = od pierwszego do ostatniego zdarzenia + 5 min; czas funkcji = suma sesji. Czynności „obsługa pilota” (uruchamianie planisty w F0, konfiguracja, kroki ręczne z zadań `konfiguracja-reczna`) liczone osobno i nie wchodzą do czasu funkcji. Próg ustala retro F0 (T9).
11. **„Pierwsze 10 PR” (E3.7)** liczymy od startu realizacji pilota F0, bez gałęzi `bot/` i `dependabot/` (jak `scripts/agent-metrics.mjs`).
12. Zadania z tego planu w E8 trafią do zespołu KRA i do tabeli w `docs/PLAN.md` przez workflow „Linear → plan” (bierze wszystkie zadania zespołu). Przyjmujemy to; nie zmieniamy `scripts/linear-plan-sync.mjs`.
13. **Jeden slot subskrypcji Claude.** Grupa `concurrency` w GitHub Actions trzyma najwyżej jeden przebieg aktywny i jeden oczekujący (nowy oczekujący anuluje poprzedni). Dlatego workflowy wysyłające pracę na Claude (T23 planista, T29 realizacja) najpierw sprawdzają przez API Actions przebiegi w toku i w kolejce w grupie `claude-subskrypcja` i wysyłają pracę tylko przy wolnym slocie; reszta czeka w kolejce Linear na kolejny przebieg albo idzie na Cursor według `docs/AGENCI.md` („Claude ma już przebieg w Actions → `agent:cursor`”, z wyjątkiem `trudność:wysoka`, które czeka — E3.5). „2–3 zadania równolegle” = najwyżej 1 na Claude + reszta na Cursorze, w limicie `limit_rownoleglych_zadan`.

## Ryzyka

| Ryzyko | Skutek | Odpowiedź w planie |
| --- | --- | --- |
| **Najbardziej ryzykowne:** historia zadania w Linear nie pozwala skryptowi odróżnić zmiany etykiety przez Pascala od zmiany przez aplikację orkiestratora z `actor=app` (pola `actor` / `botActor` w `IssueHistory`) | Bramy „tylko właściciel” w F1 są nieegzekwowalne, automatyzacja F1 (E3.2, E3.3) traci podstawę | Weryfikacja w F0: T5 (aplikacja Linear `actor=app`) + T6 (prototyp na zadaniu testowym: ta sama etykieta ustawiona ręcznie przez Pascala → `wlasciciel`, tokenem aplikacji → `inny`). Wynik jest punktem (e) retro T9; negatywny = brak startu F1 |
| Pilot F0 nie dojdzie do `zadania-utworzone` bez `plan-eskalacja` | Kryterium sukcesu 1 niespełnione | T7 z dziennikiem; T9 poprawia procedury przed automatyzacją |
| Cursor CLI z modelem Claude niedostępny kluczem API albo bez mechanizmu limitu kosztu (modele Claude w Cursorze idą z ceny API, `docs/AGENCI.md`) | Fallback E3.5 niewykonalny albo kosztowny | T10 na początku F1 sprawdza `agent --list-models`, jedno wywołanie z modelem Claude, koszt i limit; bez limitu `CURSOR_FALLBACK=off` domyślnie i decyzja Pascala (D6) |
| Kolejka `concurrency` `claude-subskrypcja` anuluje oczekujące przebiegi | Zadania i role po cichu nie startują | Założenie 13; T23 i T29 sprawdzają slot przez API przed wysłaniem; testy przypadku „slot zajęty” |
| PR i pushe tworzone przez workflow tokenem `GITHUB_TOKEN` nie uruchamiają `ci.yml` / `pr-body.yml` / `agent-labels.yml`; PAT Pascala uniemożliwia mu zatwierdzenie jako Code Owner | PR nie do scalenia, kryterium „te same kontrole CI” nieosiągalne | GitHub App „orkiestrator” (T11, D11) dla wszystkich PR, pushy i etykiet z workflowów (T20, T21, T24, T26, T29, T37); `claude-code.yml` przyjmuje etykietę od tej aplikacji (T29) |
| Token aplikacji Linear wygasa | Automat staje bez sygnału | T5 zapisuje typ i ważność tokenu; przy tokenie wygasającym workflow pobiera token z poświadczeń klienta w każdym przebiegu (T19); błąd 401 = osobny komunikat w podsumowaniu przebiegu i komentarz orkiestratora w czacie (nie `proces-blad`, którego bez tokenu nie da się ustawić) |
| Grok Bot nie odpowie na sygnał recenzji | Zadanie wisi w `brief-recenzja` / `plan-w-toku` | T21: `limit_czasu_recenzji` z adaptera, jedno ponowienie sygnału, potem `proces-blad` |
| Sekret obejścia ochrony Vercel dostępny dla kodu z gałęzi PR | Wyciek `VERCEL_AUTOMATION_BYPASS_SECRET` | T28: konfiguracja Playwright, testy e2e i skrypt tras z `main`, z PR tylko lista zmienionych plików; komentarz w osobnym jobie bez sekretu |
| Wymóg Code Owners zatrzymuje na Pascalu PR, które dziś scala Manager Projektu | Więcej pracy Pascala | Zakres do akceptacji (D9, wąski wariant w propozycji) |
| Recenzja CI przy każdym pushu zużywa pulę Cursora wspólną z botami (`docs/AGENCI.md` › „Pula Cursora”) | Spowolnienie botów | T27: `concurrency` na PR z `cancel-in-progress: true`, bez draftów; D8 tylko modele z puli |
| Wymagana kontrola „Rdzeń” z filtrem `paths` nie raportuje statusu na PR spoza ścieżek rdzenia | Każdy inny PR (pilot, `bot/linear-plan-sync`) czeka w nieskończoność na status | T13: `rdzen.yml` na każdym PR, bez `paths` i bez `if` na jobie; test na treści pliku; T15: dowód na PR `docs/PLAN.md` i PR `src/` |
| `claude-code-action` odrzuca zdarzenie od aplikacji (aktor-bot) | Zadania `agent:claude` z `realizacja.yml` padają, a błąd wpada w obsługę limitu | T29: `allowed_bots` z jawnym loginem aplikacji, walidacja zmiennej, osobny przypadek `blad=autoryzacja-aktora` w `claude-limit-signal.mjs`, przebieg kontrolny w etapie 2 |
| Workflowy z `workflow_dispatch` / `schedule` / `issues` da się uruchomić dopiero z `main` | Kryterium niesprawdzalne przed scaleniem albo scalenie niesprawdzonej zmiany produkcyjnego workflowu | D13: etap 1 przed scaleniem z nową ścieżką za zmienną repozytorium wyłączoną domyślnie, etap 2 na żywo po scaleniu, zamknięcie zadania dopiero po linku |
| Workflowy rdzenia zależą od plików projektu (skrypty, subagenci, szablon PR, prefiks gałęzi) | Drugi projekt nie działa po zmianie wyłącznie adaptera | D14, T12 (przeniesienie i neutralizacja w F1, manifest, `sprawdz-odwolania.mjs`), T35 (kontrola w pustym repozytorium), T39 |
| Ręczna kopia ZIP na claude.ai rozjedzie się z repo | Czat pracuje na starej wersji skilla | T4 (`syncClaudeAiSkills: false`), T30 (ZIP przy tagu, instrukcja wgrania) |

## Pre-mortem

1. **Automat zbudowany na procesie, który się zmienił** — odpowiedź: F0 przed F1, retro T9 z tabelą „etap → zmieniony w F0?”, zmiany zadań F1 briefem zmiany.
2. **Bramy dalej przechodzą „jako Pascal”** — odpowiedź: T5–T6 w F0 (aplikacja `actor=app` i prototyp rozróżnienia), T18–T19 (sprawdzanie autora w kodzie), założenie 4 (Grok Bot nie zmienia etykiet stanu od F1), D11 (PR od aplikacji, nie od Pascala).
3. **Pascal i tak poprawia większość PR** (kryterium 70% z 10 PR) — odpowiedź: T31 liczy metrykę od pilota F0, T9 i T32 raportują ją na bramach; recenzja CI (T27) i zrzuty z podglądu (T28) skracają przegląd. Jeśli próg nie zostanie osiągnięty po F1, brama T33 decyduje o F2 — akceptujemy, bo próg ma sens dopiero na realnej próbie.
4. **Rdzeń „przecieka” treścią Avero i nie da się go przenieść** — odpowiedź: test neutralności już w F0 (T2), kontrola CI „Rdzeń” od F1 (T13), rdzeń samowystarczalny i neutralny już w F1 (T12, D14) z kontrolą odwołań, szablon z workflowami i wszystkimi zależnymi plikami (T35), drugi projekt tylko z adapterem i listą kroków podłączenia (T38, T39).
5. **Automat po cichu gubi pracę** (anulowane przebiegi w kolejce, brak recenzji, wygasły token) — odpowiedź: założenie 13, T21 (limit czasu recenzji), T19 (401), testy przypadków brzegowych w T18, T23, T29.

## Katalog etapów (zakładany w T2 jako `rdzen/etapy/katalog.md`)

Katalog nie istnieje w repozytorium; ścieżki zadań poniżej używają wyłącznie tych etapów. T2 zapisuje całą tę sekcję (tabelę, regułę ścieżek, regułę D13, słownik wykonawców) w tej samej postaci. Tekst sekcji jest neutralny: role zamiast imion, parametry adaptera zamiast nazw i poleceń projektu.

| Etap | Kto | Co musi powstać | Kiedy obowiązkowy |
| --- | --- | --- | --- |
| `implementacja` | wykonawca (agent kodujący w sesji albo w jobie CI) | commity na gałęzi zadania, testy razem z kodem | zadanie zmienia kod, skrypt albo workflow |
| `testy` | wykonawca + CI | zielone polecenie `polecenia_weryfikacji.szybka` z adaptera (`polecenia_weryfikacji.pelna` przy zmianach bazy danych) i wymagane kontrole CI projektu; dla workflowów: etap 1 reguły D13 | po `implementacja` |
| `recenzja-kodu` | recenzent w sesji; od T27 także recenzja CI | raport recenzji w PR | po `testy` |
| `recenzja-designu` | zrzuty interfejsu (jasny, ciemny) oceniane przez właściciela; model-recenzent dopiero po pilotażu (E3.8) | zrzuty dołączone do PR | zadanie zmienia UI (etap opcjonalny dla projektów bez UI) |
| `odbior` | subagent odbioru albo krok odbioru agenta | werdykt w opisie PR | **każdy PR agenta**, także dokumentacyjny |
| `dokumentacja` | wykonawca | zmiana tylko plików tekstowych procedur/konfiguracji agentów; zielone CI | zadanie bez kodu |
| `konfiguracja-reczna` | właściciel | krok w panelu usługi (repozytorium, tracker zadań, hosting, narzędzie agentów); dowód w komentarzu zadania; bez PR | zadanie wymaga uprawnień właściciela lub sekretów |
| `operacja-orkiestratora` | orkiestrator przez API (tracker, repozytorium), bez zmiany kodu | dowód w komentarzu zadania | zmiana danych w narzędziach |
| `pilotaz` | orkiestrator + role + właściciel | przejście procesu na realnej funkcji z dziennikiem | zadania pilotażu |
| `przeglad-wlasciciela` | właściciel | scalenie PR albo decyzja bramy; w zadaniu z polem „Etap 2 (D13)” zamknięcie zadania dopiero po komentarzu z linkiem do przebiegu etapu 2 | każde zadanie z PR i każda brama faz |

Reguła ścieżek: każde zadanie z PR agenta kończy się `… → odbior → przeglad-wlasciciela`; zadanie z UI ma `recenzja-designu` przed `odbior`.

Reguła D13 (workflowy uruchamiane tylko z gałęzi domyślnej). Dotyczy zadań, których kryterium wymaga przebiegu, jaki GitHub uruchamia wyłącznie z pliku workflowu na gałęzi domyślnej albo z commitu po scaleniu (`workflow_dispatch` i `schedule` nowego pliku, zdarzenia `issues`, `schedule`, tag zakładany po scaleniu, zmiana konfiguracji czytanej z gałęzi domyślnej). Takie zadanie ma pole „Etap 2 (D13)” i kryterium w dwóch częściach:
- **Etap 1 — przed scaleniem:** testy jednostkowe logiki, walidacja workflowu (`actionlint`; od T13 w kontroli „Rdzeń”), zielone CI; nowa ścieżka za zmienną repozytorium wyłączoną domyślnie (brak zmiennej = wyłączona). PR odwołuje się do zadania bez zamykania (`Part of <klucz>-<nr>`) i ma sekcję „## Etap 2 (D13)” z opisem przebiegu do wykonania.
- **Etap 2 — po scaleniu:** właściciel włącza zmienną (jeśli zadanie jej używa), orkiestrator uruchamia przebieg na żywo z gałęzi domyślnej i wkleja link do przebiegu (i do wyniku: PR, komentarza, commita) w komentarzu zadania w trackerze. Zadanie zamyka się dopiero po tym komentarzu. Porażka: właściciel wyłącza zmienną, poprawka idzie kolejnym PR w tym samym zadaniu.

Słownik wykonawców. Pole „Wykonawca” ma postać `- Wykonawca: <etykieta>` albo `- Wykonawca: <etykieta> · wspólnie z: <etykieta>[, <etykieta>]`, gdzie każda etykieta jest zapisana jako kod i pochodzi z tabeli:

| Etykieta | Kto wykonuje | Etykieta w trackerze |
| --- | --- | --- |
| `agent:claude` | agent Claude Code (sesja w Actions) | `agent:claude` |
| `agent:cursor` | agent Cursor (job Cursor CLI w Actions albo agent uruchomiony przez orkiestratora) | `agent:cursor` |
| `wykonawca:wlasciciel` | właściciel (kroki ręczne, decyzje bram) | `wykonawca:wlasciciel` |
| `wykonawca:orkiestrator` | orkiestrator (operacje przez API, prowadzenie pilotażu) | `wykonawca:orkiestrator` |

Mapowanie: wykonawca główny → dokładnie jedna etykieta w trackerze; „wspólnie z” → linia „Współwykonawcy: …” w opisie zadania, bez etykiety. Wartość spoza słownika, brak pola, druga etykieta główna albo tekst poza tym formatem → parser E8 (T24) zgłasza błąd z numerem zadania i nie tworzy żadnego zadania. Pole „Etap 2 (D13)” ma postać `- Etap 2 (D13): <przebieg na żywo>; zmienna: <NAZWA_ZMIENNEJ | brak>` i mapuje się na etykietę `etap-2-main`.

## Kamienie milowe

1. **M1 – Adapter, katalog etapów, proces realizacji i weryfikacja bram (F0):** T1, T2, T3, T4, T5, T6. Przyrost: `docs/adapter-rdzenia.json`, `rdzen/etapy/katalog.md`, `docs/procedury/proces-realizacji.md` na `main`; przebieg `rdzen-prototyp.yml` pokazuje `wlasciciel` / `inny` dla tej samej etykiety ustawionej przez Pascala i przez aplikację.
2. **M2 – Ręczny pilotaż (F0):** T7, T8, T9. Przyrost: funkcja pilotażowa zaplanowana i zrealizowana według procedur, dziennik i retro na `main`, decyzja o F1.
3. **M3 – Przygotowanie F1 i kontrole rdzenia:** T10, T11, T12, T13, T14, T15, T16, T17. Przyrost: sprawdzony Cursor CLI, aplikacja GitHub „orkiestrator”, źródła rdzenia w `rdzen/` z kontrolą „Rdzeń”, Code Owners na `main`, grupa etykiet `stan`, sprawdzane mapowanie modeli.
4. **M4 – Automatyczne planowanie (F1):** T18, T19, T20, T21, T22, T23, T24, T25. Przyrost: testowy brief przechodzi E1–E8 przez `planowanie.yml` z bezpiecznikami w kodzie i recenzjami Grok Bota.
5. **M5 – Realizacja i kontrole PR (F1):** T26, T27, T28, T29, T30, T31. Przyrost: job Cursor CLI (fallback i `agent:cursor`), recenzja kodu w CI, bezpieczne zrzuty z podglądu, wyzwalanie realizacji według ścieżki, ZIP skilli, metryki.
6. **M6 – Pilot F1:** T32, T33. Przyrost: druga funkcja Avero przez automat, metryki z kryteriów sukcesu, decyzja o F2 z nazwą drugiego projektu.
7. **M7 – Osobne repozytorium i drugi projekt (F2):** T34, T35, T36, T37, T38, T39. Przyrost: rdzeń (z workflowami) jako szablon Copier, Avero i drugi projekt na tej samej wersji, aktualizacja przez PR, w drugim projekcie brief do `zadania-utworzone` i PR przechodzący kontrole.


## Zadania

Pola: **Wykonawca** = wartość ze słownika wykonawców (sekcja „Katalog etapów”; w E8 trafia do zadania Linear jako dokładnie jedna etykieta, T24); **Etap 2 (D13)** = przebieg na żywo po scaleniu według reguły D13 (tylko zadania, których dotyczy); **Pliki** = co powstaje **(nowy)** lub się zmienia; **Weryfikacja** = jak sprawdzić kryterium.

### Faza F0 — ręczny pilotaż

### T1 – Adapter rdzenia: `docs/adapter-rdzenia.json`
- Opis: Plik z parametrami, które rdzeń czyta z projektu (tabela §2 `docs/procedury/proces-planowania.md`) z wartościami Avero, plus pola potrzebne dalej w planie. Klucze: `wlasciciel` (imię, login GitHub, identyfikator użytkownika Linear), `zespol_linear` (klucz i identyfikator zespołu), `katalog_planow` (`docs/plany/`), `galaz_planowania_prefiks` (`plan/`), `galaz_zadania_prefiks` (`kra-`; zastępuje prefiks wpisany na sztywno w `claude-code.yml` i `scripts/agent-labels.mjs`), `katalog_skilli` (`.claude/skills/`), `katalog_etapow` (`rdzen/etapy/`), `plik_promptu_wykonawcy` (`docs/prompt-wykonawcy.md`; plik powstaje w T12), `menedzer_pakietow` (`pnpm`), `polecenia_weryfikacji` (`instalacja`: `pnpm install --frozen-lockfile`, `szybka`: `pnpm verify:fast`, `pelna`: `pnpm verify`), `limit_rund_planu` (3), `limit_czasu_etapu` (30 min), `limit_czasu_recenzji` (60 min), `etykieta_sciezki_prefiks` (`sciezka:`), `limit_rownoleglych_zadan` (2; brief: 2–3), `role_modele` (rola → narzędzie, model, rodzina; wartości z `AGENTS.md` › „Modele” i E3.6), `zakazane_w_rdzeniu` (słowa projektowe: m.in. „Avero”, „HVACR”, „KRA-”, „Kranz”, „Stachu”, „Ziutek”, „Pascal”, „Yamal7”), `skille_fazy_czatu` (`["przygotuj-brief"]`), `wersja_rdzenia` (`0.1.0`). `AGENTS.md` dostaje jedno zdanie z odnośnikiem w akapicie „Procedury operacyjne”; §2 procedury planowania wskazuje ten plik.
- Pliki: `docs/adapter-rdzenia.json` (nowy), `tests/adapter-rdzenia.test.ts` (nowy), `AGENTS.md`, `docs/procedury/proces-planowania.md`.
- Kryterium ukończenia: test `tests/adapter-rdzenia.test.ts` przechodzi i sprawdza, że JSON się parsuje, ma wszystkie klucze z tabeli §2 procedury oraz `role_modele`, `zakazane_w_rdzeniu` (zawiera co najmniej 8 słów wymienionych wyżej), `skille_fazy_czatu`, `limit_czasu_recenzji`, `galaz_zadania_prefiks`, `plik_promptu_wykonawcy`, `menedzer_pakietow`, `polecenia_weryfikacji` z trzema poleceniami, `limit_rownoleglych_zadan` ∈ {2, 3}; `AGENTS.md` i §2 procedury linkują do pliku.
- Weryfikacja: `pnpm verify:fast`; CI „Aplikacja”.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:claude`
- Zależy od: —
- Sekwencyjne: tak (`AGENTS.md` i `proces-planowania.md` zmieniają też T2, T3, T9, T14)

### T2 – Szkielet `rdzen/`, katalog etapów, test neutralności i pominięcie wdrożenia Vercel
- Opis: Katalog `rdzen/` z `README.md` (zasada „bez treści projektowych”, struktura: `etapy/`, `skille/`, `procedury/`, `agenci/`, `skrypty/`, `testy/`, `szablony/`) i `rdzen/etapy/katalog.md` z całą sekcją „Katalog etapów” tego planu: dziesięć etapów, reguła ścieżek, reguła D13 i słownik wykonawców (role „właściciel”, „orkiestrator”, „wykonawca” — bez imion i nazw projektu). Test Vitest `tests/rdzen-neutralnosc.test.ts` czyta `zakazane_w_rdzeniu` z adaptera i pada, gdy którykolwiek plik w `rdzen/` zawiera takie słowo (bez rozróżniania wielkości liter) — działa w „Aplikacja” już w F0, T12 rozszerza go o pliki rdzenia poza `rdzen/`, T13 go przejmuje. `scripts/vercel-ignore.sh` dostaje wyjątek `:(exclude)rdzen` (dziś zmiana w `rdzen/` uruchamiałaby wdrożenie).
- Pliki: `rdzen/README.md` (nowy), `rdzen/etapy/katalog.md` (nowy), `tests/rdzen-neutralnosc.test.ts` (nowy), `scripts/vercel-ignore.sh`, `tests/vercel-ignore.test.ts`, `AGENTS.md` (lista ścieżek pomijających wdrożenie).
- Kryterium ukończenia: `tests/vercel-ignore.test.ts` ma przypadek „commit tylko w `rdzen/` → kod 0”; `tests/rdzen-neutralnosc.test.ts` ma przypadek negatywny (słowo z listy w pliku tymczasowym → porażka) i przechodzi na `rdzen/` (w tym na `rdzen/etapy/katalog.md` — żadnego słowa z listy zakazanych); `rdzen/etapy/katalog.md` zawiera dokładnie etapy: implementacja, testy, recenzja-kodu, recenzja-designu, odbior, dokumentacja, konfiguracja-reczna, operacja-orkiestratora, pilotaz, przeglad-wlasciciela, a słownik wykonawców dokładnie cztery etykiety: `agent:claude`, `agent:cursor`, `wykonawca:wlasciciel`, `wykonawca:orkiestrator`.
- Weryfikacja: `pnpm verify:fast`; CI „Aplikacja”.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:claude`
- Zależy od: T1
- Sekwencyjne: tak (`AGENTS.md`)

### T3 – Spisanie `docs/procedury/proces-realizacji.md` (stan obecny + reguła D13)
- Opis: Procedura realizacji w obecnym kształcie, zanim cokolwiek zmienimy (decyzja briefu): wyzwalacz `zadania-utworzone`, wybór zadań gotowych (zależności scalone, najwyżej `limit_rownoleglych_zadan` naraz), dyspozycja na Claude Code w Actions (`.github/workflows/claude-code.yml`, etykiety `agent:claude`, `trudność:wysoka`) albo Cursor (`agent:cursor`), pętla w sesji (sesja główna → `wykonawca` → `reviewer` → `odbior`), bramki PR (CI, `pr-body.yml`, `agent-labels.yml`), limity (3 rundy recenzji, 3 próby czerwonego CI, 180 min przebiegu, 1 slot subskrypcji), przypadek limitu (`limit-claude`), raport do właściciela, scalenie. Dodatkowo sekcja „Zadania z etapem 2 (D13)” z regułą z katalogu etapów: etap 1 przed scaleniem (testy, walidacja workflowu, nowa ścieżka za zmienną repozytorium wyłączoną domyślnie, `Part of` zamiast `Closes`), etap 2 po scaleniu (przebieg na żywo z gałęzi domyślnej, link w komentarzu zadania, zamknięcie dopiero po nim, porażka = wyłączenie zmiennej i poprawka). Tekst neutralny: role i nazwy przez parametry adaptera, z odnośnikami do źródeł reguł w projekcie (`AGENTS.md`, `docs/AGENCI.md`, `docs/PLAN.md`). Poprawić odnośnik w `docs/procedury/proces-planowania.md` §7 (dziś `procesy/realizacja.md`, plik nie istnieje) i dopisać procedurę do listy w `AGENTS.md`.
- Pliki: `docs/procedury/proces-realizacji.md` (nowy), `docs/procedury/proces-planowania.md`, `AGENTS.md`.
- Kryterium ukończenia: plik ma sekcje „Wyzwalacz”, „Wejście”, „Kroki”, „Bezpieczniki” (tabela z wartościami wyżej, każda z odnośnikiem do źródła), „Limit subskrypcji”, „Zadania z etapem 2 (D13)”, „Wyjście i raport”; `grep -iE "avero|hvacr|stachu|ziutek|pascal|yamal7|kra-[0-9]" docs/procedury/proces-realizacji.md` nie zwraca wyników; §7 procedury planowania linkuje do istniejącego pliku; werdykt `odbior` w opisie PR.
- Weryfikacja: `grep` z kryterium wklejony w PR; CI zielone; przegląd właściciela.
- Ścieżka: dokumentacja → odbior → przeglad-wlasciciela
- Wykonawca: `agent:claude`
- Zależy od: T1
- Sekwencyjne: tak (`AGENTS.md`, `proces-planowania.md`)

### T4 – `syncClaudeAiSkills: false` w `.claude/settings.json`
- Opis: Wyłączenie pobierania skilli z konta claude.ai w sesjach projektu (E3.9). Najpierw sprawdzić klucz w dokumentacji ustawień Claude Code i podać odnośnik w PR.
- Pliki: `.claude/settings.json`, `tests/claude-settings.test.ts` (nowy) — test, że klucz ma wartość `false` i że listy `allow`, `ask`, `deny` oraz hooki się nie zmieniły.
- Kryterium ukończenia: test przechodzi; odnośnik do dokumentacji klucza w opisie PR. Jeśli dokumentacja nie zna klucza — PR z tytułem `[do akceptacji]` z opisem i propozycją zamiennika, bez zgadywania.
- Weryfikacja: `pnpm verify:fast`.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:claude`
- Zależy od: —
- Sekwencyjne: nie

### T5 – Aplikacja Linear orkiestratora z `actor=app` (krok ręczny, F0)
- Opis: E3.3, przeniesione do F0, żeby zweryfikować najbardziej ryzykowne założenie przed bramą F1. Pascal tworzy w Linear aplikację OAuth orkiestratora (Settings → API → OAuth applications) i uzyskuje token działający jako aplikacja (`actor=app`) z zakresem: odczyt, zapis zadań, komentarzy i etykiet. Sprawdza i zapisuje typ tokenu oraz jego ważność. Sekrety repozytorium: przy tokenie bezterminowym `LINEAR_ORKIESTRATOR_TOKEN`; przy tokenie wygasającym `LINEAR_APP_CLIENT_ID` i `LINEAR_APP_CLIENT_SECRET` (workflow pobiera token w każdym przebiegu, T6/T19). Orkiestrator zakłada zadanie testowe „Test rdzenia – brama” i etykietę `test-brama` (po F1 zadanie jest anulowane).
- Pliki: —
- Kryterium ukończenia: komentarz w zadaniu T5 z: nazwą aplikacji, identyfikatorem aktora aplikacji, typem i ważnością tokenu, nazwami utworzonych sekretów (bez wartości), identyfikatorem zadania testowego.
- Weryfikacja: komentarz; pierwsze użycie w T6.
- Ścieżka: konfiguracja-reczna → przeglad-wlasciciela
- Wykonawca: `wykonawca:wlasciciel` · wspólnie z: `wykonawca:orkiestrator`
- Zależy od: —
- Sekwencyjne: nie

### T6 – Prototyp: autor bramy z historii Linear (najbardziej ryzykowne założenie)
- Opis: Czysta funkcja `autorBramy(historia, etykieta, adapter)` zwracająca `wlasciciel` | `inny` | `nierozstrzygalny` na podstawie ostatniego wpisu historii zadania, który dodał etykietę (pola `actor`, `botActor`, `addedLabels` z `IssueHistory` w API GraphQL Linear); `nierozstrzygalny` = w adapterze brak identyfikatora aktora aplikacji. `rdzen/skrypty/linear.mjs` — minimalny klient GraphQL na `fetch` z obsługą obu wariantów tokenu z T5 i osobnym komunikatem dla 401. Workflow `.github/workflows/rdzen-prototyp.yml` (tylko `workflow_dispatch`, bez wyzwalaczy automatycznych; wejścia: zadanie, etykieta, tryb `odczyt` | `ustaw-jako-aplikacja`) — w trybie `ustaw-jako-aplikacja` dodaje etykietę tokenem aplikacji, w trybie `odczyt` wypisuje werdykt w podsumowaniu przebiegu. Nowy plik z samym `workflow_dispatch` da się uruchomić dopiero z gałęzi domyślnej, więc zadanie idzie według D13 (pierwsze takie zadanie): `scripts/pr-body-check.mjs` przyjmuje `Part of KRA-<nr>` zamiast `Closes KRA-<nr>` tylko wtedy, gdy opis PR ma sekcję „## Etap 2 (D13)” (Linear nie zamyka wtedy zadania przy scaleniu). Przebiegi etapu 2 uruchamia orkiestrator; właściciel wykonuje jedno ręczne ustawienie etykiety (czas „obsługa pilota”).
- Pliki: `rdzen/skrypty/autor-bramy.mjs` + `.d.mts` (nowe), `rdzen/skrypty/linear.mjs` + `.d.mts` (nowe), `rdzen/testy/autor-bramy.test.ts` (nowy, syntetyczna historia bez identyfikatorów projektu), `.github/workflows/rdzen-prototyp.yml` (nowy), `docs/adapter-rdzenia.json` (identyfikator aktora aplikacji z T5), `scripts/pr-body-check.mjs`, `tests/pr-body-check.test.ts` (istniejący albo nowy).
- Kryterium ukończenia: **etap 1 (przed scaleniem):** testy pokrywają 5 przypadków (właściciel; aplikacja z adaptera; inny użytkownik; brak wpisu; brak aktora aplikacji w adapterze → `nierozstrzygalny`) i przechodzą; test `pr-body-check`: `Part of` z sekcją „## Etap 2 (D13)” → zgoda, `Part of` bez sekcji → błąd, `Closes` → zgoda jak dziś; wynik `actionlint` (wersja przypięta, uruchomiona lokalnie przez wykonawcę) dla `rdzen-prototyp.yml` bez błędów wklejony w PR; CI zielone. **Etap 2 (po scaleniu):** na zadaniu testowym z T5: etykieta `test-brama` ustawiona ręcznie przez właściciela → przebieg `odczyt` z `main` zwraca `wlasciciel`; usunięta i ustawiona przebiegiem `ustaw-jako-aplikacja` → `odczyt` zwraca `inny`; linki do trzech przebiegów w komentarzu zadania przed jego zamknięciem; wynik negatywny trafia jako blokada do retro T9.
- Weryfikacja: `pnpm verify:fast`; wynik `actionlint` w PR; linki do przebiegów w komentarzu zadania.
- Etap 2 (D13): trzy przebiegi `rdzen-prototyp.yml` z `main` na zadaniu testowym; zmienna: brak (workflow tylko ręczny)
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T2, T5
- Sekwencyjne: tak (adapter)

### T7 – Pilot F0: planowanie funkcji Avero ręcznie (E1–E8)
- Opis: Pascal wybiera funkcję pilotażową (P1) i zamyka czat skillem `przygotuj-brief`. Przed startem orkiestrator porównuje etykiety zespołu z 12 etykietami §3 procedury planowania i zakłada wszystkie brakujące. Orkiestrator prowadzi ręcznie etapy E1–E8: recenzent briefu i planu = Grok Bot w świeżej sesji tylko do odczytu (E3.6), zapis raportów — orkiestrator. **Planista** = Claude Code uruchamiany przez Pascala lokalnie poleceniem przygotowanym przez orkiestratora (`claude -p --permission-mode plan` ze skillem `napisz-plan` i wejściem z §4 E5), bo w F0 nie ma workflowu planisty, a `claude-code.yml` jest workflowem wykonawcy. Bramy potwierdzane też w czacie (założenie 3). Na gałęzi planowania pilota orkiestrator prowadzi `docs/plany/pilot-f0-dziennik.md`: dla każdego etapu znacznik czasu, rola, model, liczba rund, odstępstwa od procedury, zdarzenia Pascala oznaczone jako „decyzja/brama” (czas funkcji) albo „obsługa pilota” (uruchomienie planisty, konfiguracja) — założenie 10.
- Pliki: `docs/plany/brief-<pilot>.md`, `recenzja-briefu-<pilot>.md`, `plan-<pilot>.md`, `recenzja-planu-<pilot>-r<N>.md`, `pilot-f0-dziennik.md` (wszystkie nowe, przez PR gałęzi `plan/<pilot>`).
- Kryterium ukończenia: lista etykiet zespołu zawiera wszystkie 12 etykiet §3 (dowód w komentarzu z listą utworzonych); zadanie pilota ma `zadania-utworzone` i w historii nie miało `plan-eskalacja` (E3.7); dziennik ma wpis dla każdego etapu E1–E8 z podziałem zdarzeń Pascala na dwie kategorie; PR planowania pilota scalony do `main`.
- Weryfikacja: historia etykiet zadania w Linear; dziennik w PR.
- Ścieżka: pilotaz → przeglad-wlasciciela
- Wykonawca: `wykonawca:orkiestrator` · wspólnie z: `wykonawca:wlasciciel`
- Zależy od: T1, T2, T4
- Sekwencyjne: nie

### T8 – Pilot F0: realizacja zadań pilota według `proces-realizacji.md`
- Opis: Zadania utworzone w T7 przechodzą proces z T3 bez zmian w automatyzacji. Dziennik pilota dostaje sekcję realizacji: dla każdego PR wykonawca (`agent:*`), model, rundy recenzji, próby CI, commity Pascala, recenzje Pascala z żądaniem zmian, zdarzenia Pascala w dwóch kategoriach z T7.
- Pliki: `docs/plany/pilot-f0-dziennik.md` (dopisanie przez PR planowania pilota albo osobny PR dokumentacyjny orkiestratora na gałęzi `plan/<pilot>`); kod pilota powstaje w zadaniach pilota.
- Kryterium ukończenia: każde zadanie pilota ma scalony PR albo PR z `[do akceptacji]` i decyzją Pascala; dziennik ma wiersz dla każdego PR z polami wyżej.
- Weryfikacja: lista PR z `Closes KRA-…` zadań pilota; dziennik.
- Ścieżka: pilotaz → przeglad-wlasciciela
- Wykonawca: `wykonawca:orkiestrator` · wspólnie z: `agent:claude`, `agent:cursor`
- Zależy od: T3, T7
- Sekwencyjne: nie

### T9 – Retro F0 i brama F0 → F1
- Opis: `docs/plany/retro-f0.md`: (a) tabela „etap E1–E8 i kroki realizacji → zmieniony w F0? tak/nie, dlaczego”, (b) poprawki procedur z pilota naniesione w `docs/procedury/proces-planowania.md` i `proces-realizacji.md` w tym samym PR, (c) metryki pilota (rundy, eskalacje, PR bez poprawek Pascala, czas Pascala na funkcję i osobno czas obsługi pilota, wg założenia 10), (d) propozycja progu czasu Pascala na funkcję z uzasadnieniem (E3.7), (e) wynik T6, (f) lista zadań F1 do zmiany briefem zmiany, (g) potwierdzenie albo korekta metody z P2. Pascal zatwierdza próg i start F1 komentarzem w Linear.
- Pliki: `docs/plany/retro-f0.md` (nowy), `docs/procedury/proces-planowania.md`, `docs/procedury/proces-realizacji.md`.
- Kryterium ukończenia: retro zawiera punkty (a)–(g); próg czasu jest liczbą minut; komentarz Pascala „start F1” (albo decyzja o stopie) w zadaniu T9; werdykt `odbior` w PR; PR scalony.
- Weryfikacja: przegląd Pascala.
- Ścieżka: dokumentacja → odbior → przeglad-wlasciciela
- Wykonawca: `agent:claude` · wspólnie z: `wykonawca:wlasciciel`
- Zależy od: T6, T8
- Sekwencyjne: tak (procedury)


### Faza F1 — automatyzacja z bezpiecznikami w kodzie

### T10 – Sprawdzenie Cursor CLI: modele, koszt, limit (krok ręczny, start F1)
- Opis: E3.5 i E3.6 opierają się na Cursor CLI w trybie bezgłowym. Pascal lokalnie z kluczem API Cursora: `agent --list-models`; po jednym wywołaniu `agent -p --model <model>` na krótkim poleceniu tylko do odczytu dla modelu Claude (kandydat na `wykonawca_fallback`), `grok-4.7` i `composer-2.5`, także z `--mode=ask`; zapis dostępnych identyfikatorów, kosztu jednego przebiegu z panelu Cursora (pula vs cena API) i dostępnego mechanizmu limitu wydatków dla planu konta. Jeśli model Claude jest niedostępny kluczem API albo limitu wydatków nie ma: `CURSOR_FALLBACK=off` jako wartość domyślna w T11 i decyzja Pascala (D6) przed T26.
- Pliki: —
- Kryterium ukończenia: komentarz w zadaniu T10 z: listą identyfikatorów trzech modeli, wynikiem czterech wywołań (sukces/błąd), kosztem jednego przebiegu z modelem Claude, opisem mechanizmu limitu (albo „brak”) i rekomendowaną wartością `CURSOR_FALLBACK`.
- Weryfikacja: komentarz.
- Ścieżka: konfiguracja-reczna → przeglad-wlasciciela
- Wykonawca: `wykonawca:wlasciciel`
- Zależy od: T9
- Sekwencyjne: nie

### T11 – Aplikacja GitHub „orkiestrator” i sekrety F1 (krok ręczny)
- Opis: D11. Pascal tworzy aplikację GitHub „orkiestrator” z uprawnieniami repozytorium: Contents, Pull requests, Issues, Workflows (read/write), Actions (read/write), Metadata (read); instaluje ją w `Yamal7/Avero`. Sekrety: `ORKIESTRATOR_APP_ID`, `ORKIESTRATOR_APP_PRIVATE_KEY`, `CURSOR_API_KEY`, `VERCEL_AUTOMATION_BYPASS_SECRET` (Vercel → Deployment Protection → Protection Bypass for Automation). Zmienne repozytorium: `ORKIESTRATOR_APP_LOGIN` (login bota aplikacji, np. `<nazwa>[bot]`) i `CURSOR_FALLBACK` (wartość z T10). Jeśli plan konta Cursora ma limit wydatków — ustawienie go (D6).
- Pliki: —
- Kryterium ukończenia: komentarz w zadaniu T11 z: nazwą i loginem aplikacji, listą 6 uprawnień, potwierdzeniem instalacji w repozytorium, 4 nazwami sekretów i 2 nazwami zmiennych (bez wartości) oraz ustawionym limitem wydatków albo informacją „brak mechanizmu”.
- Weryfikacja: komentarz; pierwsze użycie w T19/T20.
- Ścieżka: konfiguracja-reczna → przeglad-wlasciciela
- Wykonawca: `wykonawca:wlasciciel`
- Zależy od: T9, T10
- Sekwencyjne: nie

### T12 – Źródła rdzenia w `rdzen/`: skille, procedury, skrypty i pliki, od których zależą workflowy rdzenia
- Opis: E3.1, D1-A, D14. Źródłem plików rdzenia staje się `rdzen/`:
  (a) **skille i procedury:** `rdzen/skille/{napisz-plan,recenzja-planu,przygotuj-brief,recenzja-briefu}/SKILL.md`, `rdzen/procedury/{proces-planowania,proces-realizacji}.md`; przykład `wlasciciel | <imię>` i `zespol_linear | <klucz>` w tabeli §2 procedury planowania zamieniony na neutralny (`Właściciel`, `ZESP`);
  (b) **skrypty używane przez workflowy rdzenia** przeniesione z `scripts/` do `rdzen/skrypty/` razem z `.d.mts` i testami (`tests/*.test.ts` tych skryptów → `rdzen/testy/`): `claude-labels.mjs`, `claude-dispatch.mjs`, `claude-limit.mjs`, `claude-limit-signal.mjs`, `agent-labels.mjs`, `apply-agent-labels.mjs`, `pr-body-check.mjs`; oczyszczone z treści projektowych: opis etykiety „Etykieta pracy agentów <projekt>” → neutralny, prefiks gałęzi `kra-` w `agent-labels.mjs` → `galaz_zadania_prefiks` z adaptera, wzorzec `Closes KRA-\d+` / `Part of KRA-\d+` w `pr-body-check.mjs` → budowany z `zespol_linear.klucz`; nowy moduł `rdzen/skrypty/adapter.mjs` (odczyt adaptera, wypisanie wartości klucza do `GITHUB_OUTPUT`);
  (c) **definicje subagentów i szablon PR:** `rdzen/agenci/{wykonawca,reviewer,odbior}.md` i `rdzen/szablony/pull_request_template.md` jako źródła neutralne z miejscami podstawienia w składni Jinja (`{{ zespol_klucz }}`, `{{ polecenie_szybkie }}`, `{{ polecenie_pelne }}`); treści projektowe (reguły UI, bazy danych) zostają w `AGENTS.md` i skillach projektu, do których definicje tylko odsyłają;
  (d) **workflowy rdzenia czytają parametry z adaptera:** `claude-code.yml`, `pr-body.yml`, `agent-labels.yml` wołają skrypty z `rdzen/skrypty/`; `claude-code.yml` dostaje krok „Parametry z adaptera” (`adapter.mjs`) i z niego bierze `branch_prefix` / `branch_name_template` (`galaz_zadania_prefiks` zamiast `kra-`), prompt (treść pliku `plik_promptu_wykonawcy`; prompt przeniesiony do `docs/prompt-wykonawcy.md` — plik adaptera), polecenie instalacji (`polecenia_weryfikacji.instalacja`) i krok `pnpm/action-setup` tylko przy `menedzer_pakietow == pnpm`; komentarze z imionami ról projektu usunięte;
  (e) **manifest:** `rdzen/manifest.json` — lista plików rdzenia poza `rdzen/` (osiem workflowów rdzenia: `claude-code.yml`, `pr-body.yml`, `agent-labels.yml`, `rdzen.yml`, `planowanie.yml`, `recenzja-kodu.yml`, `realizacja.yml`, `rdzen-aktualizacja.yml`; kopie z `rozloz.mjs`) i mapa podstawień „nazwa → klucz adaptera”.
  Skrypt `rdzen/skrypty/rozloz.mjs` kopiuje źródła jednokierunkowo tam, gdzie czytają je narzędzia (`.claude/skills/<nazwa>/SKILL.md`, `docs/procedury/`, `.claude/agents/`, `.github/pull_request_template.md`), podstawia wartości z adaptera według manifestu i dopisuje komentarz „plik generowany z `rdzen/…`, nie edytuj”; `--check` kończy się kodem 1 przy różnicy. `rdzen/skrypty/sprawdz-odwolania.mjs` listuje w workflowach z manifestu ścieżki z poleceń `node <ścieżka>`, importy skryptów i odwołania do plików (`.claude/agents/…`, szablon PR, plik promptu z adaptera) i kończy się kodem 1, gdy któregoś pliku brak; workflow z manifestu, którego jeszcze nie ma w repozytorium, jest pomijany przed F2 z ostrzeżeniem. `tests/rdzen-neutralnosc.test.ts` obejmuje teraz także istniejące pliki z manifestu. Skille projektowe (`migracja-supabase`, `precision-ui`), procedury projektowe (`audyt-przeplywu`, `migracja`, `raport-stanu`), `ui-screenshots.yml`, `agent-metrics.yml` i ich skrypty zostają poza rdzeniem.
- Pliki: `rdzen/skille/…`, `rdzen/procedury/…`, `rdzen/agenci/…`, `rdzen/szablony/pull_request_template.md` (nowe, przeniesione), `rdzen/skrypty/{claude-labels,claude-dispatch,claude-limit,claude-limit-signal,agent-labels,apply-agent-labels,pr-body-check}.mjs` (przeniesione z `scripts/`) z testami w `rdzen/testy/`, `rdzen/skrypty/{adapter,rozloz,sprawdz-odwolania}.mjs` + `.d.mts` (nowe), `rdzen/testy/{adapter,rozloz,sprawdz-odwolania}.test.ts` (nowe), `rdzen/manifest.json` (nowy), `docs/prompt-wykonawcy.md` (nowy), `.github/workflows/{claude-code,pr-body,agent-labels}.yml`, kopie w `.claude/skills/`, `.claude/agents/`, `docs/procedury/`, `.github/pull_request_template.md` (regenerowane), `tests/rdzen-neutralnosc.test.ts`, `docs/adapter-rdzenia.json` (jeśli trzeba), `rdzen/README.md`.
- Kryterium ukończenia: testy: `--check` zwraca 0 na zgodnym drzewie i 1 po zmianie kopii; podstawienie z manifestu daje w kopii `.github/pull_request_template.md` wartość `zespol_linear.klucz` z adaptera; `agent-labels.mjs` rozpoznaje gałąź z prefiksem z adaptera testowego (np. `abc-`); `pr-body-check.mjs` z kluczem testowym przyjmuje `Closes ABC-1` i odrzuca brak odwołania; `sprawdz-odwolania.mjs` pada dla workflowu z `node rdzen/skrypty/brak.mjs`; `node rdzen/skrypty/rozloz.mjs --check` i `node rdzen/skrypty/sprawdz-odwolania.mjs` zwracają 0 na gałęzi PR; `tests/rdzen-neutralnosc.test.ts` przechodzi na `rdzen/` i na plikach z manifestu (`grep -riE "kra-|avero|pascal|stachu" rdzen/ .github/workflows/{claude-code,pr-body,agent-labels}.yml` pusty, wynik w PR); CI na PR („Aplikacja”, „Opis PR”, „Etykiety”) zielone z przeniesionymi skryptami; nagłówek YAML z `name` jest na początku każdej kopii skilla. Zmiana `claude-code.yml` jest strukturalna (te same wartości z adaptera), więc etap 2 sprawdza ją na żywo.
- Weryfikacja: `pnpm verify:fast`; wyniki `--check`, `sprawdz-odwolania` i `grep` w PR; `actionlint` dla trzech zmienionych workflowów w PR; link do przebiegu etapu 2.
- Etap 2 (D13): po scaleniu issue testowe z `agent:claude` nałożoną przez właściciela uruchamia `claude-code.yml` z `main`, krok „Parametry z adaptera” wypisuje prefiks `kra-`, powstaje gałąź z tym prefiksem i PR z zielonymi „Opis PR” i „Etykiety”; zmienna: brak
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T9
- Sekwencyjne: tak (przenosi procedury zmieniane w T3, T9; zmienia `claude-code.yml`, który zmieniają też T26, T29)

### T13 – Kontrola CI „Rdzeń”: neutralność, nagłówki skilli, zgodność kopii, odwołania i walidacja workflowów
- Opis: `rdzen/skrypty/sprawdz.mjs` uruchamia wszystkie `rdzen/skrypty/sprawdz-*.mjs` (kolejne kontrole dochodzą bez zmiany workflowu). Na start: `sprawdz-neutralnosc.mjs` (przejmuje logikę testu z T2/T12 dla `rdzen/` i plików z manifestu; test woła teraz ten moduł), `sprawdz-skille.mjs` (pole `name` = nazwa folderu dla każdego `.claude/skills/*/SKILL.md` — wymóg Cursora), `sprawdz-odwolania.mjs` (T12), `rozloz.mjs --check` oraz `sprawdz-workflowy.mjs` — `actionlint` (binarka w wersji przypiętej, pobierana z wydania z kontrolą sumy SHA-256) na workflowach z manifestu. Nowy workflow `.github/workflows/rdzen.yml` (job „Rdzeń”) na **każdym** `pull_request` do `main` (typy domyślne) i `workflow_dispatch`, **bez filtra `paths`** i bez warunku `if` na poziomie joba: job zawsze się wykonuje i zawsze raportuje status, więc wymagana kontrola (T15) nigdy nie zostaje w stanie „Expected — Waiting for status to be reported” na PR spoza ścieżek rdzenia (PR funkcji pilota, `bot/linear-plan-sync`, zrzuty, metryki). Kontrole potrzebują tylko Node 22 (bez instalacji zależności), więc przebieg trwa poniżej minuty także na PR, które nie dotykają rdzenia.
- Pliki: `rdzen/skrypty/sprawdz.mjs`, `rdzen/skrypty/sprawdz-neutralnosc.mjs`, `rdzen/skrypty/sprawdz-skille.mjs`, `rdzen/skrypty/sprawdz-workflowy.mjs` + `.d.mts` (nowe), `rdzen/testy/sprawdz.test.ts` (nowy), `tests/rdzen-neutralnosc.test.ts`, `.github/workflows/rdzen.yml` (nowy).
- Kryterium ukończenia: testy pokazują porażkę dla słowa z listy w pliku `rdzen/` i w pliku z manifestu, dla `name` niezgodnego z folderem, dla rozjechanej kopii i dla brakującego pliku w odwołaniu; `rdzen.yml` nie zawiera klucza `paths` ani `paths-ignore` (sprawdzane testem na treści pliku); przebieg „Rdzeń” jest zielony na PR tego zadania i na testowym PR zmieniającym wyłącznie `docs/PLAN.md` (oba linki w PR; `pull_request` uruchamia nowy plik workflowu już z gałęzi PR, więc reguła D13 nie dotyczy).
- Weryfikacja: `pnpm verify:fast`; linki do dwóch przebiegów.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T12
- Sekwencyjne: nie

### T14 – `CODEOWNERS` (zakres według D9)
- Opis: E3.3 z zakresem do akceptacji (D9). W wariancie proponowanym (wąskim) `.github/CODEOWNERS` dostaje `@Yamal7` dla `/rdzen/`, `/docs/adapter-rdzenia.json`, `/.github/workflows/`, `/.github/CODEOWNERS` (obok istniejących `supabase/`). Jeśli Pascal przy akceptacji planu wybierze wariant szeroki, dochodzą `/.claude/`, `/docs/procedury/`, `/AGENTS.md`, `/CLAUDE.md`. `docs/agenci-mcp.md` › „Wymóg recenzji CODEOWNERS”: decyzja właściciela z E3 włącza wymóg, lista wymaganych kontroli („Aplikacja”, „Baza danych”, „Rdzeń”). `AGENTS.md` pkt 8: ścieżki z CODEOWNERS czekają na właściciela.
- Pliki: `.github/CODEOWNERS`, `docs/agenci-mcp.md`, `AGENTS.md`.
- Kryterium ukończenia: plik zawiera dokładnie wpisy wybranego wariantu D9; `docs/agenci-mcp.md` i `AGENTS.md` pkt 8 są z nim zgodne; `docs/PLAN.md` nie jest objęty, a „Rdzeń” działa bez filtra ścieżek (T13), więc auto-merge „Linear → plan” dalej działa (dowód na PR w T15); werdykt `odbior` w PR.
- Weryfikacja: przegląd właściciela.
- Ścieżka: dokumentacja → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T12
- Sekwencyjne: tak (`AGENTS.md`)

### T15 – Ochrona `main`: Code Owners i kontrola „Rdzeń” (krok ręczny)
- Opis: Właściciel w Settings → Branches → reguła `main` włącza „Require a pull request before merging”, „Require review from Code Owners” i dodaje „Rdzeń” do wymaganych kontroli (obok „Aplikacja”, „Baza danych”). „Rdzeń” raportuje status na każdym PR (T13, bez filtra ścieżek).
- Pliki: —
- Kryterium ukończenia: zrzut ustawień reguły w komentarzu zadania; testowy PR zmieniający `rdzen/README.md` pokazuje wymaganą recenzję `@Yamal7` i kontrolę „Rdzeń”; najbliższy PR `bot/linear-plan-sync` (zmienia tylko `docs/PLAN.md`) dostaje zielone „Rdzeń” i scala się auto-merge bez obejścia administratora; testowy PR zmieniający tylko plik w `src/` ma „Rdzeń” zielone (nie „Expected — Waiting”) i nie wymaga recenzji Code Owners (linki w komentarzu).
- Weryfikacja: komentarz z dowodem.
- Ścieżka: konfiguracja-reczna → przeglad-wlasciciela
- Wykonawca: `wykonawca:wlasciciel`
- Zależy od: T13, T14
- Sekwencyjne: nie

### T16 – Grupa etykiet `stan` w Linear
- Opis: E3.2. Orkiestrator sprawdza, że żadne zadanie zespołu KRA nie ma dwóch etykiet stanu; tworzy grupę `stan` (pojedynczy wybór) i przenosi do niej 12 etykiet z §3 procedury planowania. Tekst §3 o grupie i o zapisie poprzedniej etykiety przy `proces-blad` zmienia T18.
- Pliki: — (zmiana w Linear)
- Kryterium ukończenia: lista etykiet zespołu pokazuje 12 etykiet z rodzicem `stan`; na zadaniu testowym z T5 dodanie drugiej etykiety stanu zastępuje pierwszą (dowód w komentarzu).
- Weryfikacja: komentarz z wynikiem listy etykiet i testem.
- Ścieżka: operacja-orkiestratora → przeglad-wlasciciela
- Wykonawca: `wykonawca:orkiestrator`
- Zależy od: T9
- Sekwencyjne: nie

### T17 – Mapowanie „rola → model” i kontrola rodzin modeli
- Opis: E3.6, D8. `role_modele` w adapterze (identyfikatory z T10): `planista` i `wykonawca` = Claude; `wykonawca_fallback` = Cursor CLI z modelem Claude; `wykonawca_cursor` = Cursor CLI z `grok-4.7` (zadania `agent:cursor`, D12); `recenzent_briefu`, `recenzent_planu` = Grok Bot; `recenzent_kodu_ci` = mapa „rodzina autora → model” (claude → `grok-4.7`; grok → `composer-2.5`; composer → `grok-4.7`). `rdzen/skrypty/sprawdz-modele.mjs` (uruchamiany przez `sprawdz.mjs` z T13) sprawdza: każdy recenzent ma inną rodzinę niż autor, którego recenzuje; `recenzent_kodu_ci` nigdy nie jest Claude; `.cursor/agents/reviewer.md` ma pin zgodny z adapterem. Dopuszczalne modele recenzji CI — tylko z puli Cursora (D8).
- Pliki: `docs/adapter-rdzenia.json`, `rdzen/skrypty/sprawdz-modele.mjs` + `.d.mts` (nowe), `rdzen/testy/sprawdz-modele.test.ts` (nowy).
- Kryterium ukończenia: testy pokazują porażkę dla recenzenta z rodziny autora i dla Claude jako `recenzent_kodu_ci`; kontrola „Rdzeń” zielona na PR.
- Weryfikacja: `pnpm verify:fast`; przebieg „Rdzeń”.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:claude`
- Zależy od: T10, T13
- Sekwencyjne: tak (adapter: T1, T6, T18, T29)


### T18 – Moduł stanu: bezpieczniki w kodzie
- Opis: `rdzen/skrypty/stan.mjs` — czyste funkcje: `etykietaStanu(etykiety)` (dokładnie jedna z grupy `stan`, inaczej `proces-blad`); `bramaWazna(historia, etykieta, adapter)` (z T6); `licznikRund(pliki, nazwa)` (liczba `recenzja-planu-<nazwa>-r<N>.md`); `decyzjaPoRundzie(status, N, limit, uwagiPoprzednie)` (E6: gotowy / poprawki / eskalacja przy limicie, oscylacji, braku postępu); `nastepnyEtap(stan, pliki, sygnaly)`; `przekroczonyCzas(odKiedy, limit, ponowienia)` (oczekiwanie na rolę: ponów raz, potem `proces-blad`); `komentarzProcesBlad(poprzedniaEtykieta, etap, przyczyna)` — komentarz zawsze zawiera poprzednią etykietę stanu (w grupie wykluczającej `proces-blad` ją usuwa, a §3 każe ją przywrócić). §3 i §5 `rdzen/procedury/proces-planowania.md` wskazują, które bezpieczniki egzekwuje ten skrypt i że `proces-blad` zapisuje poprzednią etykietę.
- Pliki: `rdzen/skrypty/stan.mjs` + `.d.mts` (nowe), `rdzen/testy/stan.test.ts` (nowy, dane syntetyczne), `rdzen/procedury/proces-planowania.md` (+ kopia przez `rozloz.mjs`).
- Kryterium ukończenia: testy mają co najmniej jeden przypadek dla każdego wiersza tabeli bezpieczników §5, dla każdej z 12 etykiet §3, dla przekroczenia czasu (pierwsze → ponowienie, drugie → `proces-blad`) i dla komentarza `proces-blad` z poprzednią etykietą; wszystkie przechodzą.
- Weryfikacja: `pnpm verify:fast`; kontrola „Rdzeń”.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:claude`
- Zależy od: T6, T12, T16, T17
- Sekwencyjne: tak (adapter, procedura planowania)

### T19 – Workflow planowania: szkielet, tokeny, bramy, przełącznik `RDZEN_PLANOWANIE`
- Opis: `.github/workflows/planowanie.yml` (nowy) z wyzwalaczami `schedule` i `workflow_dispatch` (wejścia: `zadanie`, `akcja`; D3) i `concurrency` na zadanie. Przełącznik: zmienna repozytorium `RDZEN_PLANOWANIE` = `off` (domyślnie, także przy braku zmiennej: przebieg kończy się od razu z informacją w podsumowaniu) | `dry-run` (tylko komentuje zamierzone kroki) | `on` (D13). Tokeny: Linear — `LINEAR_ORKIESTRATOR_TOKEN` albo pobranie z `LINEAR_APP_CLIENT_ID`/`SECRET` (T5); GitHub — token aplikacji „orkiestrator” przez `actions/create-github-app-token` (przypięta do SHA). Job czyta zadania z etykietami grupy `stan`, woła `stan.mjs` i na razie wykonuje tylko: kontrolę „dokładnie jedna etykieta”, cofnięcie bramy ustawionej nie przez właściciela z komentarzem (§5), `proces-blad` po drugim błędzie narzędzia (z poprzednią etykietą w komentarzu). Błąd 401 Linear → osobny komunikat w podsumowaniu przebiegu i porażka joba (nie `proces-blad`). Logika w `rdzen/skrypty/planowanie.mjs` z wstrzykiwanym klientem (`linear.mjs` z T6).
- Pliki: `.github/workflows/planowanie.yml` (nowy), `rdzen/skrypty/planowanie.mjs` + `.d.mts` (nowe), `rdzen/skrypty/linear.mjs`, `rdzen/testy/planowanie.test.ts` (nowy, atrapa klienta).
- Kryterium ukończenia: **etap 1 (przed scaleniem):** testy pokrywają: przełącznik `off` / brak zmiennej → brak wywołań klienta; `dry-run` → tylko komentarze; dwie etykiety stanu → `proces-blad`; brama obcego aktora → cofnięcie i komentarz; brama właściciela → bez akcji w tym zadaniu; 401 → komunikat bez zmian w Linear; „Rdzeń” (w tym `actionlint`) i CI zielone. **Etap 2 (po scaleniu):** przy `RDZEN_PLANOWANIE`=`dry-run` przebieg `workflow_dispatch` z `main` na zadaniu testowym z T5 publikuje komentarz z zamierzonymi krokami (autor = aplikacja w historii Linear); przy `on` przebieg cofa `brief-zatwierdzony` ustawione tokenem aplikacji przez `rdzen-prototyp.yml` (T6); linki w komentarzu zadania przed zamknięciem.
- Weryfikacja: `pnpm verify:fast`; linki do przebiegów w komentarzu zadania.
- Etap 2 (D13): dwa przebiegi `planowanie.yml` z `main` (`dry-run`, `on`) na zadaniu testowym; zmienna: RDZEN_PLANOWANIE
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T11, T18
- Sekwencyjne: tak (T20–T24 rozbudowują ten sam workflow)

### T20 – E1, gałąź i draft PR; komenda z czatu
- Opis: `planowanie.yml` i `planowanie.mjs`: (a) **komenda na końcu czatu** — Grok Bot na polecenie właściciela w czacie zakłada zadanie Linear z briefem w opisie, **bez etykiety stanu**, i wywołuje `workflow_dispatch` z `akcja=nowy-brief`; workflow sprawdza zespół zadania i brak etykiety stanu, po czym ustawia `brief` tokenem aplikacji (`brief` nie jest bramą). (b) E1: kontrola 9 sekcji szablonu `przygotuj-brief` → `brief-niekompletny` z listą braków albo gałąź `plan/<nazwa>`, zapis `<katalog_planow>/brief-<nazwa>.md` i draft PR tokenem aplikacji „orkiestrator” (CI wstaje, autor PR ≠ właściciel), potem `brief-recenzja`. Nowa logika działa za przełącznikiem `RDZEN_PLANOWANIE` (T19).
- Pliki: `.github/workflows/planowanie.yml`, `rdzen/skrypty/planowanie.mjs`, `rdzen/testy/planowanie.test.ts`.
- Kryterium ukończenia: **etap 1:** testy: brief z kompletem 9 sekcji → gałąź, plik, PR, `brief-recenzja`; brak sekcji → `brief-niekompletny` z listą; `nowy-brief` dla zadania z etykietą stanu → odmowa z komentarzem; „Rdzeń” i CI zielone. **Etap 2:** przebieg `workflow_dispatch` (`akcja=nowy-brief`) z `main` na zadaniu testowym tworzy draft PR, na którym startują „Aplikacja”, „Opis PR” i „Rdzeń” (linki w komentarzu zadania).
- Weryfikacja: `pnpm verify:fast`; linki do przebiegu i PR w komentarzu zadania.
- Etap 2 (D13): przebieg `nowy-brief` z `main` na zadaniu testowym; zmienna: RDZEN_PLANOWANIE
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T19
- Sekwencyjne: tak (ten sam workflow)

### T21 – Kontrakt recenzji po stronie workflowu (E2, E6) i K1
- Opis: E3.2, E3.6, D10. Workflow **wyzwala** recenzję: komentarz aplikacji z markerem `<!-- rdzen:recenzja typ=<brief|plan> runda=<N> -->` i wejściem (ścieżki plików na gałęzi); reakcję Grok Bota na ten marker konfiguruje dopiero T25. Raport wraca jako wejście `workflow_dispatch` (`akcja=raport-recenzji`, `zadanie`, `typ`, `runda`, `raport` ≤ 60 000 znaków) — od T25 przez konektor GitHub Grok Bota, w tym zadaniu wywoływane ręcznie przez orkiestratora z raportem testowym. Workflow traktuje wejście jako dane: odrzuca je, gdy stan zadania, typ lub runda nie pasują do oczekiwanego sygnału albo raport nie ma wymaganych nagłówków i statusu; poprawny raport zapisuje tokenem aplikacji jako `recenzja-briefu-<nazwa>.md` / `recenzja-planu-<nazwa>-r<N>.md`. Brak raportu w `limit_czasu_recenzji` → jedno ponowienie sygnału → `proces-blad` (`przekroczonyCzas` z T18). Po raporcie briefu: komentarz K1 zbudowany z sekcji „Pytania do decyzji” (z propozycjami, reguła 9) i `brief-decyzje`.
- Pliki: `.github/workflows/planowanie.yml`, `rdzen/skrypty/planowanie.mjs`, `rdzen/skrypty/recenzja-wejscie.mjs` + `.d.mts` (nowe, walidacja raportu), `rdzen/testy/recenzja-wejscie.test.ts` (nowy), `rdzen/testy/planowanie.test.ts`, `rdzen/testy/dane/raport-briefu-testowy.md` (nowy, syntetyczny raport).
- Kryterium ukończenia (bez udziału rutyny Grok Bota — ta jest w T25): **etap 1:** testy: raport z niepasującą rundą / stanem / bez statusu → odrzucony bez zapisu; poprawny → zapis i K1 z propozycjami; brak raportu po limicie → ponowienie, po drugim limicie `proces-blad`; „Rdzeń” i CI zielone. **Etap 2:** z `main` na zadaniu testowym w `brief-recenzja`: (1) przebieg publikuje komentarz z markerem `rdzen:recenzja`; (2) orkiestrator ręcznie wywołuje `workflow_dispatch` z `akcja=raport-recenzji` i raportem z `rdzen/testy/dane/raport-briefu-testowy.md` → plik recenzji zapisany na gałęzi (autor commita = aplikacja), zadanie w `brief-decyzje` z K1; (3) wywołanie z niepasującą rundą → odrzucenie bez commita; (4) na drugim zadaniu testowym brak raportu → ponowienie sygnału, potem `proces-blad` (z wejściem `limit_testowy` w minutach, przyjmowanym tylko dla zadań z etykietą `test-brama`). Linki w komentarzu zadania.
- Weryfikacja: `pnpm verify:fast`; linki do przebiegów i commita w komentarzu zadania.
- Etap 2 (D13): cztery przebiegi z `main` opisane w kryterium (sygnał, raport ręczny, odrzucenie, limit czasu); zmienna: RDZEN_PLANOWANIE
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T20
- Sekwencyjne: tak (ten sam workflow)

### T22 – E4 i E7 (K2)
- Opis: E4 po `brief-zatwierdzony` ważnym według `bramaWazna`: odpowiedzi właściciela z wątku K1 (komentarze autora = właściciel z adaptera; od F1 nikt poza Pascalem i aplikacją nie komentuje — założenie 4) przepisane dosłownie do sekcji „Decyzje po recenzji” briefu, obok pełnej treści potwierdzonych propozycji K1. Rozpoznawane formy: „potwierdzam wszystko”, „N OK”, „N: <odpowiedź>”; forma nierozpoznana → komentarz z prośbą o doprecyzowanie i propozycją formatu, powrót do `brief-decyzje` (procedura E4: „nie zgaduj”). Potem `plan-w-toku`. E7 po statusie `GOTOWY DO AKCEPTACJI`: PR gotowy do przeglądu (token aplikacji), komentarz K2 z danymi z planu i ostatniej recenzji, `plan-do-akceptacji`.
- Pliki: `rdzen/skrypty/planowanie.mjs`, `rdzen/skrypty/decyzje-k1.mjs` + `.d.mts` (nowe), `rdzen/testy/decyzje-k1.test.ts` (nowy), `.github/workflows/planowanie.yml`.
- Kryterium ukończenia: **etap 1:** testy: trzy rozpoznawane formy → sekcja z dosłownym cytatem i treścią propozycji; forma nierozpoznana → komentarz i `brief-decyzje`; E7 → K2 ze wszystkimi polami szablonu; „Rdzeń” i CI zielone. **Etap 2:** przebieg z `main` na zadaniu testowym od `brief-decyzje` (odpowiedź właściciela „1 OK”) do `plan-w-toku` i drugi z formą nierozpoznaną → komentarz z prośbą o doprecyzowanie (linki w komentarzu zadania).
- Weryfikacja: `pnpm verify:fast`; linki do przebiegów w komentarzu zadania.
- Etap 2 (D13): dwa przebiegi E4 z `main` na zadaniu testowym; zmienna: RDZEN_PLANOWANIE
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T21
- Sekwencyjne: tak (ten sam workflow)

### T23 – Pętla E5–E6: planista w Actions, rundy, eskalacja
- Opis: Workflow uruchamia planistę jako sesję bezgłową Claude Code w trybie tylko do odczytu (`--permission-mode plan`, skill `napisz-plan` w trybie automatycznym, wejście z §4 E5) na subskrypcji (`CLAUDE_CODE_OAUTH_TOKEN`) w jobie z grupą `concurrency` `claude-subskrypcja` — **tylko gdy slot jest wolny** (API Actions: brak przebiegów w toku i w kolejce w tej grupie, założenie 13); przy zajętym slocie nic nie wysyła i ponawia przy kolejnym przebiegu `schedule`. Wynik zapisuje tokenem aplikacji jako `plan-<nazwa>.md` z podniesioną wersją, wysyła sygnał recenzji planu (T21) i po raporcie `decyzjaPoRundzie` wybiera E5 (poprawki), E7 albo K3 + `plan-eskalacja`. Komentarz „Runda N/<limit>”. Limit czasu planisty z adaptera, jedno ponowienie, potem `proces-blad`.
- Pliki: `.github/workflows/planowanie.yml`, `rdzen/skrypty/planowanie.mjs`, `rdzen/skrypty/slot-claude.mjs` + `.d.mts` (nowe), `rdzen/testy/slot-claude.test.ts` (nowy), `rdzen/testy/planowanie.test.ts`.
- Kryterium ukończenia: **etap 1:** testy: slot zajęty (przebieg w toku lub w kolejce) → brak wysyłki; gotowy → E7; poprawki → E5 z N+1; limit / oscylacja / brak postępu → K3 i `plan-eskalacja`; przekroczony czas → ponowienie, potem `proces-blad`; „Rdzeń” i CI zielone. **Etap 2:** przebieg z `main` na zadaniu testowym w `plan-w-toku` zapisuje plan w PR (autor commita = aplikacja), publikuje komentarz „Runda 1/3” i komentarz z markerem `rdzen:recenzja typ=plan runda=1`; przebieg przy zajętym slocie (trwający przebieg w grupie `claude-subskrypcja`) nic nie wysyła (linki w komentarzu zadania).
- Weryfikacja: `pnpm verify:fast`; linki do przebiegów i PR testowego w komentarzu zadania.
- Etap 2 (D13): dwa przebiegi E5 z `main` (slot wolny, slot zajęty); zmienna: RDZEN_PLANOWANIE
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T21, T22
- Sekwencyjne: tak (ten sam workflow)

### T24 – E8: zadania w Linear z zaakceptowanego planu (ścisły słownik wykonawców)
- Opis: `rdzen/skrypty/zadania-z-planu.mjs` parsuje sekcję „Zadania” planu (nagłówki `### T<n> – <tytuł>`, pola Opis, Kryterium ukończenia, Ścieżka, **Wykonawca**, Etap 2 (D13), Zależy od, Sekwencyjne) i wykrywa cykle. Pole „Wykonawca” walidowane **ściśle według słownika wykonawców z `rdzen/etapy/katalog.md`** (czytanego z pliku, nie wpisanego w kod): dokładnie jedna etykieta główna z czterech (`agent:claude`, `agent:cursor`, `wykonawca:wlasciciel`, `wykonawca:orkiestrator`), opcjonalnie `· wspólnie z:` i lista etykiet z tego samego słownika; każda inna postać (wartość nierozpoznana, tekst swobodny, nawiasy, brak pola, dwie etykiety główne) → twardy błąd walidatora z numerem zadania i cytatem pola, bez tworzenia jakiegokolwiek zadania. Etap ścieżki spoza katalogu → ten sam twardy błąd. Workflow po `plan-zaakceptowany` ważnym według `bramaWazna` sprawdza scalenie PR planu do `main` (inaczej komentarz z prośbą o scalenie), tworzy zadania z etykietami `sciezka:<pierwszy etap>` i pełną ścieżką w opisie, dokładnie jedną etykietą wykonawcy (etykieta główna; `wykonawca:wlasciciel` / `wykonawca:orkiestrator` zakłada, jeśli ich brak), linią „Współwykonawcy: …” w opisie, etykietą `etap-2-main` i treścią pola „Etap 2 (D13)” w opisie (jeśli pole jest), `sekwencyjne`, relacjami „blokuje” i rodzicem = zadanie briefu; pomija istniejące (po identyfikatorze T i rodzicu) i ustawia `zadania-utworzone`. Skill `napisz-plan` dostaje opis obu pól z odesłaniem do słownika w katalogu etapów.
- Pliki: `rdzen/skrypty/zadania-z-planu.mjs` + `.d.mts` (nowe), `rdzen/testy/zadania-z-planu.test.ts` (nowy, syntetyczny plan z 5 zadaniami i wariantami błędnymi), `rdzen/skrypty/planowanie.mjs`, `.github/workflows/planowanie.yml`, `rdzen/skille/napisz-plan/SKILL.md` (+ kopia).
- Kryterium ukończenia: **etap 1:** test syntetyczny: 5 zadań, każde z inną postacią poprawnego pola (cztery etykiety główne, w tym jedna z `· wspólnie z:` dwiema etykietami) → po jednej etykiecie wykonawcy na zadanie i poprawne linie „Współwykonawcy”; zadanie z polem „Etap 2 (D13)” → etykieta `etap-2-main`; warianty błędne, każdy osobno → błąd z numerem zadania i zero utworzonych zadań: imię osoby zamiast etykiety (wartość spoza słownika), samo „orkiestrator” bez prefiksu `wykonawca:`, etykieta z dopiskiem w nawiasie (np. „(plik)”), dwie etykiety główne, brak pola, nieznany etap ścieżki, cykl (lista zadań w cyklu); jednorazowy dowód w opisie PR: wynik parsera na `docs/plany/plan-rdzen-workflow.md` (liczba zadań, brak cykli, zero błędów pola „Wykonawca”); „Rdzeń” i CI zielone. **Etap 2:** na zadaniu testowym z `plan-zaakceptowany` przebieg z `main` tworzy zadania z syntetycznego planu z etykietami jak w teście; drugi przebieg nie tworzy duplikatów (linki w komentarzu zadania).
- Weryfikacja: `pnpm verify:fast`; linki do przebiegów w komentarzu zadania.
- Etap 2 (D13): dwa przebiegi E8 z `main` na zadaniu testowym; zmienna: RDZEN_PLANOWANIE
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T23
- Sekwencyjne: tak (ten sam workflow)

### T25 – Rutyna recenzenta Grok Bota (marker `rdzen:recenzja`) i kontrakt w procedurze
- Opis: Dwie części jednego zadania. (a) Plik: §8 `rdzen/procedury/proces-planowania.md` opisuje podział od F1: tabela „krok E1–E8 → wykonawca (workflow / Grok Bot / człowiek) → wejście → wyjście”, sygnał recenzji z markerem i wejście `raport-recenzji` (T21), komenda `nowy-brief` (T20), zakaz zmian etykiet stanu, komentarzy K1–K3 i commitów przez Grok Bota (założenie 4). (b) Operacja orkiestratora (poza repozytorium): instrukcja Grok Bota tylko odsyła do §8 (`docs/AGENCI.md` › „Gdzie co żyje”) i dostaje **rutynę na komentarz z markerem `rdzen:recenzja`**: świeża sesja tylko do odczytu, skill `recenzja-briefu` / `recenzja-planu` na plikach z wejścia sygnału, raport oddany jako `workflow_dispatch` `akcja=raport-recenzji` przez konektor GitHub (kontrakt sprawdzony w T21). Test end-to-end z reakcją Grok Bota jest wyłącznie tutaj.
- Pliki: `rdzen/procedury/proces-planowania.md` (+ kopia), instrukcja i rutyna Grok Bota (poza repo).
- Kryterium ukończenia: §8 ma tabelę dla E1–E8; werdykt `odbior` w PR; po scaleniu: komentarz orkiestratora z opisem rutyny (wyzwalacz, wejście, wyjście) w zadaniu; zadanie testowe przechodzi od `nowy-brief` do `plan-do-akceptacji` albo `plan-eskalacja` z recenzjami wyzwolonymi przez workflow i wykonanymi przez Grok Bota bez ręcznych wywołań (w historii zadania raporty z wejścia `workflow_dispatch` wywołanego przez rutynę; link w komentarzu zadania).
- Weryfikacja: przegląd właściciela; historia zadania testowego.
- Etap 2 (D13): przebieg end-to-end z `main` na zadaniu testowym z rutyną Grok Bota; zmienna: RDZEN_PLANOWANIE
- Ścieżka: dokumentacja → odbior → przeglad-wlasciciela
- Wykonawca: `agent:claude` · wspólnie z: `wykonawca:orkiestrator`
- Zależy od: T20, T21, T22, T23
- Sekwencyjne: tak (procedura planowania)

### T26 – Job Cursor CLI w `claude-code.yml`: fallback i zadania `agent:cursor`
- Opis: E3.5, D6, D12. Prompt wykonawcy z pliku `plik_promptu_wykonawcy` (krok „Parametry z adaptera”, T12) używany przez oba joby. Grupa `concurrency` `claude-subskrypcja` przeniesiona z poziomu workflowu na job `claude` (żeby nie kolejkowała Cursora); job `cursor` ma grupę `cursor-cli-<numer issue>`. Job `claude` wystawia wyjście `limit` (krok z `rdzen/skrypty/claude-limit-signal.mjs`, który rozpoznaje limit przez `rdzen/skrypty/claude-limit.mjs`). Job `cursor` działa tylko przy zmiennej repozytorium `RDZEN_CURSOR_JOB == 'on'` (domyślnie wyłączony, D13) i startuje w dwóch przypadkach: (a) **fallback** — `needs: claude` z warunkiem `always() && needs.claude.outputs.limit == 'true'`, zadanie bez `trudność:wysoka`, `vars.CURSOR_FALLBACK != 'off'`, model `wykonawca_fallback` (Claude); (b) **dyspozycja** — issue dostało `agent:cursor` od aplikacji „orkiestrator” (`github.event.sender.login == vars.ORKIESTRATOR_APP_LOGIN`), model `wykonawca_cursor`. Cursor CLI: `agent -p --model <model>`, ten sam prompt, gałąź z prefiksem `galaz_zadania_prefiks` z adaptera, push i `gh pr create` według `.github/pull_request_template.md` **tokenem aplikacji „orkiestrator”** (żeby wstały `ci.yml`, `pr-body.yml`, `agent-labels.yml`, `rdzen.yml`), sekcja „## Agent” = Cursor CLI + model. Zadanie z `trudność:wysoka` przy limicie zostaje z `limit-claude` i komentarzem „czeka na reset limitu”. Nowy wyzwalacz `workflow_dispatch` (tylko dla issue z etykietą `test-brama`) z wejściami: `symuluj_limit` (job `claude` pomija akcję, wystawia `limit=true` i kończy się porażką — test prawdziwej ścieżki porażki) oraz `etykieta_testowa` (job `etykieta-testowa` nakłada tokenem aplikacji „orkiestrator” etykietę `agent:cursor` na wskazane issue testowe — prawdziwe zdarzenie `labeled` od aplikacji bez czekania na `realizacja.yml` z T29). `docs/AGENCI.md` › „Wybór Claude albo Cursor”: wiersze o limicie zgodnie z E3.5, wyjątek właściciela na model Claude w Cursor CLI (E3.5), job Cursor CLI dla `agent:cursor` (D12).
- Pliki: `.github/workflows/claude-code.yml`, `rdzen/skrypty/claude-limit-signal.mjs`, `rdzen/testy/claude-limit-signal.test.ts`, `docs/AGENCI.md`.
- Kryterium ukończenia: **etap 1 (przed scaleniem):** test wyjścia `limit` przechodzi; test warunków jobów na treści workflowu (job `cursor` wymaga `RDZEN_CURSOR_JOB == 'on'`; fallback wymaga `always()` i `limit == 'true'`; `workflow_dispatch` odrzuca issue bez `test-brama`); „Rdzeń” (w tym `actionlint` i `sprawdz-odwolania`) i CI zielone; przy wyłączonej zmiennej zachowanie joba `claude` bez zmian (te same kroki i wejścia akcji poza przeniesieniem `concurrency` i wyjściem `limit`). **Etap 2 (po scaleniu, `RDZEN_CURSOR_JOB=on`):** przebieg z `symuluj_limit` z `main`: job `claude` czerwony, job `cursor` startuje i otwiera PR (autor = aplikacja), na którym przechodzą te same kontrole co przy Claude Code („Aplikacja”, „Baza danych”, „Opis PR”, „Etykiety”, „Rdzeń”), a PR dostaje `agent:cursor` i `model:*` — kryterium sukcesu „zadania Cursora przechodzą te same kontrole CI”; ten sam przebieg na issue z `trudność:wysoka` nie uruchamia joba `cursor`; przebieg z `etykieta_testowa` nakłada `agent:cursor` tokenem aplikacji, co uruchamia job `cursor` z `grok-4.7` i kończy się PR (linki w komentarzu zadania).
- Weryfikacja: `pnpm verify:fast`; linki do przebiegów i PR testowych w komentarzu zadania.
- Etap 2 (D13): trzy przebiegi `claude-code.yml` z `main` (`symuluj_limit`, `symuluj_limit` z `trudność:wysoka`, `etykieta_testowa`); zmienna: RDZEN_CURSOR_JOB
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T11, T17
- Sekwencyjne: tak (`claude-code.yml` zmienia też T29; `docs/AGENCI.md` — T27)

### T27 – Recenzja kodu w CI: Cursor CLI w `--mode=ask`
- Opis: E3.6, D4, D8. Nowy workflow `.github/workflows/recenzja-kodu.yml` na `pull_request` (`opened`, `ready_for_review`, `synchronize`; bez draftów i gałęzi `bot/`, `dependabot/`; `concurrency` na PR z `cancel-in-progress: true`). Rodzina autora ustalana bez czekania na etykietę: z sekcji „## Agent” opisu PR i gałęzi funkcją `labelsFor` z `rdzen/skrypty/agent-labels.mjs` (przeniesiony w T12) (ta sama logika co `agent-labels.yml`); brak rozpoznanej rodziny → komentarz „brak sekcji ## Agent, recenzja pominięta” (bez porażki). Model z `recenzent_kodu_ci` (tylko pula Cursora); `agent -p --mode=ask` z poleceniem: przeczytaj `.claude/agents/reviewer.md` (kopia z `rdzen/agenci/`, T12) i oceń `git diff origin/main...HEAD`. Wynik jako jeden komentarz PR aktualizowany przy kolejnym pushu. Kontrola informacyjna w F1 (D4): job pada tylko przy błędzie technicznym. `docs/AGENCI.md` › „Poza składem”: recenzja CI to krok workflowu, nie nowy agent.
- Pliki: `.github/workflows/recenzja-kodu.yml` (nowy, na liście manifestu z T12), `rdzen/skrypty/model-recenzenta.mjs` + `.d.mts` (nowe), `rdzen/testy/model-recenzenta.test.ts` (nowy), `docs/AGENCI.md`.
- Kryterium ukończenia: test wyboru modelu (claude → `grok-4.7`; grok → `composer-2.5`; composer → `grok-4.7`; brak rodziny → pominięcie) przechodzi; na testowym PR komentarz recenzji z nazwą modelu pojawia się przy otwarciu (bez czekania na etykietę), a drugi push go aktualizuje zamiast dodać nowy (`pull_request` uruchamia nowy plik workflowu już z gałęzi PR, więc reguła D13 nie dotyczy).
- Weryfikacja: `pnpm verify:fast`; link do PR testowego.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T11, T17
- Sekwencyjne: tak (`docs/AGENCI.md` — T26)

### T28 – Zrzuty Playwright z podglądu PR na Vercelu (bez dostępu kodu PR do sekretu)
- Opis: E3.8. `.github/workflows/ui-screenshots.yml` dostaje job na `deployment_status` (stan `success`, środowisko podglądu). Bezpieczeństwo: job robi checkout **`main`** i stamtąd bierze `playwright.config.ts`, `e2e/` i `scripts/changed-screens.mjs`; z PR bierze tylko listę zmienionych plików z API (`gh api repos/{repo}/commits/{sha}/pulls` → numer PR → `gh api …/pulls/{nr}/files`); uprawnienia joba: `contents: read`, `pull-requests: read`; sekret `VERCEL_AUTOMATION_BYPASS_SECRET` tylko w kroku Playwright. Komentarz w PR z listą zrzutów robi osobny job bez sekretów (`pull-requests: write`) na podstawie artefaktu. `playwright.config.ts` (zmiana przez PR na `main`): przy zmiennej `UI_BASE_URL` bez `webServer` i z nagłówkami `x-vercel-protection-bypass` oraz `x-vercel-set-bypass-cookie`; bez zmiennej działa jak dziś (`pnpm ui:shots`). Nowy job działa tylko przy zmiennej repozytorium `RDZEN_ZRZUTY_PODGLAD == 'on'` (domyślnie wyłączony, D13): konfiguracja Playwright czytana z `main` istnieje tam dopiero po scaleniu. Pierwszy krok zadania: potwierdzić na jednym PR, że Vercel wysyła `deployment_status`; jeśli nie — zostaje job lokalny, a zadanie wraca z opisem do właściciela.
- Pliki: `.github/workflows/ui-screenshots.yml`, `playwright.config.ts`, `e2e/screenshots.mjs` (tylko jeśli trzeba podać bazowy adres).
- Kryterium ukończenia: **etap 1 (przed scaleniem):** `pnpm ui:shots` lokalnie działa bez zmian; walidacja `actionlint` i „Rdzeń” zielone; przy wyłączonej zmiennej job jest pomijany. **Etap 2 (po scaleniu, zmienna `on`):** na PR zmieniającym `src/` przebieg z `deployment_status` tworzy artefakt z co najmniej dwoma PNG (`/ui-preview` jasny i ciemny) z adresu podglądu (host w logu) i komentarz w PR z osobnego joba; log pokazuje checkout `main` dla konfiguracji; PR testowy zmieniający `playwright.config.ts` nie zmienia konfiguracji użytej w tym jobie. Linki w komentarzu zadania przed jego zamknięciem.
- Weryfikacja: linki do przebiegów w komentarzu zadania; zrzuty ocenione przez właściciela.
- Etap 2 (D13): przebieg `deployment_status` na PR testowym zmieniającym `src/` i na PR zmieniającym `playwright.config.ts`; zmienna: RDZEN_ZRZUTY_PODGLAD
- Ścieżka: implementacja → testy → recenzja-kodu → recenzja-designu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T11
- Sekwencyjne: nie

### T29 – Wyzwalanie realizacji z Linear według ścieżki i wykonawcy (z `allowed_bots`)
- Opis: Brief: „orkiestrator pobiera zadania z Linear i zleca je przez GitHub Actions”, „ścieżkę przypisuje planista… orkiestrator tylko ją wykonuje”, „maksymalnie 2–3 równolegle”; E3.2. Nowy workflow `.github/workflows/realizacja.yml` (`schedule` + `workflow_dispatch`; działa tylko przy zmiennej repozytorium `RDZEN_REALIZACJA == 'on'`, domyślnie wyłączony, D13): dla zadań-dzieci briefu z `zadania-utworzone` wybiera gotowe (blokujące zadania Done), w kolejności planu, najwyżej `limit_rownoleglych_zadan` zadań agentów w toku, i stosuje dyspozycję według etykiety wykonawcy i ścieżki z E8 (T24): `agent:claude` → przy wolnym slocie Claude (`slot-claude.mjs` z T23) issue GitHub `<nr> <slug>` z `agent:claude` (i `trudność:wysoka`, gdy jest w Linear); przy zajętym slocie: z `trudność:wysoka` czeka, inne → `agent:cursor` (reguła `docs/AGENCI.md`) z komentarzem powodu; `agent:cursor` → issue z `agent:cursor` (job z T26); `wykonawca:wlasciciel` → komentarz aplikacji do właściciela z kryterium, bez issue; `wykonawca:orkiestrator` → komentarz z markerem `rdzen:zadanie-orkiestratora` dla Grok Bota; ścieżka z `recenzja-designu` → treść issue wymaga zrzutów z podglądu (T28) i oceny właściciela; etykieta `etap-2-main` → treść issue każe użyć `Part of <klucz>-<nr>` i sekcji „## Etap 2 (D13)”. Issue i etykiety zakłada token aplikacji „orkiestrator”.
  Zmiany w `claude-code.yml` (job `claude`): (1) warunek `if` przyjmuje `issues.labeled` z `agent:claude` także od `vars.ORKIESTRATOR_APP_LOGIN` (obok nadawcy typu `User`; inne zdarzenia od botów dalej odcięte); (2) **wejście akcji `allowed_bots: ${{ vars.ORKIESTRATOR_APP_LOGIN }}`** — jawny login jednej aplikacji (akcja porównuje loginy bez sufiksu `[bot]` i bez rozróżniania wielkości liter), nigdy `*`; krok przed akcją kończy job błędem, gdy zmienna jest pusta albo zawiera `*` lub przecinek; bez `allowed_bots` akcja kończy przebieg błędem „Workflow initiated by non-human actor … Add bot to allowed_bots list”; (3) uwaga z `docs/security.md` akcji: przy ustawionym `allowed_bots` token nie trafia do `.git/config`, a git bierze go z pomocnika poświadczeń czytającego `GH_TOKEN` — kroki po akcji w jobie `claude` nie używają `git push` / `git fetch` na `origin` (dziś: tylko `gh` z `GH_TOKEN` w kroku „Limit subskrypcji”), a każdy taki krok dodany później musi sam ustawić poświadczenia; test na treści workflowu to pilnuje; (4) `rdzen/skrypty/claude-limit-signal.mjs` rozpoznaje błąd autoryzacji aktora (komunikat „non-human actor” / „allowed_bots” w pliku wykonania albo w logu kroku) jako osobny przypadek: wyjście `limit=false`, `blad=autoryzacja-aktora`, komentarz „błąd konfiguracji `allowed_bots`, to nie limit” i brak etykiety `limit-claude` — więc błąd konfiguracji nie wchodzi w gałąź fallbacku z T26. Dodatkowo kontrola dokumentacji akcji: issue założone przez aplikację ma autora-bota, a akcja przy autorze bez prawa zapisu może blokować polecenia uruchamiające kod repozytorium (`restrict_untrusted_prs`); etap 2 sprawdza, że wykonawca uruchomił `polecenia_weryfikacji.szybka` — jeśli log pokazuje blokadę, zadanie ustawia `restrict_untrusted_prs: "false"` wyłącznie dla przebiegu z `issues.labeled` od loginu aplikacji (warunek w kroku) i opisuje to w `docs/AGENCI.md`.
- Pliki: `.github/workflows/realizacja.yml` (nowy), `.github/workflows/claude-code.yml` (warunek `if`, `allowed_bots`, krok walidacji loginu), `rdzen/skrypty/realizacja.mjs` + `.d.mts` (nowe), `rdzen/testy/realizacja.test.ts` (nowy), `rdzen/skrypty/claude-limit-signal.mjs`, `rdzen/testy/claude-limit-signal.test.ts`, `rdzen/testy/claude-code-workflow.test.ts` (nowy, testy na treści workflowu), `rdzen/procedury/proces-realizacji.md` (+ kopia), `docs/AGENCI.md`, `docs/adapter-rdzenia.json` (jeśli potrzebne nowe pola).
- Kryterium ukończenia: **etap 1 (przed scaleniem):** testy dyspozycji: po jednym przypadku dla każdej z czterech etykiet wykonawcy, dla ścieżki z `recenzja-designu` i dla `etap-2-main`; slot zajęty + `trudność:wysoka` → czeka; slot zajęty bez niej → `agent:cursor`; 3 gotowe zadania przy limicie 2 → 2; niescalona zależność → pominięte; drugie uruchomienie bez duplikatów; przełącznik wyłączony → brak wywołań; test `claude-limit-signal`: plik wykonania z komunikatem „Workflow initiated by non-human actor: orkiestrator (type: Bot). Add bot to allowed_bots list…” → `limit=false`, `blad=autoryzacja-aktora`, bez `limit-claude`; komunikat limitu subskrypcji → `limit=true` jak dziś; test na treści `claude-code.yml`: `allowed_bots` równe wyrażeniu ze zmienną (nie `*`), krok walidacji loginu przed akcją, brak `git push` / `git fetch` po akcji w jobie `claude`; „Rdzeń” i CI zielone. **Etap 2 (po scaleniu, `RDZEN_REALIZACJA=on`):** przebieg `realizacja.yml` z `main` na zadaniach testowych zakłada issue z `agent:claude` tokenem aplikacji; wyzwolony nim przebieg `claude-code.yml` **przechodzi krok akcji** (log: „Actor … is in allowed_bots list”, brak błędu „non-human actor”), wykonawca uruchamia `polecenia_weryfikacji.szybka` bez blokady i przebieg kończy się PR z zielonymi kontrolami; jednorazowy przebieg kontrolny z pustym `allowed_bots` (zmienna testowa ustawiona przez właściciela tylko na czas testu, potem przywrócona) kończy się na kroku walidacji albo błędem aktora i ustawia `blad=autoryzacja-aktora`, **nie** `limit=true` — job `cursor` nie startuje i nie ma `limit-claude`; przebieg dla `agent:cursor`, `wykonawca:wlasciciel` i `wykonawca:orkiestrator` daje odpowiednio issue z `agent:cursor` (job z T26), komentarz do właściciela i komentarz z markerem (linki w komentarzu zadania).
- Weryfikacja: `pnpm verify:fast`; linki do przebiegów i PR w komentarzu zadania.
- Etap 2 (D13): przebiegi `realizacja.yml` i wyzwolonych nimi `claude-code.yml` z `main` (ścieżka Claude z `allowed_bots`, przebieg kontrolny bez `allowed_bots`, pozostałe trzy etykiety); zmienna: RDZEN_REALIZACJA
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T11, T18, T23, T24, T26
- Sekwencyjne: tak (adapter, `proces-realizacji.md`, `claude-code.yml`)

### T30 – ZIP-y skilli fazy czatu przy tagu rdzenia
- Opis: E3.9. Nowy workflow `.github/workflows/rdzen-skille-zip.yml` na `push` tagów `rdzen-v*`: dla każdej nazwy z `skille_fazy_czatu` skryptem `rdzen/skrypty/pakuj-skille.mjs` (nowy, z testem `rdzen/testy/pakuj-skille.test.ts`) pakuje `rdzen/skille/<nazwa>/` do `<nazwa>.zip` (folder skilla w korzeniu archiwum) jako artefakt; krok sprawdza `unzip -l` i zgodność `SKILL.md` ze źródłem. `rdzen/README.md`: instrukcja ręcznego wgrania na claude.ai i informacja, że tylko te skille są na koncie.
- Pliki: `.github/workflows/rdzen-skille-zip.yml` (nowy), `rdzen/skrypty/pakuj-skille.mjs` + `.d.mts` (nowe), `rdzen/testy/pakuj-skille.test.ts` (nowy), `rdzen/README.md`.
- Kryterium ukończenia: **etap 1:** `actionlint` i „Rdzeń” zielone; test skryptu pakowania na katalogu syntetycznym (archiwum z folderem skilla w korzeniu). **Etap 2 (po scaleniu):** tag `rdzen-v0.1.0` (zakłada właściciel po scaleniu) daje artefakt z `przygotuj-brief.zip` zawierającym `przygotuj-brief/SKILL.md` identyczny ze źródłem.
- Weryfikacja: link do przebiegu w komentarzu zadania.
- Etap 2 (D13): przebieg na tagu `rdzen-v0.1.0` założonym na `main`; zmienna: brak (wyzwalacz tylko na tag)
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T12, T13
- Sekwencyjne: nie

### T31 – Metryki kryteriów sukcesu
- Opis: E3.7 i brief („trzy liczby z raportów orkiestratora”). Ścieżka danych: krok `node rdzen/skrypty/linear-zdarzenia.mjs > zdarzenia.json` (`LINEAR_API_KEY`, tylko odczyt; komentarze, zmiany etykiet stanu i bram, komentarze workflowu „Runda N/…” i K3) oraz `gh pr list --state all --json number,author,commits,reviews,mergedAt,headRefName,body,labels > prs.json`; `rdzen/skrypty/metryki.mjs` (bez sieci) liczy z tych plików: rundy recenzji planu na brief, liczbę eskalacji, odsetek z pierwszych 10 PR (założenie 11) scalonych bez commitów i bez recenzji `CHANGES_REQUESTED` od loginu właściciela (z podziałem `agent:claude` / `agent:cursor`), czas Pascala na funkcję i osobno czas obsługi (założenie 10) z porównaniem z progami (70%, próg z T9). `.github/workflows/agent-metrics.yml` dostaje oba kroki i sekcję w podsumowaniu przebiegu; nowe kroki działają tylko przy zmiennej repozytorium `RDZEN_METRYKI == 'on'` (domyślnie wyłączone, D13), więc istniejące przebiegi metryk nie zmieniają się przed etapem 2.
- Pliki: `rdzen/skrypty/linear-zdarzenia.mjs`, `rdzen/skrypty/metryki.mjs` + `.d.mts` (nowe), `rdzen/testy/metryki.test.ts` (nowy, dane syntetyczne), `.github/workflows/agent-metrics.yml`.
- Kryterium ukończenia: **etap 1:** testy na danych syntetycznych liczą każdą metrykę (PR z commitem właściciela = „z poprawką”; sesje czasu według założenia 10); „Rdzeń” i CI zielone. **Etap 2 (po scaleniu, zmienna `on`):** przebieg ręczny `agent-metrics.yml` z `main` pokazuje sekcję z wartościami pięciu liczb i progami (link w komentarzu zadania).
- Weryfikacja: `pnpm verify:fast`; link do przebiegu w komentarzu zadania.
- Etap 2 (D13): przebieg ręczny `agent-metrics.yml` z `main`; zmienna: RDZEN_METRYKI
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T6, T23, T26
- Sekwencyjne: nie

### T32 – Pilot F1: druga funkcja Avero przez automat
- Opis: Druga funkcja web Avero (P3) przechodzi planowanie przez `planowanie.yml` (komenda `nowy-brief`, recenzje Grok Bota) i realizację przez `realizacja.yml` + `claude-code.yml` z recenzją CI i zrzutami z podglądu. Orkiestrator zbiera metryki z T31 i odstępstwa w `docs/plany/pilot-f1-raport.md` (PR tokenem aplikacji przez workflow albo PR dokumentacyjny agenta).
- Pliki: artefakty planowania pilota w `docs/plany/` (przez workflow), `docs/plany/pilot-f1-raport.md` (nowy).
- Kryterium ukończenia: zadanie pilota dochodzi do `zadania-utworzone` bez `plan-eskalacja`, wszystkie etykiety stanu po `brief` ustawione przez aplikację, bramy przez Pascala (historia Linear); raport zawiera wartości metryk z T31 i porównanie z progami E3.7.
- Weryfikacja: historia zadania; raport.
- Ścieżka: pilotaz → przeglad-wlasciciela
- Wykonawca: `wykonawca:orkiestrator` · wspólnie z: `wykonawca:wlasciciel`
- Zależy od: T15, T25, T27, T28, T29, T31
- Sekwencyjne: nie

### T33 – Brama F1 → F2: nazwa drugiego projektu
- Opis: E3.7. Pascal decyduje na podstawie raportu T32, podaje nazwę i repozytorium drugiego projektu, jego zespół Linear i typ (web/mobile/inne — etapy UI są opcjonalne).
- Pliki: —
- Kryterium ukończenia: komentarz Pascala w zadaniu T33 z nazwą drugiego projektu, repozytorium, zespołem Linear i decyzją „start F2” (albo stop z powodem).
- Weryfikacja: komentarz.
- Ścieżka: przeglad-wlasciciela
- Wykonawca: `wykonawca:wlasciciel`
- Zależy od: T32
- Sekwencyjne: nie


### Faza F2 — osobne repozytorium rdzenia i drugi projekt

### T34 – Repozytorium rdzenia i dostęp (krok ręczny)
- Opis: D5. Pascal zakłada prywatne repozytorium rdzenia, instaluje w nim aplikację „orkiestrator” (odczyt zawartości dla Copiera w projektach; zapis dla PR), aplikację GitHub Claude oraz dostęp agentów Cursora (wykonawcy T35); włącza ochronę gałęzi głównej (PR + Code Owners `@Yamal7`).
- Pliki: —
- Kryterium ukończenia: komentarz z nazwą repozytorium, listą zainstalowanych aplikacji/dostępów i zrzutem reguły ochrony.
- Weryfikacja: komentarz.
- Ścieżka: konfiguracja-reczna → przeglad-wlasciciela
- Wykonawca: `wykonawca:wlasciciel`
- Zależy od: T33
- Sekwencyjne: nie

### T35 – Rdzeń jako szablon Copier (samowystarczalny, z workflowami)
- Opis: E3.4, D14. W repozytorium rdzenia: zawartość `rdzen/` z Avero jako szablon Copier. Szablon generuje **wszystko, od czego zależą workflowy rdzenia** (lista z `rdzen/manifest.json`, T12): skille rdzenia w `.claude/skills/`, `docs/procedury/proces-planowania.md` i `proces-realizacji.md`, katalog etapów, `rdzen/skrypty/` i `rdzen/testy/` (w tym `claude-labels`, `claude-dispatch`, `claude-limit`, `claude-limit-signal`, `agent-labels`, `apply-agent-labels`, `pr-body-check`, `adapter`, `sprawdz-*`), definicje subagentów `.claude/agents/{wykonawca,reviewer,odbior}.md` i `.github/pull_request_template.md` (pliki `.jinja` z podstawieniami `{{ zespol_klucz }}`, `{{ polecenie_szybkie }}`, `{{ polecenie_pelne }}`) oraz **osiem workflowów rdzenia** z manifestu (`claude-code.yml`, `pr-body.yml`, `agent-labels.yml`, `rdzen.yml`, `planowanie.yml`, `recenzja-kodu.yml`, `realizacja.yml`, `rdzen-aktualizacja.yml`) kopiowanych dosłownie (bez sufiksu `.jinja`, więc wyrażenia `${{ … }}` Actions i `{{description}}` akcji zostają nietknięte). Parametry projektu workflowy czytają w czasie przebiegu z `docs/adapter-rdzenia.json` (krok „Parametry z adaptera”), więc `copier.yml` pyta tylko o wartości potrzebne plikom `.jinja` (klucz zespołu, polecenia weryfikacji) i zapisuje je w `.copier-answers.yml`; zgodność odpowiedzi z adapterem sprawdza `sprawdz-odwolania.mjs`. Workflow zrzutów i metryk zostaje projektowy; etap `recenzja-designu` jest opcjonalny. `README.md` szablonu ma listę kroków „Podłączenie projektu” (sekrety, zmienne w tym przełączniki `RDZEN_*` z D13, aplikacje, grupa etykiet `stan` i etykiety ze słownika wykonawców, wyzwalacz Grok Bota, plik adaptera z kluczami z T1). CI repozytorium rdzenia uruchamia `sprawdz.mjs` i testy; workflow ZIP z T30 przeniesiony tutaj (tagi `v*`). Tag `v1.0.0` = stan z Avero po F1.
- Pliki (repozytorium rdzenia): `copier.yml`, `template/…`, `template/docs/adapter-rdzenia.przyklad.json` (adapter przykładowy, neutralny), `.github/workflows/ci.yml`, `.github/workflows/skille-zip.yml`, `README.md` (wszystkie nowe).
- Kryterium ukończenia: (1) `copier copy --vcs-ref v1.0.0` do pustego katalogu z odpowiedziami Avero daje pliki identyczne z plikami rdzenia w Avero (lista z manifestu, w tym osiem workflowów, skrypty, subagenci, szablon PR) — `diff -r` pusty poza komentarzem „plik generowany”; (2) `copier copy` do **pustego repozytorium** z adapterem przykładowym, a następnie `node rdzen/skrypty/sprawdz-odwolania.mjs` (bez trybu pomijania brakujących workflowów) zwraca 0 — żaden workflow nie odwołuje się do nieistniejącego pliku, a `sprawdz-neutralnosc.mjs` nie znajduje słów z listy zakazanych Avero w wygenerowanych plikach poza adapterem; (3) CI rdzenia zielone; tag `v1.0.0` istnieje; README ma listę „Podłączenie projektu”.
- Weryfikacja: wyniki `diff -r` i `sprawdz-odwolania` w PR; przebieg CI.
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T34
- Sekwencyjne: nie

### T36 – Avero na Copierze
- Opis: W Avero `copier copy --vcs-ref v1.0.0` z odpowiedziami z adaptera tworzy `.copier-answers.yml` (wersja rdzenia, E3.4); usunięcie źródeł z `rdzen/skille/`, `rdzen/procedury/`, `rdzen/agenci/`, `rdzen/szablony/`, `rdzen/skrypty/rozloz.mjs` i kontroli kopii (zastępuje je Copier) oraz prototypu `rdzen-prototyp.yml`; pliki z manifestu w wersji z szablonu; `wersja_rdzenia` w adapterze zastąpiona odwołaniem do `.copier-answers.yml`. Prompt wykonawcy już jest plikiem adaptera (T12).
- Pliki: `.copier-answers.yml` (nowy), pliki z szablonu, usunięte źródła w `rdzen/`, `.github/workflows/rdzen-prototyp.yml` (usunięty), `docs/adapter-rdzenia.json`, `rdzen/README.md`.
- Kryterium ukończenia: `copier update --pretend` nie zgłasza zmian; `pnpm verify:fast` i kontrola „Rdzeń” (z `sprawdz-odwolania` bez trybu pomijania) zielone; po scaleniu przebieg `planowanie.yml` z `main` w trybie `dry-run` na zadaniu testowym zielony (link w komentarzu zadania).
- Weryfikacja: wynik `copier update --pretend` w PR; CI; link do przebiegu w komentarzu zadania.
- Etap 2 (D13): przebieg `planowanie.yml` z `main` w trybie `dry-run`; zmienna: RDZEN_PLANOWANIE
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T35
- Sekwencyjne: tak (zmienia `rdzen/`, adapter i workflowy)

### T37 – Zaplanowana aktualizacja rdzenia przez PR
- Opis: E3.4. Workflow `rdzen-aktualizacja.yml` (z szablonu; cotygodniowy `schedule` + `workflow_dispatch`): `pipx install copier==<przypięta wersja>`, `copier update --defaults` do najnowszego tagu repozytorium rdzenia (dostęp tokenem aplikacji „orkiestrator”), gałąź `bot/rdzen-aktualizacja` i PR przez `gh pr create` **tokenem aplikacji** (wstaje CI; wzorzec `linear-plan-sync.yml`), bez auto-merge; harmonogram działa tylko przy zmiennej repozytorium `RDZEN_AKTUALIZACJA == 'on'` (domyślnie wyłączony, D13). Konflikty Copiera zostają w PR jako znaczniki do decyzji Pascala.
- Pliki: `.github/workflows/rdzen-aktualizacja.yml` (z szablonu, dopracowany w repozytorium rdzenia i w Avero), `rdzen/README.md`.
- Kryterium ukończenia: **etap 1:** `actionlint` i „Rdzeń” zielone w repozytorium rdzenia i w Avero. **Etap 2 (po scaleniu w Avero, zmienna `on`):** po tagu `v1.0.1` z drobną zmianą w rdzeniu przebieg ręczny tworzy w Avero PR (autor = aplikacja) z tą zmianą i nowym `_commit` w `.copier-answers.yml`, na którym startuje CI; drugi przebieg bez nowego tagu nie tworzy PR (linki w komentarzu zadania).
- Weryfikacja: linki do przebiegów i PR w komentarzu zadania.
- Etap 2 (D13): dwa przebiegi ręczne `rdzen-aktualizacja.yml` z `main` w Avero; zmienna: RDZEN_AKTUALIZACJA
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T36
- Sekwencyjne: nie

### T38 – Konfiguracja drugiego projektu (kroki ręczne i operacje orkiestratora)
- Opis: Kroki z listy „Podłączenie projektu” (T35) dla projektu z T33 — jawnie poza plikami, żeby kryterium „zmiana wyłącznie adaptera” dotyczyło plików, a kroki konfiguracyjne były policzone i powtarzalne. Właściciel: instalacja aplikacji „orkiestrator”, aplikacji GitHub Claude i dostępu Cursora w repozytorium projektu; sekrety (`CLAUDE_CODE_OAUTH_TOKEN`, `CURSOR_API_KEY`, `ORKIESTRATOR_APP_ID`, `ORKIESTRATOR_APP_PRIVATE_KEY`, token Linear z T5 albo jego poświadczenia klienta, `LINEAR_API_KEY` tylko do odczytu) i zmienne (`ORKIESTRATOR_APP_LOGIN`, `CURSOR_FALLBACK`, przełączniki `RDZEN_*` z D13 — włączane po kolei według listy); dostęp aplikacji Linear do zespołu projektu; ochrona gałęzi głównej. Orkiestrator: grupa etykiet `stan`, cztery etykiety ze słownika wykonawców i `etap-2-main` w zespole Linear projektu; wpis projektu w wyzwalaczu Grok Bota.
- Pliki: —
- Kryterium ukończenia: komentarz z odhaczoną listą „Podłączenie projektu” (każdy krok z dowodem: nazwa sekretu/zmiennej bez wartości, zrzut lub wynik listy etykiet) i łącznym czasem kroków.
- Weryfikacja: komentarz.
- Ścieżka: konfiguracja-reczna → operacja-orkiestratora → przeglad-wlasciciela
- Wykonawca: `wykonawca:wlasciciel` · wspólnie z: `wykonawca:orkiestrator`
- Zależy od: T33, T35
- Sekwencyjne: nie

### T39 – Drugi projekt na rdzeniu po zmianie wyłącznie adaptera
- Opis: Kryterium sukcesu briefu. W repozytorium projektu z T33: `copier copy` rdzenia (wszystkie pliki z manifestu: workflowy, skrypty, subagenci, szablon PR, skille, procedury), własny `docs/adapter-rdzenia.json` (klucze z T1: m.in. `zespol_linear`, `galaz_zadania_prefiks`, `plik_promptu_wykonawcy`, `menedzer_pakietow`, `polecenia_weryfikacji`) i plik promptu wykonawcy (część adaptera), `AGENTS.md` projektu (jeśli go nie miał). Jeden brief tego projektu przechodzi cały proces planowania przez `planowanie.yml`, a co najmniej jedno zadanie realizacji przez `realizacja.yml`.
- Pliki (drugi projekt): `.copier-answers.yml`, pliki z szablonu, `docs/adapter-rdzenia.json`, plik promptu wykonawcy (nowe).
- Kryterium ukończenia: w PR podłączenia jedyne pliki spoza szablonu to adapter (JSON, prompt, ewentualnie `AGENTS.md`) i `.copier-answers.yml`; `copier update --pretend` nie zgłasza zmian; `node rdzen/skrypty/sprawdz-odwolania.mjs` i kontrola „Rdzeń” zielone w drugim projekcie (żaden workflow rdzenia nie odwołuje się do pliku spoza szablonu i adaptera); po scaleniu i włączeniu przełączników `RDZEN_*` brief dochodzi do `zadania-utworzone`, a co najmniej jedno zadanie kończy się PR (gałąź z prefiksem z adaptera tego projektu) przechodzącym kontrole projektu, „Opis PR”, „Etykiety” i „Rdzeń”, bez żadnej zmiany w plikach z szablonu (historia commitów); linki w komentarzu zadania.
- Weryfikacja: lista plików PR; historia zadania; link do PR zadania w komentarzu zadania.
- Etap 2 (D13): brief i zadanie drugiego projektu przez `planowanie.yml` i `realizacja.yml` z gałęzi domyślnej tego projektu; zmienna: RDZEN_PLANOWANIE, RDZEN_REALIZACJA
- Ścieżka: implementacja → testy → recenzja-kodu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:cursor`
- Zależy od: T37, T38
- Sekwencyjne: nie

## Pokrycie briefu i decyzji E3

| Wymaganie / decyzja | Zadania |
| --- | --- |
| Przebieg czat → brief → plan w pętli → akceptacja → realizacja w pętlach; niezależne zadania równolegle | T3, T7, T8, T19–T24, T29 |
| Planowanie uruchamiane komendą na końcu czatu, automatyczna recenzja planu | T7 (ręcznie), T20 (komenda `nowy-brief`), T21, T23 |
| Recenzja wyłapuje przytakiwanie; każde pytanie z propozycją | istniejące skille `recenzja-briefu`, `recenzja-planu` i reguła 9 (przeniesione w T12); K1–K3 z propozycjami w T21–T23 |
| Orkiestracja przez GitHub Actions; Grok Bot czat i raporty (E3.2) | T19–T25, T29 |
| Etapy z puli (katalog etapów) | T2; ścieżki i wykonawcy w E8: T24; wykonanie ścieżki: T29 |
| Podział rdzeń / adapter; rdzeń bez treści projektowych | T1, T2, T12, T13 |
| E3.1 fazy F0/F1/F2, `rdzen/` w Avero, kontrola CI | T2 (test w F0), T7–T9, T12, T13, T33 |
| E3.2 licznik rund, autor bramy, jedna etykieta stanu w kodzie | T6, T16, T18, T19, T23 |
| E3.3 aplikacja OAuth `actor=app`, `CODEOWNERS`, ochrona `main` | T5, T6, T14, T15, T19 (zakres: D9) |
| E3.4 Copier, `.copier-answers.yml`, PR z `copier update` | T34–T37 |
| E3.5 fallback Cursor CLI w tym samym workflow, model Claude, `trudność:wysoka` czeka | T10, T26, T29 |
| E3.6 recenzje briefu/planu przez Grok Bota, recenzja kodu w CI poza Claude, mapowanie sprawdzane skryptem | T17, T21, T25, T27 |
| E3.7 kryteria sukcesu z progami | T7, T9, T31, T32, T33 |
| E3.8 pilot web, zrzuty Playwright z podglądu, model-recenzent designu po pilotażu | T7, T28; etap `recenzja-designu` w T2 |
| E3.9 skille fazy czatu na claude.ai, ZIP przy tagu, `syncClaudeAiSkills: false` | T4, T30 |
| Wersjonowanie tagami | T30 (`rdzen-v*`), T35 (`v*`) |
| Ścieżkę przypisuje planista, recenzent sprawdza, Pascal akceptuje, orkiestrator wykonuje | T2 (katalog i słownik wykonawców), T24 (ścisła walidacja), T29 |
| Warunek końca: checklista, zero blokujących, maks. 3 rundy | T18, T23 |
| `proces-realizacji.md` spisany przed zmianą, wyzwalacz `zadania-utworzone` | T3 (przed T26, T29) |
| Te same kontrole CI dla Cursora i Claude Code | T11 (aplikacja dla PR), T12 (skrypty kontroli w rdzeniu), T26, T29 (`allowed_bots`) |
| Rdzeń działa w drugim projekcie po zmianie wyłącznie adaptera | T1 (klucze adaptera), T12 (samowystarczalny i neutralny rdzeń, D14), T13 (`sprawdz-odwolania` w „Rdzeń”), T35, T38, T39 |
| Dowód działania workflowów uruchamianych z `main` (D13) | reguła D13 w katalogu etapów (T2), T3, oraz zadania z polem „Etap 2 (D13)” |
| Maks. 2–3 zadania równolegle | T1 (`limit_rownoleglych_zadan`), T29, założenie 13 |

## Decyzje do akceptacji

Przy każdej decyzji: warianty, kompromis i **Propozycja** (do potwierdzenia albo zmiany przy akceptacji planu, E7).

- **D1 – Gdzie leżą źródła rdzenia do F2.** (A) Źródła w `rdzen/`, kopie w `.claude/skills/` i `docs/procedury/` generowane przez `rozloz.mjs` z kontrolą `--check` w CI. (B) Pliki zostają tam, gdzie są, a `rdzen/` ma tylko manifest ścieżek i nowe pliki. (A) dosłownie realizuje E3.1 i daje w F2 gotowy układ szablonu, kosztem jednokierunkowej kopii w jednym repo (nie jest to dystrybucja między projektami, którą w F2 przejmuje Copier). **Propozycja: A** (dlaczego: zgodne z E3.1, kontrola neutralności obejmuje jeden katalog).
- **D2 – Format i miejsce adaptera.** (A) `docs/adapter-rdzenia.json` z odnośnikiem w `AGENTS.md`. (B) Sekcja parametrów w `AGENTS.md`. **Propozycja: A** (dlaczego: skrypty czytają JSON bez parsowania markdownu, a `docs/` nie uruchamia wdrożenia Vercel).
- **D3 – Wyzwalacz workflowów planowania i realizacji.** (A) `schedule` + `workflow_dispatch` (Grok Bot przyspiesza po komendzie i po raporcie recenzji). (B) Webhook Linear przez własny przekaźnik do `repository_dispatch`. (C) Tylko ręczne uruchomienie. **Propozycja: A** z częstotliwością z P4 (dlaczego: bez nowej infrastruktury; workflow czyta stan z Linear, więc opóźnienie lub podwójne wywołanie nic nie psuje).
- **D4 – Status recenzji kodu w CI w F1.** (A) Informacyjna: komentarz w PR, bez blokowania. (B) Wymagana kontrola, która pada przy uwagach blokujących. **Propozycja: A** w F1, decyzja o B po pilocie F1 (dlaczego: najpierw trzeba zmierzyć szum uwag nowego recenzenta).
- **D5 – Repozytorium rdzenia w F2.** Nazwa `Yamal7/rdzen-workflow`, prywatne, dostęp projektów przez aplikację „orkiestrator” (bez osobnego PAT). **Propozycja: tak** (dlaczego: jedno poświadczenie automatu zamiast kolejnego tokenu).
- **D6 – Koszt fallbacku Cursor CLI z modelem Claude.** Model Claude w Cursorze idzie z ceny API (`docs/AGENCI.md`). **Propozycja:** decyzja na podstawie T10 — jeśli konto ma limit wydatków, ustawia go Pascal w T11 i `CURSOR_FALLBACK=on`; jeśli limitu nie ma albo model Claude jest niedostępny kluczem API, `CURSOR_FALLBACK=off` (zadania czekają na reset limitu Claude) do osobnej decyzji Pascala (dlaczego: E3.5 wybrało model Claude, a bez limitu koszt jest nieograniczony).
- **D7 – Grok Bot w Linear od F1.** Grok Bot działa na koncie Pascala, więc jego zmiany wyglądają jak zmiany właściciela. **Propozycja:** od F1 Grok Bot nie zmienia etykiet stanu, nie pisze K1–K3 i nie komentuje w wątkach K1; zakłada tylko zadanie briefu bez etykiety (T20); stan zmienia wyłącznie workflow tokenem aplikacji (dlaczego: inaczej sprawdzanie autora bramy z E3.2/E3.3 znów jest puste, a E4 nie odróżni odpowiedzi właściciela).
- **D8 – Recenzent CI według rodziny autora (pytanie W1 z rundy 1).** Warianty: (A) autor Claude → `grok-4.7`, autor Grok → `composer-2.5`, autor Composer → `grok-4.7` (tylko pula Cursora); (B) dla autorów Grok/Composer model spoza puli (cena API przy każdym pushu). **Propozycja: A**, model spoza puli tylko na żądanie właściciela dla konkretnego PR (dlaczego: zachowuje regułę „recenzent ≠ rodzina autora” i nie dokłada kosztu API; kosztem jest słabszy recenzent Composer dla PR Groka i zużycie puli wspólnej z botami — ograniczone przez `cancel-in-progress`).
- **D9 – Zakres `CODEOWNERS` (pytanie W2).** (A) Wąski: `/rdzen/`, `/docs/adapter-rdzenia.json`, `/.github/workflows/`, `/.github/CODEOWNERS` (obok `supabase/`), z „Rdzeń” jako wymaganą kontrolą (workflow bez filtra ścieżek, raportuje status na każdym PR — T13). (B) Szeroki: dodatkowo `/.claude/`, `/docs/procedury/`, `/AGENTS.md`, `/CLAUDE.md`. **Propozycja: A** (dlaczego: chroni to, co zmienia automat i bramy, a nie zatrzymuje każdego PR z dokumentacją na Pascalu — zgodnie z celem „minimalny udział Pascala”; kopie skilli i procedur i tak pilnuje `rozloz.mjs --check` w „Rdzeń”).
- **D10 – Wyzwalanie recenzentów i przekazanie raportu (pytanie W3).** Warianty: (A) workflow wyzwala recenzję komentarzem aplikacji z markerem; Grok Bot (tylko odczyt) oddaje raport jako wejście `workflow_dispatch` przez swój konektor GitHub; zapis pliku, decyzję i licznik robi workflow; wejście traktowane jako dane (walidacja stanu, rundy i formatu), bez żadnej władzy bramy. (B) Jak A, ale `workflow_dispatch` z osobnego konta maszynowego GitHub z uprawnieniem tylko Actions. (C) Recenzent piszący plik do repozytorium. **Propozycja: A** (dlaczego: recenzent zostaje tylko do odczytu, zapis robi orkiestrator jak w procedurze i E3.2; Grok Bot dziś działa w GitHub tylko przez konektor, więc wariant B wymaga nowego konta, a wywołanie `workflow_dispatch` nie przechodzi żadnej bramy — bramy są wyłącznie w historii Linear. Odrzucamy C, bo łamie zasadę 1 skilla `recenzja-planu`).
- **D11 – Poświadczenie dla PR, pushy i etykiet z workflowów (pytanie W4).** (A) Jedna aplikacja GitHub „orkiestrator” (Contents, Pull requests, Issues, Workflows, Actions) z tokenem z `actions/create-github-app-token`; `claude-code.yml` przyjmuje `labeled` także od jej loginu (warunek joba i wejście `allowed_bots` akcji z jawnym loginem — T29). (B) Fine-grained PAT Pascala. **Propozycja: A** (dlaczego: PR uruchamiają CI, a ich autorem nie jest Pascal, więc może je zatwierdzić jako Code Owner; nowa akcja jest oficjalna i przypięta do SHA).
- **D12 – Wykonanie zadań `agent:cursor` w F1.** (A) Job Cursor CLI w `claude-code.yml` na `grok-4.7` wyzwalany etykietą od aplikacji (T26). (B) Bez zmian: orkiestrator uruchamia agenta Cursor w chmurze ręcznie. **Propozycja: A** (dlaczego: realizuje E3.2 „role uruchamia workflow” także dla zadań, których aplikacja Claude nie może wykonać, i daje porównywalne metryki; model z puli zgodnie z `docs/AGENCI.md`).

- **D13 – Dowód działania workflowów uruchamianych tylko z gałęzi domyślnej (pytanie W5 z rundy 2).** Warianty: (A) dwuetapowe kryterium (reguła D13 w katalogu etapów): etap 1 przed scaleniem — testy jednostkowe i statyczne, `actionlint` lokalnie i w „Rdzeń”, nowa ścieżka za zmienną repozytorium wyłączoną domyślnie (`RDZEN_PLANOWANIE`, `RDZEN_CURSOR_JOB`, `RDZEN_REALIZACJA`, `RDZEN_ZRZUTY_PODGLAD`, `RDZEN_METRYKI`, `RDZEN_AKTUALIZACJA`), PR z `Part of` zamiast `Closes`; etap 2 po scaleniu — przebieg na żywo z `main` i link w komentarzu zadania w Linear przed zamknięciem zadania; porażka = wyłączenie zmiennej i poprawka w tym samym zadaniu. Dotyczy T6, T12, T19–T26, T28–T31, T36, T37, T39 (pole „Etap 2 (D13)”). (B) Wcześniejszy minimalny PR „szkieletu” z samym `workflow_dispatch` dla każdego nowego workflowu, potem testy na gałęzi przez `--ref`. (C) Testy tylko jednostkowe, bez przebiegu na żywo. **Propozycja: A** (dlaczego: GitHub uruchamia `workflow_dispatch` nowego pliku, `schedule` i `issues` wyłącznie z gałęzi domyślnej, więc tylko etap po scaleniu daje prawdziwy dowód; zmienna chroni działający dziś `claude-code.yml` i `main` przed niesprawdzoną ścieżką, a `Part of` nie zamyka zadania przy scaleniu. B nie obejmuje zdarzeń `issues` ani zmian istniejącego `claude-code.yml` i podwaja liczbę PR; C zostawia kryteria bez dowodu działania. Nowym narzędziem jest `actionlint` — przypięta wersja z sumą kontrolną, bez npm).
- **D14 – Co należy do rdzenia, a co do adaptera (pytanie W6 z rundy 2).** Warianty: (A) do rdzenia trafiają w F1 (T12) wszystkie pliki, od których zależą workflowy rdzenia: `claude-labels`, `claude-dispatch`, `claude-limit`, `claude-limit-signal`, `agent-labels`, `apply-agent-labels`, `pr-body-check` (do `rdzen/skrypty/`), `pr-body.yml`, `agent-labels.yml` i pozostałe workflowy z manifestu, definicje `.claude/agents/{wykonawca,reviewer,odbior}.md` i szablon PR (źródła w `rdzen/agenci/`, `rdzen/szablony/`) — oczyszczone z treści projektowych; do adaptera: `galaz_zadania_prefiks` (zamiast `kra-` na sztywno), `zespol_linear.klucz`, `plik_promptu_wykonawcy`, `menedzer_pakietow` i `polecenia_weryfikacji`; workflowy czytają je w czasie przebiegu, pliki `.jinja` dostają je przez Copier; kontrola `sprawdz-odwolania.mjs` w „Rdzeń”, a w T35 w pustym repozytorium. (B) Te pliki jako część adaptera z wartościami w `copier.yml` (każdy projekt utrzymuje własne kopie). (C) Przeniesienie dopiero w F2 (T35). **Propozycja: A** (dlaczego: tylko A spełnia kryterium briefu „drugi projekt po zmianie wyłącznie adaptera” bez kopiowania logiki do każdego projektu; przeniesienie w F1 sprawia, że kontrola „Rdzeń” wykrywa treści projektowe i brakujące odwołania przed powstaniem szablonu, a nie w drugim projekcie; B mnoży kopie skryptów, C przesuwa ryzyko na koniec planu).

## Poza zakresem

- Treść funkcji pilotażowych Avero: ich zadania powstają w ich własnym procesie planowania (T7, T32), nie w tym planie.
- Model-recenzent designu jako rola — dopiero po pilotażu (E3.8); ten plan zostawia etap `recenzja-designu` na zrzutach i ocenie Pascala.
- Zmiana pętli w sesji (`wykonawca` → `reviewer` → `odbior`), modeli w `.claude/agents/` i reguł Precision UI.
- Nowi stali agenci (odrzucone „dużo agentów od startu”); recenzja CI to krok workflowu.
- Reguły w `.cursor/rules/`, symlinki i submoduły, ocena liczbowa jako warunek końca, recenzent z prawem edycji (odrzucone opcje briefu).
- Własny mechanizm synchronizacji między repozytoriami (zastąpiony Copierem w E3.4).
- Zmiana `scripts/linear-plan-sync.mjs` i tabeli `docs/PLAN.md`.

## Otwarte pytania

- **P1 – Która funkcja Avero jest pilotem F0?** · Propozycja / przyjęte założenie: Pascal wybiera z backlogu KRA najmniejszą niezrealizowaną funkcję web z UI (żeby sprawdzić zrzuty), bez migracji RLS i uprawnień, na 2–3 zadania; orkiestrator przed T7 podaje w komentarzu dwóch kandydatów do potwierdzenia (dlaczego: mała funkcja daje pełne przejście procesu w krótkim czasie, a UI sprawdza etap `recenzja-designu`).
- **P2 – Jak liczyć czas Pascala na funkcję?** · Propozycja: metoda z założenia 10 (sesje ze zdarzeń właściciela, przerwa > 15 min zamyka sesję, +5 min na sesję; „obsługa pilota” osobno); retro T9 może ją skorygować z zapisanym powodem (dlaczego: liczy się deterministycznie z danych Linear i GitHub, bez ręcznego raportowania, i nie miesza konfiguracji z decyzjami).
- **P3 – Która funkcja jest pilotem F1?** · Propozycja: następna funkcja web z tymi samymi kryteriami co P1, wskazana na bramie T9 (dlaczego: porównywalność metryk F0 i F1).
- **P4 – Częstotliwość `schedule` dla `planowanie.yml` i `realizacja.yml`.** · Propozycja: co 15 min w godzinach 6–22 czasu polskiego, poza nimi co godzinę (dlaczego: kompromis między czasem reakcji a minutami Actions; Grok Bot i tak przyspiesza przez `workflow_dispatch`).

## Historia zmian planu

### Runda 1 → wersja 2

Wersja 2 odpowiada na raport rundy 1 (`recenzja-planu-rdzen-workflow.md`). Numeracja zadań zmieniona: v1 T1–T33 → v2 T1–T39 (nowe: T5 aplikacja Linear w F0, T10 test Cursor CLI, T11 aplikacja GitHub, podział v1-T17 na T19–T22, T38 konfiguracja drugiego projektu; reszta przesunięta).

| Uwaga recenzji | Jak rozwiązana w v2 |
| --- | --- |
| 1 – Kontrakt Grok Bot ↔ workflow (Blokująca) | Założenie 4, D7, D10; T21: workflow wyzwala recenzję komentarzem aplikacji z markerem, raport wraca jako wejście `workflow_dispatch`, plik zapisuje workflow (recenzent tylko do odczytu), walidacja wejścia, `limit_czasu_recenzji` → ponowienie → `proces-blad`; T20: komenda z czatu = zadanie bez etykiety + `nowy-brief`, `brief` ustawia workflow; T25: tabela podziału w §8 |
| 2 – Tokeny dla PR z workflowów i warunek fallbacku (Blokująca) | T11 i D11: aplikacja GitHub „orkiestrator” (Contents, PR, Issues, Workflows, Actions); użyta w T20, T21, T26, T29, T37; T26: `if: always() && needs.claude.outputs.limit == 'true'`, test `symuluj_limit` z faktyczną porażką joba `claude` i PR uruchamiającym `ci.yml`; T29: warunek w `claude-code.yml` dla loginu aplikacji |
| 3 – Prototyp nie weryfikuje ryzyka (Blokująca) | Aplikacja Linear `actor=app` przeniesiona do F0 (T5); T6: ta sama etykieta ustawiona ręcznie → `wlasciciel`, tokenem aplikacji → `inny`, przez `rdzen-prototyp.yml`; wynik w retro T9 (e) przed startem F1 |
| 4 – Realizacja bez ścieżki i wykonawcy (Blokująca) | T24 przenosi pole Wykonawca i ścieżkę do Linear (etykiety `agent:*`, `wykonawca:wlasciciel`, `wykonawca:orkiestrator`, `sciezka:*`); T29 dyspozycja dla każdego wykonawcy i ścieżki z `recenzja-designu`, test na każdy rodzaj; T26 obsługuje `agent:cursor` w Actions (D12) |
| 5 – Brak `odbior` w ścieżkach dokumentacyjnych (Blokująca) | T3, T9, T14, T25 mają ścieżkę `dokumentacja → odbior → przeglad-wlasciciela`; reguła ścieżek dopisana pod katalogiem etapów; sprawdzone skryptem dla wszystkich zadań |
| 6 – Kryteria sprzeczne / nieosiągalne (Blokująca) | T24: syntetyczny plan z 5 zadaniami + wariant z cyklem, dowód na prawdziwym planie tylko w opisie PR, bez stałej liczby zadań; T6, T18, T31: dane syntetyczne (założenie 7); T31: krok `linear-zdarzenia.mjs` (`LINEAR_API_KEY`) → plik, `metryki.mjs` liczy z plików |
| 7 – F2 bez workflowów i z niepełnym kryterium (Blokująca) | T35: szablon z sześcioma workflowami rdzenia i listą „Podłączenie projektu”; T38 (nowe): kroki ręczne i operacje drugiego projektu; T39: brief do `zadania-utworzone` + PR zadania przechodzący kontrole bez zmian plików szablonu; T34: dostęp aplikacji i agentów do repozytorium rdzenia |
| 8 – Brakujące zależności (Blokująca) | T25 zależy od T20, T21, T23 (w v1: T20 → T17); T31 zależy od T6, T23, T26 (v1: T26 → T17, T21); wszystkie listy „Zależy od” sprawdzone względem kryteriów; skrypt: brak cykli i odwołań w przód |
| 9 – `concurrency` gubi przebiegi (Istotna) | Założenie 13; T23 i T29 sprawdzają slot przez API (`slot-claude.mjs`) przed wysłaniem; zajęty slot → czekanie albo Cursor według `docs/AGENCI.md` (`trudność:wysoka` czeka); T26 przenosi grupę na job `claude`; ryzyko w tabeli |
| 10 – Wyścig z etykietą `model:*` i koszt D8 (Istotna) | T27 ustala rodzinę funkcją `labelsFor` z `scripts/agent-labels.mjs` z opisu PR, bez czekania na etykietę; D8 przepisana z wariantem z puli (propozycja W1) i jawnym kosztem |
| 11 – Cursor CLI sprawdzany za późno (Istotna) | T10 na początku F1: `agent --list-models`, wywołania z Claude / `grok-4.7` / `composer-2.5`, koszt, limit; D6 zależna od wyniku, domyślnie `CURSOR_FALLBACK=off` bez limitu |
| 12 – Sekret Vercel dla kodu PR (Istotna) | T28: konfiguracja, e2e i skrypt tras z `main`, z PR tylko lista plików z API, mapowanie SHA → PR, minimalne uprawnienia, komentarz w osobnym jobie bez sekretu; kryterium z PR zmieniającym `playwright.config.ts` |
| 13 – T17 za duże (Istotna) | Podział na T19 (szkielet, tokeny, bramy, `DRY_RUN`), T20 (E1, gałąź, PR, komenda), T21 (kontrakt recenzji, K1), T22 (E4, E7); sekwencyjne |
| 14 – Ważność tokenu Linear (Istotna) | T5 zapisuje typ i ważność; wariant z poświadczeniami klienta i pobieraniem tokenu w każdym przebiegu (T6, T19); 401 = osobny komunikat (T19), ryzyko w tabeli |
| 15 – Zakres CODEOWNERS (Istotna) | D9 z wariantami i propozycją wąską (W2); T14 realizuje wariant wybrany przy akceptacji |
| 16 – Kto uruchamia planistę i CLI w F0 (Istotna) | T7: planista uruchamiany przez Pascala lokalnie gotowym poleceniem, zdarzenia „obsługa pilota” liczone osobno (założenie 10, P2); T6 i T19: CLI przez `workflow_dispatch` zamiast uruchomień lokalnych |
| 17 – Liczba sekretów w T13 (Drobna) | T11: 4 sekrety + 2 zmienne, kryterium zgodne z opisem |
| 18 – `zakazane_w_rdzeniu` bez „Pascal”, „Yamal7” (Drobna) | T1 dopisuje oba; T12 zamienia przykład w §2 na neutralny |
| 19 – Lista plików T21/T24 (Drobna) | T29 ma `claude-code.yml` na liście plików; T26 odsyła do T29 |
| 20 – T6 tworzy 4 etykiety (Drobna) | T7: porównanie z 12 etykietami §3 i utworzenie wszystkich brakujących, lista w dowodzie |
| 21 – Neutralność tylko `grep` w F0 (Drobna) | T2: test Vitest `tests/rdzen-neutralnosc.test.ts` działający w „Aplikacja”; T13 go przejmuje |
| 22 – `proces-blad` a poprzednia etykieta (Drobna) | T18: `komentarzProcesBlad` z poprzednią etykietą i test; T19 używa go w workflowie |
| 23 – Odnośnik do briefu na gałęzi (Drobna) | Nagłówek używa odnośnika względnego |
| W1–W4 (pytania do właściciela) | D8, D9, D10, D11 z wariantami i propozycjami (reguła 9) |

### Runda 2 → wersja 3

Wersja 3 odpowiada na raport rundy 2 (ten sam plik, sekcja „Runda 2”). Numeracja zadań bez zmian (T1–T39); zmienione zadania: T1–T3, T6, T12–T15, T19–T31, T35–T39, sekcja „Katalog etapów”, założenia 5–6, ryzyka, D9, D11, nowe D13 i D14.

| Uwaga recenzji | Jak rozwiązana w v3 |
| --- | --- |
| 24 – Wymagana kontrola „Rdzeń” z filtrem ścieżek (Blokująca) | T13: `rdzen.yml` na każdym `pull_request` do `main`, bez `paths` / `paths-ignore` i bez `if` na jobie; kontrole tylko na Node 22, przebieg < 1 min; test na treści pliku i przebieg na PR zmieniającym tylko `docs/PLAN.md`; T15: dowód na PR `bot/linear-plan-sync` (auto-merge bez obejścia administratora) i na PR zmieniającym tylko `src/`; T14 i D9 odsyłają do T13; ryzyko w tabeli |
| 25 – `claude-code-action` odrzuca zdarzenie od aplikacji (Blokująca, pozostałość 2) | T29: wejście akcji `allowed_bots` z jawnym loginem aplikacji „orkiestrator” (zmienna, nigdy `*`; krok walidacji przed akcją), warunek joba tylko dla `issues.labeled` od tego loginu; uwaga z `docs/security.md` o poświadczeniach git (brak `git push` / `fetch` po akcji, test na treści workflowu); `claude-limit-signal.mjs` rozpoznaje błąd aktora jako `blad=autoryzacja-aktora` z `limit=false` (test jednostkowy z komunikatem akcji); etap 2: przebieg od etykiety aplikacji przechodzi krok akcji i kończy się PR, przebieg kontrolny bez `allowed_bots` nie ustawia `limit=true` i nie uruchamia fallbacku; sprawdzenie `restrict_untrusted_prs` dla issue z autorem-botem; D11 i ryzyka zaktualizowane |
| 26 – Kryteria z przebiegami na żywo przed scaleniem (Blokująca) | D13 (W5) i reguła D13 w katalogu etapów (T2) oraz w `proces-realizacji.md` (T3): etap 1 przed scaleniem (testy, `actionlint`, zmienna repozytorium wyłączona domyślnie, `Part of` zamiast `Closes` — obsługa w `pr-body-check.mjs` od T6), etap 2 po scaleniu (przebieg z `main`, link w komentarzu zadania Linear, zamknięcie dopiero po nim); pole „Etap 2 (D13)” i kryteria rozdzielone na etapy w T6, T12, T19–T26, T28–T31, T36, T37, T39; przełączniki `RDZEN_PLANOWANIE` (zastępuje `DRY_RUN`), `RDZEN_CURSOR_JOB`, `RDZEN_REALIZACJA`, `RDZEN_ZRZUTY_PODGLAD`, `RDZEN_METRYKI`, `RDZEN_AKTUALIZACJA`; T24 mapuje pole na etykietę `etap-2-main`, T29 przekazuje regułę do treści issue |
| 27 – Rdzeń nie jest samowystarczalny ani neutralny (Blokująca, pozostałość 7) | D14 (W6). (1) T12: `claude-labels`, `claude-dispatch`, `claude-limit`, `claude-limit-signal`, `agent-labels`, `apply-agent-labels`, `pr-body-check` przeniesione do `rdzen/skrypty/` z testami; `.claude/agents/{wykonawca,reviewer,odbior}.md` i szablon PR jako źródła w `rdzen/agenci/`, `rdzen/szablony/`; manifest ośmiu workflowów rdzenia (w tym `pr-body.yml`, `agent-labels.yml`); `sprawdz-odwolania.mjs`; T35 generuje wszystkie te pliki i sprawdza `copier copy` w pustym repozytorium; T39 sprawdza odwołania w drugim projekcie. (2) T1: klucze `galaz_zadania_prefiks`, `plik_promptu_wykonawcy`, `menedzer_pakietow`, `polecenia_weryfikacji` (obok `zespol_linear.klucz`); T12: `claude-code.yml` bierze prefiks, prompt i polecenia z adaptera, `pr-body-check` buduje wzorzec z klucza zespołu; T26 bez `kra-` na sztywno. (3) Katalog etapów: 4 × „Pascal” → „właściciel”, polecenia i nazwy kontroli projektu → parametry adaptera; skrypt potwierdza brak „Pascal”, „Avero”, „KRA-” w sekcji; T2 wymaga neutralności `katalog.md` testem |
| 28 – Kryterium T21 zależne od T25 (Blokująca, pozostałość 8) | T21 sprawdza wyłącznie kontrakt workflowu: sygnał z markerem, ręczne `workflow_dispatch` `akcja=raport-recenzji` z syntetycznym raportem, zapis przez aplikację, odrzucenie złego wejścia, limit czasu → `proces-blad` — bez rutyny Grok Bota; rutyna na marker `rdzen:recenzja` i test end-to-end wyłącznie w T25 (zależy od T21); ponowny przegląd kryteriów pod kątem wyników zadań późniejszych: T26 sam nakłada `agent:cursor` tokenem aplikacji (wejście `etykieta_testowa`), więc nie czeka na T29 |
| 4 – pozostałość: pole „Wykonawca” (Istotna) | Słownik wykonawców w katalogu etapów (T2): cztery etykiety, postać `<etykieta>` albo `<etykieta> · wspólnie z: <etykiety>`, wykonawca główny → dokładnie jedna etykieta w Linear, „wspólnie z” → linia w opisie; T24: walidator czyta słownik z katalogu, każda inna wartość (imię, brak prefiksu, dopisek, dwie etykiety główne, brak pola) → twardy błąd bez tworzenia zadań, przypadki testowe; skill `napisz-plan` opisuje format; wszystkie T1–T39 w v3 zgodne ze słownikiem (sprawdzone skryptem) |
| W5, W6 (pytania do właściciela) | D13 i D14 z wariantami, propozycjami i uzasadnieniem (reguła 9) |
