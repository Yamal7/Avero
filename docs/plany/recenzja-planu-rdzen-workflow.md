# Recenzja planu: Rdzeń workflow AI (pętle wielokrotnego użytku) – runda 1

Runda 1 · Plan: `plan-rdzen-workflow.md` (wersja 1, 2026-12-12) · Brief: `brief-rdzen-workflow.md` (wersja 2, z decyzjami E3) · Kontekst repo: `repo-kontekst.md` + zrzut `repo-main/` (`Yamal7/Avero`, `main`)

Status: DO POPRAWY

Uwagi: 8 blokujących, 8 istotnych, 7 drobnych.

## Checklista
| Punkt | Wynik | Uwaga |
| --- | --- | --- |
| A1 ★ | niespełniony | 1, 4, 7 |
| A2 ★ | spełniony | Zadania mieszczą się w zakresie briefu i E3 (rozszerzenie CODEOWNERS opisane w uwadze 15 dotyczy akceptacji, nie zakresu). |
| A3 ★ | spełniony | Brak powrotu odrzuconych opcji: bez symlinków/submodułów, bez oceny liczbowej, bez `.cursor/rules/`, recenzja CI jako krok workflowu, a nie nowy agent; `rozloz.mjs` (kopia wewnątrz jednego repo) jest jawnie oddany do akceptacji jako D1. |
| A4 ★ | niespełniony | 1 (E3.2: role uruchamia workflow; E3.3: osobna tożsamość orkiestratora — nie domknięte dla Grok Bota w F1) |
| B1 ★ | niespełniony | 2, 6 |
| B2 | niespełniony | 13 |
| B3 ★ | niespełniony | 5 |
| B4 ★ | niespełniony | 8 |
| B5 | spełniony | Sekwencyjność oznaczona dla adaptera, `AGENTS.md`, procedur i `planowanie.yml`; drobna niespójność w uwadze 19. |
| C1 ★ | niespełniony | 3 |
| C2 | niespełniony | 9, 10, 11, 12, 14, 16 |
| C3 | niespełniony | 15 |
| D1 | spełniony | M1 daje na `main` adapter, katalog etapów, `proces-realizacji.md` i działający CLI `autor-bramy.mjs`; M2 daje przejście pilota. |
| D2 | spełniony | Każde zadanie kodowe ma testy Vitest i `pnpm verify:fast` w kryterium; brak osobnego etapu testów na końcu. |
| D3 ★ | niespełniony | 1, 2, 7 |

## Uwagi z poprzedniej rundy (runda 2+)
| Nr | Status | Komentarz |
| --- | --- | --- |
| — | — | Runda 1 – nie dotyczy. |

## Nowe uwagi

### 1. Kontrakt Grok Bot ↔ workflow w F1 nie jest wykonalny w opisanej postaci – Blokująca
- Punkt checklisty: A4 ★ (E3.2, E3.3), D3 ★, A1 ★ (decyzja „planowanie uruchamiane komendą na końcu czatu”).
- Miejsce w planie: założenie 4, T17 („oczekiwanie na plik `recenzja-briefu-<nazwa>.md` od Grok Bota”), T18 („czeka na plik `recenzja-planu-<nazwa>-r<N>.md` od Grok Bota”), T20, D3, D7.
- Problem:
  1. **Kto uruchamia recenzenta.** E3.2 mówi, że „uruchamianiem ról steruje workflow GitHub Actions”. W planie workflow ustawia etykietę i *czeka* na plik; nie ma kroku, w którym workflow wywołuje Grok Bota. W praktyce Grok Bota uruchomi jego własny wyzwalacz z Linear (§8 procedury), czyli rolę dalej uruchamia bot, a nie kod.
  2. **Tożsamość w GitHub.** T20 każe Grok Botowi zapisać raport jako plik na gałęzi `plan/<nazwa>` i wywołać `workflow_dispatch`. Żadne zadanie nie tworzy dla Grok Bota poświadczenia GitHub (T13 wymienia tylko `LINEAR_ORKIESTRATOR_TOKEN`, `CURSOR_API_KEY`, `VERCEL_AUTOMATION_BYPASS_SECRET`, `ORKIESTRATOR_GH_TOKEN` z uprawnieniem Issues), a `repo-kontekst.md` pokazuje, że dziś Grok Bot działa na koncie Pascala. Commit/dispatch „jako Pascal” powtarza w GitHub ten sam problem, który E3.3 rozwiązuje w Linear.
  3. **Rola recenzenta jest tylko do odczytu.** Skill `recenzja-planu` (zasada 1) i procedura (E2/E6) mówią, że raport zapisuje orkiestrator, a nie recenzent. T20 przenosi zapis na recenzenta.
  4. **Brak bezpiecznika czasu dla czekania na Grok Bota.** `limit_czasu_etapu` i „jedno ponowienie → `proces-blad`” są opisane tylko dla planisty (T18). Jeśli Grok Bot nie odpowie, zadanie wisi w `brief-recenzja`/`plan-w-toku` bez końca.
  5. **Komenda z czatu.** W F1 ktoś musi założyć zadanie z etykietą `brief` po zakończeniu czatu. Założenie 4 zabrania Grok Botowi zmiany etykiet stanu, a żadne zadanie nie opisuje, kto/co zamienia „komendę na końcu czatu” na zadanie z `brief`.
- Czego oczekuje się od poprawki: osobne zadanie (albo rozszerzenie T13 + T20) z jednoznacznym kontraktem: (a) jak workflow wyzwala recenzję (np. komentarz/etykieta ustawiona tokenem aplikacji, na którą reaguje wyzwalacz Grok Bota) i jak to pogodzić z E3.2 albo jawna decyzja do akceptacji, że wyzwalacz recenzentów zostaje w Grok Bocie; (b) osobne poświadczenie GitHub dla Grok Bota (nie konto Pascala) albo przekazanie raportu do workflowu bez zapisu przez recenzenta (np. wejście `workflow_dispatch`, które zapisuje workflow); (c) limit czasu czekania na recenzję z przejściem do `proces-blad`; (d) wykonawca „komendy na końcu czatu” w F1 zgodny z założeniem 4. Propozycja rozstrzygnięcia – pytanie W3.

### 2. Tokeny GitHub dla PR i pushy tworzonych przez workflowy oraz warunek joba fallbacku – Blokująca
- Punkt checklisty: D3 ★, B1 ★.
- Miejsce w planie: T13 (pkt 5), T17 (draft PR planowania), T19, T21, T32, ryzyko „Zdarzenia tworzone przez `GITHUB_TOKEN`…”.
- Problem:
  1. Plan sam zapisuje, że zdarzenia z `GITHUB_TOKEN` nie uruchamiają innych workflowów, ale rozwiązuje to tylko dla etykiety issue w T24. PR Cursora w T21, gałąź i draft PR planowania w T17 oraz PR `copier update` w T32 nie mają wskazanego tokenu. Jeśli powstaną na `GITHUB_TOKEN`, `ci.yml` („Aplikacja”, „Baza danych” – kontrole wymagane przez ochronę `main`), `pr-body.yml` i `agent-labels.yml` nie wystartują: PR nie da się scalić, a kryterium T21 „te same kontrole co przy Claude Code” (kryterium sukcesu briefu) jest nieosiągalne. Dzisiejszy `claude-code.yml` działa tylko dlatego, że „push i PR idą tokenem aplikacji Claude” (komentarz w pliku), a `linear-plan-sync.yml` używa osobnego `LINEAR_PLAN_PR_TOKEN`.
  2. `ORKIESTRATOR_GH_TOKEN` z T13 ma tylko Issues (read/write) – nie wystarczy do pushu ani `gh pr create`.
  3. Jeśli zamiast tego użyty zostanie fine-grained PAT Pascala, autorem PR jest Pascal; po T12 („Require review from Code Owners”) Pascal nie zatwierdzi własnego PR dla ścieżek z T11 – zostaje obejście administratora.
  4. T21: job `cursor` z `needs: claude` nie uruchomi się, gdy job `claude` zakończy się porażką (a przy limicie właśnie tak kończy się dziś – krok „Limit subskrypcji” ma `if: failure()`). Bez `if: always() && needs.claude.outputs.limit == 'true'` (lub `failure()`) fallback nigdy nie ruszy; test z `wymus_fallback` może tego nie wykryć, jeśli wymusza ścieżkę bez porażki joba `claude`.
- Czego oczekuje się od poprawki: T13 tworzy jedno poświadczenie automatu z Contents + Pull requests + Issues (read/write), najlepiej jako GitHub App (autor PR ≠ Pascal, więc Code Owners da się spełnić); T17, T21, T32 wskazują je wprost; T21 ma w kryterium przebieg, w którym job `claude` faktycznie kończy się porażką limitu (albo symulowaną porażką), a job `cursor` startuje i jego PR uruchamia `ci.yml`. Jeśli wybrana zostanie GitHub App, T24 musi też zmienić warunek `github.event.sender.type == 'User'` w `claude-code.yml` dla tej aplikacji. Propozycja – pytanie W4.

### 3. Prototyp T5 nie weryfikuje najbardziej ryzykownego założenia – Blokująca
- Punkt checklisty: C1 ★.
- Miejsce w planie: sekcja „Ryzyka” (wiersz „Najbardziej ryzykowne”), T5, T16, T13.
- Problem: założenie brzmi „historia Linear pozwala odróżnić zmianę etykiety przez Pascala od zmiany przez orkiestratora”. T5 uruchamia CLI tylko na `KRA-78 brief-zatwierdzony`, gdzie obie zmiany szły z konta Pascala, więc oczekiwany wynik to `nierozstrzygalny`. To sprawdza jedynie istnienie pól `actor`/`botActor`, a nie rozróżnienie aplikacji `actor=app` od właściciela. Właściwa weryfikacja jest dopiero w kryterium T16, po T8 (retro F0), T9, T13, T14, T15 – czyli po zbudowaniu dużej części F1. Brama T8 decyduje o starcie F1 bez danych o tym ryzyku.
- Czego oczekuje się od poprawki: przenieść utworzenie aplikacji OAuth Linear `actor=app` (dziś T13 pkt 1–2) do F0 jako część T5 albo osobne zadanie przed T8; kryterium T5: na zadaniu testowym ta sama etykieta ustawiona raz ręcznie przez Pascala, raz tokenem aplikacji → CLI zwraca odpowiednio `wlasciciel` i `inny`, wynik w komentarzu i w retro T8 (punkt e). Koszt: kilka minut konfiguracji, bez zmian w kodzie produkcyjnym.

### 4. T24 nie wykonuje ścieżki ani wykonawcy zadania – Blokująca
- Punkt checklisty: A1 ★ (decyzja briefu: „ścieżkę przypisuje planista… orkiestrator tylko ją wykonuje”); plan prowadzi do złego produktu.
- Miejsce w planie: T24 (opis i kryterium), założenie 5, tabela „Pokrycie briefu” (wiersz o ścieżce → T2, T19, T24).
- Problem: T24 dla *każdego* gotowego zadania zakłada issue GitHub z `agent:claude`. Nie czyta etykiety `sciezka:*` ani pola „Wykonawca”. Skutki: (a) zadania z `.github/workflows/` (w tym planie 15 zadań ma wykonawcę `agent:cursor`) trafią do aplikacji Claude, która według `docs/AGENCI.md` › „Hooki w przebiegu Actions” nie może zmieniać workflowów – przebieg się nie powiedzie; (b) zadania `konfiguracja-reczna`, `operacja-orkiestratora`, `pilotaz`, `przeglad-wlasciciela` (np. T12, T13, T14, T28) zostaną wysłane do agenta kodującego; (c) etap `recenzja-designu` nie ma w procesie realizacji żadnego wyzwalacza.
- Czego oczekuje się od poprawki: T24 wybiera dyspozycję według ścieżki i wykonawcy z zadania Linear (np. `implementacja…` + `agent:claude` → issue z `agent:claude`; `agent:cursor` → kolejka Cursor/raport do orkiestratora; `konfiguracja-reczna` → komentarz do właściciela; `operacja-orkiestratora` → orkiestrator), a kryterium ma test dla każdego rodzaju ścieżki z katalogu. E8 (T19) musi przenosić pole „Wykonawca” do zadania Linear (dziś parsuje tylko Opis, Kryterium, Ścieżkę, Zależy od, Sekwencyjne).

### 5. Ścieżki zadań dokumentacyjnych pomijają etap obowiązkowy z własnego katalogu – Blokująca
- Punkt checklisty: B3 ★.
- Miejsce w planie: sekcja „Katalog etapów” (wiersz `odbior`: „każdy PR agenta”), T3, T8, T11, T20 (ścieżka `dokumentacja → przeglad-wlasciciela`).
- Problem: T3, T8, T11 i T20 to PR wykonywane przez agenta (`agent:claude` / `agent:cursor`), a ich ścieżka nie ma `odbior`, który katalog oznacza jako obowiązkowy dla każdego PR agenta. Dodatkowo `AGENTS.md`/obieg PR wymaga werdyktu odbioru w opisie PR. Ścieżka jest niespójna z katalogiem, który sam plan każe zapisać w T2.
- Czego oczekuje się od poprawki: albo dopisać `odbior` do ścieżek T3, T8, T11, T20, albo zmienić w katalogu warunek obowiązkowości `odbior` (np. „każdy PR agenta zmieniający kod”) i uzasadnić; to samo sprawdzić dla każdej ścieżki planu.

### 6. Kryteria ukończenia sprzeczne z innymi zadaniami albo nieosiągalne – Blokująca
- Punkt checklisty: B1 ★.
- Miejsce w planie: T19 (kryterium i pliki), T5 (dane testowe), T10 (`sprawdz-neutralnosc.mjs` na `rdzen/**`), T26.
- Problem:
  1. T19: „danymi testowymi jest ten plan”, test w `rdzen/testy/zadania-z-planu.test.ts`. Ten plan zawiera „Avero”, „KRA-78”, „Kranz_” itd., czyli słowa z `zakazane_w_rdzeniu` (T1). Jeśli plan trafi jako fixture do `rdzen/`, kontrola „Rdzeń” z T10 będzie czerwona; jeśli test czyta plik z `docs/plany/`, test rdzenia zależy od pliku projektu i przestanie działać w szablonie Copier (T30). Dodatkowo stała „33 zadania” przestanie się zgadzać po każdej rundzie poprawek planu. To samo ryzyko dotyczy danych przykładowych w T5 (historia z `KRA-78`).
  2. T26: `metryki.mjs` ma działać „bez sieci” na danych z `gh pr list` i komentarzy workflowu, ale metoda czasu Pascala z założenia 10 wymaga zdarzeń z Linear (komentarze, zmiany etykiet bram). Kryterium „sekcja z czterema liczbami” nie jest osiągalne z wymienionych źródeł.
- Czego oczekuje się od poprawki: T19 – neutralny, syntetyczny fixture w `rdzen/testy/` (np. 4–5 zadań z zależnościami i cyklem do wykrycia) oraz osobny jednorazowy dowód na prawdziwym planie w opisie PR; T5 – dane testowe bez identyfikatorów projektu. T26 – wskazać krok pobierający zdarzenia z Linear (z `LINEAR_API_KEY`, tylko odczyt) do pliku wejściowego, a `metryki.mjs` liczy z plików; kryterium zawiera tę ścieżkę danych.

### 7. F2: szablon Copier nie przenosi automatyzacji, a T33 nie sprawdza kryterium sukcesu – Blokująca
- Punkt checklisty: A1 ★ (kryterium briefu utrzymane w E3.7: „rdzeń działa w drugim projekcie po zmianie wyłącznie adaptera”), D3 ★.
- Miejsce w planie: T29, T30, T33.
- Problem:
  1. T30 wylicza zawartość szablonu: skille, procedury, katalog etapów, skrypty i testy. Brakuje workflowów rdzenia (`planowanie.yml`, `realizacja.yml`, `rdzen.yml`, `recenzja-kodu.yml`, job fallbacku w `claude-code.yml`, `rdzen-aktualizacja.yml`). T33 wymaga jednak, by brief drugiego projektu przeszedł E1–E4 „przez `planowanie.yml`”, którego w drugim projekcie nie będzie.
  2. Drugi projekt potrzebuje też sekretów (`LINEAR_ORKIESTRATOR_TOKEN`, `CURSOR_API_KEY`, token PR z uwagi 2), grupy etykiet `stan` w swoim zespole Linear i wpisu w instrukcji Grok Bota. Żadne zadanie tego nie robi, a kryterium „jedyne pliki spoza szablonu to adapter i `.copier-answers.yml`” nie mówi nic o krokach ręcznych, które też są „zmianą poza adapterem”.
  3. Kryterium T33 kończy się na `plan-w-toku` (E1–E4): nie sprawdza planowania (E5–E8) ani realizacji, czyli „rdzeń działa” jest sprawdzony w małej części.
  4. T29 nie daje aplikacji Claude GitHub ani Cursorowi dostępu do nowego repozytorium rdzenia, a T30–T33 mają wykonawcę `agent:cursor` w tym repozytorium.
- Czego oczekuje się od poprawki: T30 włącza workflowy rdzenia do szablonu (z parametrami z adaptera); nowe zadanie „konfiguracja ręczna drugiego projektu” (sekrety, etykiety, wyzwalacz Grok Bota) z listą kroków jako częścią adaptera; kryterium T33: brief drugiego projektu dochodzi do `zadania-utworzone` i co najmniej jedno zadanie kończy się PR przechodzącym kontrole, bez zmian w plikach z szablonu; T29 obejmuje dostęp agentów do nowego repozytorium.

### 8. Brakujące zależności – Blokująca
- Punkt checklisty: B4 ★.
- Miejsce w planie: T20, T26 (pola „Zależy od”).
- Problem: kryterium T20 wymaga, żeby „testowe zadanie z T17–T18 przeszło recenzję planu wykonaną przez Grok Bota i workflow sam podjął decyzję po rundzie” – to funkcja T18, a T20 zależy tylko od T17. T26 liczy „rundy recenzji planu na brief” z komentarzy workflowu planowania, które pisze T18 („Runda N/3”), a zależy od T17 i T21. Bez tych relacji E8 utworzy w Linear zadania, które orkiestrator uzna za gotowe za wcześnie.
- Czego oczekuje się od poprawki: dopisać T20 → T18 i T26 → T18; sprawdzić pozostałe kryteria pod kątem zadań, z których korzystają (lista zależności ma odpowiadać kryteriom, nie tylko opisom).

### 9. Jedna grupa `concurrency` `claude-subskrypcja` gubi oczekujące przebiegi – Istotna
- Punkt checklisty: C2.
- Miejsce w planie: T18 („ta sama grupa `concurrency` `claude-subskrypcja`”), T24 (`limit_rownoleglych_zadan` = 2, brief: 2–3), T1.
- Problem: w GitHub Actions grupa `concurrency` trzyma najwyżej jeden przebieg aktywny i jeden oczekujący; nowy oczekujący anuluje poprzedni oczekujący (także przy `cancel-in-progress: false`). Planista z T18 + 2–3 zadania z T24 w tej samej grupie oznaczają ciche anulowanie przebiegów i zadania, które nigdy nie wystartują. Dodatkowo „2–3 równolegle” jest fikcją przy jednym slocie subskrypcji, a `docs/AGENCI.md` mówi „gdy jeden już trwa, kolejne zadanie idzie od razu na Cursor” – T24 tej reguły nie stosuje.
- Czego oczekuje się od poprawki: T24 przed dyspozycją sprawdza przebiegi `claude-code.yml` w toku i w kolejce (API Actions) i wysyła na Claude tylko przy wolnym slocie, resztę zostawia w kolejce albo kieruje na Cursor zgodnie z `docs/AGENCI.md`; T18 robi to samo dla planisty; ryzyko zapisane w sekcji „Ryzyka”.

### 10. Recenzja kodu w CI: wyścig z etykietą `model:*` i nieujawniony koszt D8 – Istotna
- Punkt checklisty: C2.
- Miejsce w planie: T22, T15, D8.
- Problem: (a) `recenzja-kodu.yml` i `agent-labels.yml` startują na tym samym zdarzeniu `pull_request`; przy otwarciu PR etykiety `model:*` może jeszcze nie być, a T22 traktuje jej brak jako błąd. (b) D8 wybiera dla autorów z rodziny Grok/Composer model „spoza rodzin Claude i Grok dostępny w Cursor CLI”. Według `docs/AGENCI.md` › „Pula Cursora” pula wliczona obejmuje tylko Grok 4.x i Composer 2.5; inne modele idą z ceny API. Uzasadnienie D8 („bez nowego dostawcy”) pomija ten koszt, a recenzja uruchamia się przy każdym pushu.
- Czego oczekuje się od poprawki: T22 ustala rodzinę autora z sekcji „## Agent” opisu PR tą samą funkcją, której używa `scripts/agent-labels.mjs` (bez czekania na etykietę), albo uruchamia się na `labeled`; D8 dostaje wariant z modelem z puli i jawny koszt (pytanie W1).

### 11. Dostępność i koszt Cursor CLI z modelem Claude weryfikowane dopiero w środku F1 – Istotna
- Punkt checklisty: C2.
- Miejsce w planie: T21, T13 (pkt 6), D6, ryzyko „Cursor CLI z modelem Claude rozlicza się po cenie API”.
- Problem: E3.5 opiera fallback na Cursor CLI w trybie bezgłowym z modelem Claude. Konto działa na puli z subskrypcji X (`docs/AGENCI.md`), gdzie modele Claude idą „z kredytu przedpłaconego”; plan zakłada „limit wydatków na żądanie w panelu Cursora”, nie sprawdzając, czy taki limit istnieje dla tego planu i czy `CURSOR_API_KEY` w CLI pozwala wybrać model Claude. Pierwsza próba jest w T21, po T13 i T15.
- Czego oczekuje się od poprawki: krótki krok weryfikujący na początku F1 (albo w F0 lokalnie): `agent --list-models` i jedno wywołanie `agent -p --model <claude>` kluczem API, zapis kosztu jednego przebiegu i dostępnego mechanizmu limitu; jeśli limitu nie ma – `CURSOR_FALLBACK=off` domyślnie i decyzja Pascala.

### 12. T23: sekret obejścia ochrony Vercel dostępny dla kodu z gałęzi PR – Istotna
- Punkt checklisty: C2.
- Miejsce w planie: T23, T13 (pkt 4).
- Problem: job na `deployment_status` ma dostęp do sekretów i według opisu uruchamia `playwright.config.ts` i `e2e/` z commitu wdrożenia, czyli z kodu napisanego przez agenta w PR. Dzisiejszy `ui-screenshots.yml` działa na `pull_request` bez sekretów. Po zmianie zmodyfikowany w PR plik konfiguracji może odczytać lub wysłać `VERCEL_AUTOMATION_BYPASS_SECRET`. Plan nie opisuje też, jak z `deployment_status` (SHA, bez numeru PR) znaleźć PR do komentarza.
- Czego oczekuje się od poprawki: job pobiera `playwright.config.ts`, `e2e/` i `scripts/changed-screens.mjs` z `main`, a z PR bierze tylko listę zmienionych plików; uprawnienia joba minimalne; krok mapowania SHA → PR (`gh api repos/{repo}/commits/{sha}/pulls`) w opisie i kryterium.

### 13. T17 za duże na jedną pętlę kodującą – Istotna
- Punkt checklisty: B2.
- Miejsce w planie: T17.
- Problem: jeden PR ma dostarczyć nowy workflow, klienta GraphQL Linear, logikę E1, K1, E4 (dosłowne przepisanie), E7, cofanie bram, `proces-blad`, tryb `DRY_RUN` oraz przebieg na żywo. To kilka niezależnych przyrostów z różnym ryzykiem; przy limicie 3 rund recenzji i 3 prób CI jest wysokie ryzyko eskalacji.
- Czego oczekuje się od poprawki: podział np. T17a `linear.mjs` + szkielet workflowu z `DRY_RUN` i cofaniem bramy; T17b E1 + gałąź + draft PR; T17c K1 + E4 + E7. Zależności i sekwencyjność odpowiednio.

### 14. Cykl życia tokenu aplikacji Linear – Istotna
- Punkt checklisty: C2.
- Miejsce w planie: T13 (pkt 1), T17.
- Problem: plan zapisuje token aplikacji OAuth z `actor=app` jako stały sekret. Tokeny OAuth aplikacji Linear mogą mieć ograniczony czas ważności (odświeżanie / tokeny z poświadczeń klienta) – plan tego nie sprawdza i nie ma kroku odświeżania. Wygaśnięcie zatrzyma cały automat bez sygnału innego niż `proces-blad`, a tego nie da się ustawić bez ważnego tokenu.
- Czego oczekuje się od poprawki: w T13 sprawdzić i zapisać typ i ważność tokenu; jeśli wygasa – krok uzyskania tokenu w workflowie (client credentials z `client_id`/`client_secret` w sekretach) albo przypomnienie o rotacji; obsługa błędu 401 jako osobny komunikat w raporcie.

### 15. Rozszerzenie CODEOWNERS zmienia model scalania, a nie jest decyzją do akceptacji – Istotna
- Punkt checklisty: C3.
- Miejsce w planie: T11, T12, ryzyko „Wymóg recenzji Code Owners…” („świadomie przyjęte w E3.3”).
- Problem: E3.3 mówi „`CODEOWNERS` i ochrona `main`” bez zakresu. T11 obejmuje całe `/.claude/`, `/docs/procedury/`, `/.github/workflows/`, `/AGENTS.md`, `/CLAUDE.md`. Po T12 Manager Projektu nie scali żadnego PR, który dotyka tych ścieżek – w tym planie dotyczy to większości zadań T9–T33 – co stoi w napięciu z celem briefu („minimalny udział Pascala, ograniczony do kontroli”). Plan zapisuje to jako przyjęte w E3, choć E3 tego zakresu nie ustaliło.
- Czego oczekuje się od poprawki: przenieść zakres CODEOWNERS do sekcji „Decyzje do akceptacji” jako D9 z wariantami (szeroki / wąski) i propozycją (pytanie W2).

### 16. F0: nie wiadomo, kto i gdzie uruchamia planistę i CLI – Istotna
- Punkt checklisty: C2.
- Miejsce w planie: T6 („planista: Claude Code w `Plan Mode`”), T5 („Pascal uruchamia CLI lokalnie”), T16 (dwa uruchomienia CLI przez Pascala).
- Problem: Grok Bot nie uruchamia Claude Code; `claude-code.yml` jest workflowem wykonawcy (otwiera PR), a nie planisty w `Plan Mode`. Jeśli planistę w F0 uruchamia Pascal lokalnie, jego czas wchodzi do metryki „czas Pascala na funkcję” z F0 i zawyża próg ustalany w T8, a plan tego nie rozróżnia. T5 i T16 też opierają dowód na ręcznych uruchomieniach przez Pascala.
- Czego oczekuje się od poprawki: wskazać w T6 miejsce uruchomienia planisty (lokalnie przez Pascala albo `workflow_dispatch` z `claude -p --permission-mode plan`) i oznaczyć te zdarzenia w dzienniku jako „obsługa pilota”, liczone osobno od czasu Pascala na funkcję; dla T5/T16 rozważyć uruchomienie CLI jako `workflow_dispatch` z `LINEAR_API_KEY` (tylko odczyt).

### 17. T13: liczba sekretów w kryterium nie zgadza się z opisem – Drobna
- Punkt checklisty: B1.
- Miejsce w planie: T13.
- Problem: kryterium mówi o „5 nazwach sekretów”, opis tworzy 4 (`LINEAR_ORKIESTRATOR_TOKEN`, `CURSOR_API_KEY`, `VERCEL_AUTOMATION_BYPASS_SECRET`, `ORKIESTRATOR_GH_TOKEN`).
- Czego oczekuje się od poprawki: wyrównać liczbę (po uwadze 2 lista i tak się zmieni).

### 18. Lista `zakazane_w_rdzeniu` nie obejmuje imienia właściciela i loginu – Drobna
- Punkt checklisty: A1 (rdzeń bez treści projektowych).
- Miejsce w planie: T1, T9.
- Problem: `docs/procedury/proces-planowania.md` §2 ma w tabeli przykład `wlasciciel | Pascal`; T9 przenosi ten plik do `rdzen/procedury/`. Lista zakazanych słów nie zawiera „Pascal” ani „Yamal7”, więc kontrola z T10 tego nie wykryje.
- Czego oczekuje się od poprawki: dopisać „Pascal”, „Yamal7” do listy i w T9 zamienić przykład na neutralny.

### 19. T21 deklaruje, że `claude-code.yml` zmienia też T24, a T24 nie ma go na liście plików – Drobna
- Punkt checklisty: B5.
- Miejsce w planie: T21 („Sekwencyjne”), T24 („Pliki”).
- Problem: niespójność list plików; po uwadze 2 pkt 4 T24 faktycznie może musieć zmienić warunek w `claude-code.yml`.
- Czego oczekuje się od poprawki: dopisać plik do T24 albo usunąć odwołanie w T21.

### 20. T6 tworzy tylko 4 etykiety stanu – Drobna
- Punkt checklisty: B1.
- Miejsce w planie: T6.
- Problem: `repo-kontekst.md` wymienia 7 brakujących etykiet przed E4 („część tworzona w E4”). Plan zakłada, że E4 utworzyło `plan-w-toku`, `plan-do-akceptacji`, `plan-eskalacja`, bez sprawdzenia.
- Czego oczekuje się od poprawki: „utwórz wszystkie brakujące etykiety z §3 procedury” i lista w dowodzie.

### 21. Kontrola neutralności `rdzen/` w F0 tylko ręcznym `grep` – Drobna
- Punkt checklisty: D2.
- Miejsce w planie: T2, T5, T10.
- Problem: E3.1 łączy `rdzen/` z kontrolą CI „bez treści projektowych”; plan dodaje do `rdzen/` pliki w F0 (T2, T5), a kontrolę CI dopiero w F1 (T10).
- Czego oczekuje się od poprawki: w T2 prosty test Vitest (np. `tests/rdzen-neutralnosc.test.ts` czytający `zakazane_w_rdzeniu` z adaptera), który działa w „Aplikacja” już w F0; T10 go przejmuje.

### 22. Grupa etykiet `stan` a „przywróć poprzednią etykietę” po `proces-blad` – Drobna
- Punkt checklisty: B1.
- Miejsce w planie: T14, T16.
- Problem: w grupie wykluczającej ustawienie `proces-blad` usuwa poprzednią etykietę stanu, a §3 procedury każe człowiekowi ją przywrócić. Nigdzie nie zapisuje się, jaka była.
- Czego oczekuje się od poprawki: komentarz `proces-blad` zawiera poprzednią etykietę stanu; test w T16.

### 23. Odnośnik do briefu w nagłówku planu wskazuje gałąź roboczą – Drobna
- Punkt checklisty: A1 (E8 krok 1: zadania linkują do plików na `main`).
- Miejsce w planie: nagłówek („Brief: … /blob/plan/rdzen-workflow/…”).
- Problem: po scaleniu PR #85 i usunięciu gałęzi odnośnik przestanie działać.
- Czego oczekuje się od poprawki: odnośnik względny (`docs/plany/brief-rdzen-workflow.md`) albo do `main`.

## Pytania do właściciela (Reguła 9)

- **W1 – Recenzent CI dla PR z Cursora na Groku/Composerze (D8, uwaga 10).** Propozycja: autor Grok → recenzent `composer-2.5`, autor Composer → `grok-4.7`; model spoza puli (cena API) tylko na żądanie właściciela. (dlaczego: zachowuje regułę „recenzent ≠ rodzina autora” i nie dokłada kosztu API przy każdym pushu.)
- **W2 – Zakres CODEOWNERS (uwaga 15).** Propozycja: wąski zakres – `/rdzen/`, `/docs/adapter-rdzenia.json`, `/.github/workflows/`, `/.github/CODEOWNERS` (obok `supabase/`); `.claude/`, `AGENTS.md`, `CLAUDE.md`, `docs/procedury/` bez wymogu Code Owners, z kontrolą „Rdzeń” jako wymaganą. (dlaczego: chroni to, co zmienia automat i bramy, a nie zatrzymuje każdego PR z dokumentacją na Pascalu.)
- **W3 – Tożsamość Grok Bota w GitHub i przekazanie recenzji (uwaga 1).** Propozycja: Grok Bot nie pisze do repozytorium; po recenzji wywołuje `workflow_dispatch` osobnym, wąskim poświadczeniem (tylko Actions: write) z raportem jako wejściem, a zapis pliku i decyzję robi workflow; wyzwalaczem recenzji jest etykieta ustawiona przez aplikację Linear. (dlaczego: zgodne z zasadą „recenzent tylko do odczytu, zapisuje orkiestrator” i E3.2, a commit nie idzie jako Pascal.)
- **W4 – Poświadczenie dla PR tworzonych przez workflowy (uwaga 2).** Propozycja: jedna GitHub App „orkiestrator” (Contents, Pull requests, Issues: read/write) zamiast fine-grained PAT; `claude-code.yml` przyjmuje `labeled` także od tej aplikacji. (dlaczego: PR uruchamiają CI, a ich autorem nie jest Pascal, więc może je zatwierdzić jako Code Owner.)
