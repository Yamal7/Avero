# Runda 1

## Recenzja planu: Rdzeń workflow AI (pętle wielokrotnego użytku) – runda 1

Runda 1 · Plan: `plan-rdzen-workflow.md` (wersja 1, 2026-12-12) · Brief: `brief-rdzen-workflow.md` (wersja 2, z decyzjami E3) · Kontekst repo: `repo-kontekst.md` + zrzut `repo-main/` (`Yamal7/Avero`, `main`)

Status: DO POPRAWY

Uwagi: 8 blokujących, 8 istotnych, 7 drobnych.

### Checklista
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

### Uwagi z poprzedniej rundy (runda 2+)
| Nr | Status | Komentarz |
| --- | --- | --- |
| — | — | Runda 1 – nie dotyczy. |

### Nowe uwagi

#### 1. Kontrakt Grok Bot ↔ workflow w F1 nie jest wykonalny w opisanej postaci – Blokująca
- Punkt checklisty: A4 ★ (E3.2, E3.3), D3 ★, A1 ★ (decyzja „planowanie uruchamiane komendą na końcu czatu”).
- Miejsce w planie: założenie 4, T17 („oczekiwanie na plik `recenzja-briefu-<nazwa>.md` od Grok Bota”), T18 („czeka na plik `recenzja-planu-<nazwa>-r<N>.md` od Grok Bota”), T20, D3, D7.
- Problem:
  1. **Kto uruchamia recenzenta.** E3.2 mówi, że „uruchamianiem ról steruje workflow GitHub Actions”. W planie workflow ustawia etykietę i *czeka* na plik; nie ma kroku, w którym workflow wywołuje Grok Bota. W praktyce Grok Bota uruchomi jego własny wyzwalacz z Linear (§8 procedury), czyli rolę dalej uruchamia bot, a nie kod.
  2. **Tożsamość w GitHub.** T20 każe Grok Botowi zapisać raport jako plik na gałęzi `plan/<nazwa>` i wywołać `workflow_dispatch`. Żadne zadanie nie tworzy dla Grok Bota poświadczenia GitHub (T13 wymienia tylko `LINEAR_ORKIESTRATOR_TOKEN`, `CURSOR_API_KEY`, `VERCEL_AUTOMATION_BYPASS_SECRET`, `ORKIESTRATOR_GH_TOKEN` z uprawnieniem Issues), a `repo-kontekst.md` pokazuje, że dziś Grok Bot działa na koncie Pascala. Commit/dispatch „jako Pascal” powtarza w GitHub ten sam problem, który E3.3 rozwiązuje w Linear.
  3. **Rola recenzenta jest tylko do odczytu.** Skill `recenzja-planu` (zasada 1) i procedura (E2/E6) mówią, że raport zapisuje orkiestrator, a nie recenzent. T20 przenosi zapis na recenzenta.
  4. **Brak bezpiecznika czasu dla czekania na Grok Bota.** `limit_czasu_etapu` i „jedno ponowienie → `proces-blad`” są opisane tylko dla planisty (T18). Jeśli Grok Bot nie odpowie, zadanie wisi w `brief-recenzja`/`plan-w-toku` bez końca.
  5. **Komenda z czatu.** W F1 ktoś musi założyć zadanie z etykietą `brief` po zakończeniu czatu. Założenie 4 zabrania Grok Botowi zmiany etykiet stanu, a żadne zadanie nie opisuje, kto/co zamienia „komendę na końcu czatu” na zadanie z `brief`.
- Czego oczekuje się od poprawki: osobne zadanie (albo rozszerzenie T13 + T20) z jednoznacznym kontraktem: (a) jak workflow wyzwala recenzję (np. komentarz/etykieta ustawiona tokenem aplikacji, na którą reaguje wyzwalacz Grok Bota) i jak to pogodzić z E3.2 albo jawna decyzja do akceptacji, że wyzwalacz recenzentów zostaje w Grok Bocie; (b) osobne poświadczenie GitHub dla Grok Bota (nie konto Pascala) albo przekazanie raportu do workflowu bez zapisu przez recenzenta (np. wejście `workflow_dispatch`, które zapisuje workflow); (c) limit czasu czekania na recenzję z przejściem do `proces-blad`; (d) wykonawca „komendy na końcu czatu” w F1 zgodny z założeniem 4. Propozycja rozstrzygnięcia – pytanie W3.

#### 2. Tokeny GitHub dla PR i pushy tworzonych przez workflowy oraz warunek joba fallbacku – Blokująca
- Punkt checklisty: D3 ★, B1 ★.
- Miejsce w planie: T13 (pkt 5), T17 (draft PR planowania), T19, T21, T32, ryzyko „Zdarzenia tworzone przez `GITHUB_TOKEN`…”.
- Problem:
  1. Plan sam zapisuje, że zdarzenia z `GITHUB_TOKEN` nie uruchamiają innych workflowów, ale rozwiązuje to tylko dla etykiety issue w T24. PR Cursora w T21, gałąź i draft PR planowania w T17 oraz PR `copier update` w T32 nie mają wskazanego tokenu. Jeśli powstaną na `GITHUB_TOKEN`, `ci.yml` („Aplikacja”, „Baza danych” – kontrole wymagane przez ochronę `main`), `pr-body.yml` i `agent-labels.yml` nie wystartują: PR nie da się scalić, a kryterium T21 „te same kontrole co przy Claude Code” (kryterium sukcesu briefu) jest nieosiągalne. Dzisiejszy `claude-code.yml` działa tylko dlatego, że „push i PR idą tokenem aplikacji Claude” (komentarz w pliku), a `linear-plan-sync.yml` używa osobnego `LINEAR_PLAN_PR_TOKEN`.
  2. `ORKIESTRATOR_GH_TOKEN` z T13 ma tylko Issues (read/write) – nie wystarczy do pushu ani `gh pr create`.
  3. Jeśli zamiast tego użyty zostanie fine-grained PAT Pascala, autorem PR jest Pascal; po T12 („Require review from Code Owners”) Pascal nie zatwierdzi własnego PR dla ścieżek z T11 – zostaje obejście administratora.
  4. T21: job `cursor` z `needs: claude` nie uruchomi się, gdy job `claude` zakończy się porażką (a przy limicie właśnie tak kończy się dziś – krok „Limit subskrypcji” ma `if: failure()`). Bez `if: always() && needs.claude.outputs.limit == 'true'` (lub `failure()`) fallback nigdy nie ruszy; test z `wymus_fallback` może tego nie wykryć, jeśli wymusza ścieżkę bez porażki joba `claude`.
- Czego oczekuje się od poprawki: T13 tworzy jedno poświadczenie automatu z Contents + Pull requests + Issues (read/write), najlepiej jako GitHub App (autor PR ≠ Pascal, więc Code Owners da się spełnić); T17, T21, T32 wskazują je wprost; T21 ma w kryterium przebieg, w którym job `claude` faktycznie kończy się porażką limitu (albo symulowaną porażką), a job `cursor` startuje i jego PR uruchamia `ci.yml`. Jeśli wybrana zostanie GitHub App, T24 musi też zmienić warunek `github.event.sender.type == 'User'` w `claude-code.yml` dla tej aplikacji. Propozycja – pytanie W4.

#### 3. Prototyp T5 nie weryfikuje najbardziej ryzykownego założenia – Blokująca
- Punkt checklisty: C1 ★.
- Miejsce w planie: sekcja „Ryzyka” (wiersz „Najbardziej ryzykowne”), T5, T16, T13.
- Problem: założenie brzmi „historia Linear pozwala odróżnić zmianę etykiety przez Pascala od zmiany przez orkiestratora”. T5 uruchamia CLI tylko na `KRA-78 brief-zatwierdzony`, gdzie obie zmiany szły z konta Pascala, więc oczekiwany wynik to `nierozstrzygalny`. To sprawdza jedynie istnienie pól `actor`/`botActor`, a nie rozróżnienie aplikacji `actor=app` od właściciela. Właściwa weryfikacja jest dopiero w kryterium T16, po T8 (retro F0), T9, T13, T14, T15 – czyli po zbudowaniu dużej części F1. Brama T8 decyduje o starcie F1 bez danych o tym ryzyku.
- Czego oczekuje się od poprawki: przenieść utworzenie aplikacji OAuth Linear `actor=app` (dziś T13 pkt 1–2) do F0 jako część T5 albo osobne zadanie przed T8; kryterium T5: na zadaniu testowym ta sama etykieta ustawiona raz ręcznie przez Pascala, raz tokenem aplikacji → CLI zwraca odpowiednio `wlasciciel` i `inny`, wynik w komentarzu i w retro T8 (punkt e). Koszt: kilka minut konfiguracji, bez zmian w kodzie produkcyjnym.

#### 4. T24 nie wykonuje ścieżki ani wykonawcy zadania – Blokująca
- Punkt checklisty: A1 ★ (decyzja briefu: „ścieżkę przypisuje planista… orkiestrator tylko ją wykonuje”); plan prowadzi do złego produktu.
- Miejsce w planie: T24 (opis i kryterium), założenie 5, tabela „Pokrycie briefu” (wiersz o ścieżce → T2, T19, T24).
- Problem: T24 dla *każdego* gotowego zadania zakłada issue GitHub z `agent:claude`. Nie czyta etykiety `sciezka:*` ani pola „Wykonawca”. Skutki: (a) zadania z `.github/workflows/` (w tym planie 15 zadań ma wykonawcę `agent:cursor`) trafią do aplikacji Claude, która według `docs/AGENCI.md` › „Hooki w przebiegu Actions” nie może zmieniać workflowów – przebieg się nie powiedzie; (b) zadania `konfiguracja-reczna`, `operacja-orkiestratora`, `pilotaz`, `przeglad-wlasciciela` (np. T12, T13, T14, T28) zostaną wysłane do agenta kodującego; (c) etap `recenzja-designu` nie ma w procesie realizacji żadnego wyzwalacza.
- Czego oczekuje się od poprawki: T24 wybiera dyspozycję według ścieżki i wykonawcy z zadania Linear (np. `implementacja…` + `agent:claude` → issue z `agent:claude`; `agent:cursor` → kolejka Cursor/raport do orkiestratora; `konfiguracja-reczna` → komentarz do właściciela; `operacja-orkiestratora` → orkiestrator), a kryterium ma test dla każdego rodzaju ścieżki z katalogu. E8 (T19) musi przenosić pole „Wykonawca” do zadania Linear (dziś parsuje tylko Opis, Kryterium, Ścieżkę, Zależy od, Sekwencyjne).

#### 5. Ścieżki zadań dokumentacyjnych pomijają etap obowiązkowy z własnego katalogu – Blokująca
- Punkt checklisty: B3 ★.
- Miejsce w planie: sekcja „Katalog etapów” (wiersz `odbior`: „każdy PR agenta”), T3, T8, T11, T20 (ścieżka `dokumentacja → przeglad-wlasciciela`).
- Problem: T3, T8, T11 i T20 to PR wykonywane przez agenta (`agent:claude` / `agent:cursor`), a ich ścieżka nie ma `odbior`, który katalog oznacza jako obowiązkowy dla każdego PR agenta. Dodatkowo `AGENTS.md`/obieg PR wymaga werdyktu odbioru w opisie PR. Ścieżka jest niespójna z katalogiem, który sam plan każe zapisać w T2.
- Czego oczekuje się od poprawki: albo dopisać `odbior` do ścieżek T3, T8, T11, T20, albo zmienić w katalogu warunek obowiązkowości `odbior` (np. „każdy PR agenta zmieniający kod”) i uzasadnić; to samo sprawdzić dla każdej ścieżki planu.

#### 6. Kryteria ukończenia sprzeczne z innymi zadaniami albo nieosiągalne – Blokująca
- Punkt checklisty: B1 ★.
- Miejsce w planie: T19 (kryterium i pliki), T5 (dane testowe), T10 (`sprawdz-neutralnosc.mjs` na `rdzen/**`), T26.
- Problem:
  1. T19: „danymi testowymi jest ten plan”, test w `rdzen/testy/zadania-z-planu.test.ts`. Ten plan zawiera „Avero”, „KRA-78”, „Kranz_” itd., czyli słowa z `zakazane_w_rdzeniu` (T1). Jeśli plan trafi jako fixture do `rdzen/`, kontrola „Rdzeń” z T10 będzie czerwona; jeśli test czyta plik z `docs/plany/`, test rdzenia zależy od pliku projektu i przestanie działać w szablonie Copier (T30). Dodatkowo stała „33 zadania” przestanie się zgadzać po każdej rundzie poprawek planu. To samo ryzyko dotyczy danych przykładowych w T5 (historia z `KRA-78`).
  2. T26: `metryki.mjs` ma działać „bez sieci” na danych z `gh pr list` i komentarzy workflowu, ale metoda czasu Pascala z założenia 10 wymaga zdarzeń z Linear (komentarze, zmiany etykiet bram). Kryterium „sekcja z czterema liczbami” nie jest osiągalne z wymienionych źródeł.
- Czego oczekuje się od poprawki: T19 – neutralny, syntetyczny fixture w `rdzen/testy/` (np. 4–5 zadań z zależnościami i cyklem do wykrycia) oraz osobny jednorazowy dowód na prawdziwym planie w opisie PR; T5 – dane testowe bez identyfikatorów projektu. T26 – wskazać krok pobierający zdarzenia z Linear (z `LINEAR_API_KEY`, tylko odczyt) do pliku wejściowego, a `metryki.mjs` liczy z plików; kryterium zawiera tę ścieżkę danych.

#### 7. F2: szablon Copier nie przenosi automatyzacji, a T33 nie sprawdza kryterium sukcesu – Blokująca
- Punkt checklisty: A1 ★ (kryterium briefu utrzymane w E3.7: „rdzeń działa w drugim projekcie po zmianie wyłącznie adaptera”), D3 ★.
- Miejsce w planie: T29, T30, T33.
- Problem:
  1. T30 wylicza zawartość szablonu: skille, procedury, katalog etapów, skrypty i testy. Brakuje workflowów rdzenia (`planowanie.yml`, `realizacja.yml`, `rdzen.yml`, `recenzja-kodu.yml`, job fallbacku w `claude-code.yml`, `rdzen-aktualizacja.yml`). T33 wymaga jednak, by brief drugiego projektu przeszedł E1–E4 „przez `planowanie.yml`”, którego w drugim projekcie nie będzie.
  2. Drugi projekt potrzebuje też sekretów (`LINEAR_ORKIESTRATOR_TOKEN`, `CURSOR_API_KEY`, token PR z uwagi 2), grupy etykiet `stan` w swoim zespole Linear i wpisu w instrukcji Grok Bota. Żadne zadanie tego nie robi, a kryterium „jedyne pliki spoza szablonu to adapter i `.copier-answers.yml`” nie mówi nic o krokach ręcznych, które też są „zmianą poza adapterem”.
  3. Kryterium T33 kończy się na `plan-w-toku` (E1–E4): nie sprawdza planowania (E5–E8) ani realizacji, czyli „rdzeń działa” jest sprawdzony w małej części.
  4. T29 nie daje aplikacji Claude GitHub ani Cursorowi dostępu do nowego repozytorium rdzenia, a T30–T33 mają wykonawcę `agent:cursor` w tym repozytorium.
- Czego oczekuje się od poprawki: T30 włącza workflowy rdzenia do szablonu (z parametrami z adaptera); nowe zadanie „konfiguracja ręczna drugiego projektu” (sekrety, etykiety, wyzwalacz Grok Bota) z listą kroków jako częścią adaptera; kryterium T33: brief drugiego projektu dochodzi do `zadania-utworzone` i co najmniej jedno zadanie kończy się PR przechodzącym kontrole, bez zmian w plikach z szablonu; T29 obejmuje dostęp agentów do nowego repozytorium.

#### 8. Brakujące zależności – Blokująca
- Punkt checklisty: B4 ★.
- Miejsce w planie: T20, T26 (pola „Zależy od”).
- Problem: kryterium T20 wymaga, żeby „testowe zadanie z T17–T18 przeszło recenzję planu wykonaną przez Grok Bota i workflow sam podjął decyzję po rundzie” – to funkcja T18, a T20 zależy tylko od T17. T26 liczy „rundy recenzji planu na brief” z komentarzy workflowu planowania, które pisze T18 („Runda N/3”), a zależy od T17 i T21. Bez tych relacji E8 utworzy w Linear zadania, które orkiestrator uzna za gotowe za wcześnie.
- Czego oczekuje się od poprawki: dopisać T20 → T18 i T26 → T18; sprawdzić pozostałe kryteria pod kątem zadań, z których korzystają (lista zależności ma odpowiadać kryteriom, nie tylko opisom).

#### 9. Jedna grupa `concurrency` `claude-subskrypcja` gubi oczekujące przebiegi – Istotna
- Punkt checklisty: C2.
- Miejsce w planie: T18 („ta sama grupa `concurrency` `claude-subskrypcja`”), T24 (`limit_rownoleglych_zadan` = 2, brief: 2–3), T1.
- Problem: w GitHub Actions grupa `concurrency` trzyma najwyżej jeden przebieg aktywny i jeden oczekujący; nowy oczekujący anuluje poprzedni oczekujący (także przy `cancel-in-progress: false`). Planista z T18 + 2–3 zadania z T24 w tej samej grupie oznaczają ciche anulowanie przebiegów i zadania, które nigdy nie wystartują. Dodatkowo „2–3 równolegle” jest fikcją przy jednym slocie subskrypcji, a `docs/AGENCI.md` mówi „gdy jeden już trwa, kolejne zadanie idzie od razu na Cursor” – T24 tej reguły nie stosuje.
- Czego oczekuje się od poprawki: T24 przed dyspozycją sprawdza przebiegi `claude-code.yml` w toku i w kolejce (API Actions) i wysyła na Claude tylko przy wolnym slocie, resztę zostawia w kolejce albo kieruje na Cursor zgodnie z `docs/AGENCI.md`; T18 robi to samo dla planisty; ryzyko zapisane w sekcji „Ryzyka”.

#### 10. Recenzja kodu w CI: wyścig z etykietą `model:*` i nieujawniony koszt D8 – Istotna
- Punkt checklisty: C2.
- Miejsce w planie: T22, T15, D8.
- Problem: (a) `recenzja-kodu.yml` i `agent-labels.yml` startują na tym samym zdarzeniu `pull_request`; przy otwarciu PR etykiety `model:*` może jeszcze nie być, a T22 traktuje jej brak jako błąd. (b) D8 wybiera dla autorów z rodziny Grok/Composer model „spoza rodzin Claude i Grok dostępny w Cursor CLI”. Według `docs/AGENCI.md` › „Pula Cursora” pula wliczona obejmuje tylko Grok 4.x i Composer 2.5; inne modele idą z ceny API. Uzasadnienie D8 („bez nowego dostawcy”) pomija ten koszt, a recenzja uruchamia się przy każdym pushu.
- Czego oczekuje się od poprawki: T22 ustala rodzinę autora z sekcji „## Agent” opisu PR tą samą funkcją, której używa `scripts/agent-labels.mjs` (bez czekania na etykietę), albo uruchamia się na `labeled`; D8 dostaje wariant z modelem z puli i jawny koszt (pytanie W1).

#### 11. Dostępność i koszt Cursor CLI z modelem Claude weryfikowane dopiero w środku F1 – Istotna
- Punkt checklisty: C2.
- Miejsce w planie: T21, T13 (pkt 6), D6, ryzyko „Cursor CLI z modelem Claude rozlicza się po cenie API”.
- Problem: E3.5 opiera fallback na Cursor CLI w trybie bezgłowym z modelem Claude. Konto działa na puli z subskrypcji X (`docs/AGENCI.md`), gdzie modele Claude idą „z kredytu przedpłaconego”; plan zakłada „limit wydatków na żądanie w panelu Cursora”, nie sprawdzając, czy taki limit istnieje dla tego planu i czy `CURSOR_API_KEY` w CLI pozwala wybrać model Claude. Pierwsza próba jest w T21, po T13 i T15.
- Czego oczekuje się od poprawki: krótki krok weryfikujący na początku F1 (albo w F0 lokalnie): `agent --list-models` i jedno wywołanie `agent -p --model <claude>` kluczem API, zapis kosztu jednego przebiegu i dostępnego mechanizmu limitu; jeśli limitu nie ma – `CURSOR_FALLBACK=off` domyślnie i decyzja Pascala.

#### 12. T23: sekret obejścia ochrony Vercel dostępny dla kodu z gałęzi PR – Istotna
- Punkt checklisty: C2.
- Miejsce w planie: T23, T13 (pkt 4).
- Problem: job na `deployment_status` ma dostęp do sekretów i według opisu uruchamia `playwright.config.ts` i `e2e/` z commitu wdrożenia, czyli z kodu napisanego przez agenta w PR. Dzisiejszy `ui-screenshots.yml` działa na `pull_request` bez sekretów. Po zmianie zmodyfikowany w PR plik konfiguracji może odczytać lub wysłać `VERCEL_AUTOMATION_BYPASS_SECRET`. Plan nie opisuje też, jak z `deployment_status` (SHA, bez numeru PR) znaleźć PR do komentarza.
- Czego oczekuje się od poprawki: job pobiera `playwright.config.ts`, `e2e/` i `scripts/changed-screens.mjs` z `main`, a z PR bierze tylko listę zmienionych plików; uprawnienia joba minimalne; krok mapowania SHA → PR (`gh api repos/{repo}/commits/{sha}/pulls`) w opisie i kryterium.

#### 13. T17 za duże na jedną pętlę kodującą – Istotna
- Punkt checklisty: B2.
- Miejsce w planie: T17.
- Problem: jeden PR ma dostarczyć nowy workflow, klienta GraphQL Linear, logikę E1, K1, E4 (dosłowne przepisanie), E7, cofanie bram, `proces-blad`, tryb `DRY_RUN` oraz przebieg na żywo. To kilka niezależnych przyrostów z różnym ryzykiem; przy limicie 3 rund recenzji i 3 prób CI jest wysokie ryzyko eskalacji.
- Czego oczekuje się od poprawki: podział np. T17a `linear.mjs` + szkielet workflowu z `DRY_RUN` i cofaniem bramy; T17b E1 + gałąź + draft PR; T17c K1 + E4 + E7. Zależności i sekwencyjność odpowiednio.

#### 14. Cykl życia tokenu aplikacji Linear – Istotna
- Punkt checklisty: C2.
- Miejsce w planie: T13 (pkt 1), T17.
- Problem: plan zapisuje token aplikacji OAuth z `actor=app` jako stały sekret. Tokeny OAuth aplikacji Linear mogą mieć ograniczony czas ważności (odświeżanie / tokeny z poświadczeń klienta) – plan tego nie sprawdza i nie ma kroku odświeżania. Wygaśnięcie zatrzyma cały automat bez sygnału innego niż `proces-blad`, a tego nie da się ustawić bez ważnego tokenu.
- Czego oczekuje się od poprawki: w T13 sprawdzić i zapisać typ i ważność tokenu; jeśli wygasa – krok uzyskania tokenu w workflowie (client credentials z `client_id`/`client_secret` w sekretach) albo przypomnienie o rotacji; obsługa błędu 401 jako osobny komunikat w raporcie.

#### 15. Rozszerzenie CODEOWNERS zmienia model scalania, a nie jest decyzją do akceptacji – Istotna
- Punkt checklisty: C3.
- Miejsce w planie: T11, T12, ryzyko „Wymóg recenzji Code Owners…” („świadomie przyjęte w E3.3”).
- Problem: E3.3 mówi „`CODEOWNERS` i ochrona `main`” bez zakresu. T11 obejmuje całe `/.claude/`, `/docs/procedury/`, `/.github/workflows/`, `/AGENTS.md`, `/CLAUDE.md`. Po T12 Manager Projektu nie scali żadnego PR, który dotyka tych ścieżek – w tym planie dotyczy to większości zadań T9–T33 – co stoi w napięciu z celem briefu („minimalny udział Pascala, ograniczony do kontroli”). Plan zapisuje to jako przyjęte w E3, choć E3 tego zakresu nie ustaliło.
- Czego oczekuje się od poprawki: przenieść zakres CODEOWNERS do sekcji „Decyzje do akceptacji” jako D9 z wariantami (szeroki / wąski) i propozycją (pytanie W2).

#### 16. F0: nie wiadomo, kto i gdzie uruchamia planistę i CLI – Istotna
- Punkt checklisty: C2.
- Miejsce w planie: T6 („planista: Claude Code w `Plan Mode`”), T5 („Pascal uruchamia CLI lokalnie”), T16 (dwa uruchomienia CLI przez Pascala).
- Problem: Grok Bot nie uruchamia Claude Code; `claude-code.yml` jest workflowem wykonawcy (otwiera PR), a nie planisty w `Plan Mode`. Jeśli planistę w F0 uruchamia Pascal lokalnie, jego czas wchodzi do metryki „czas Pascala na funkcję” z F0 i zawyża próg ustalany w T8, a plan tego nie rozróżnia. T5 i T16 też opierają dowód na ręcznych uruchomieniach przez Pascala.
- Czego oczekuje się od poprawki: wskazać w T6 miejsce uruchomienia planisty (lokalnie przez Pascala albo `workflow_dispatch` z `claude -p --permission-mode plan`) i oznaczyć te zdarzenia w dzienniku jako „obsługa pilota”, liczone osobno od czasu Pascala na funkcję; dla T5/T16 rozważyć uruchomienie CLI jako `workflow_dispatch` z `LINEAR_API_KEY` (tylko odczyt).

#### 17. T13: liczba sekretów w kryterium nie zgadza się z opisem – Drobna
- Punkt checklisty: B1.
- Miejsce w planie: T13.
- Problem: kryterium mówi o „5 nazwach sekretów”, opis tworzy 4 (`LINEAR_ORKIESTRATOR_TOKEN`, `CURSOR_API_KEY`, `VERCEL_AUTOMATION_BYPASS_SECRET`, `ORKIESTRATOR_GH_TOKEN`).
- Czego oczekuje się od poprawki: wyrównać liczbę (po uwadze 2 lista i tak się zmieni).

#### 18. Lista `zakazane_w_rdzeniu` nie obejmuje imienia właściciela i loginu – Drobna
- Punkt checklisty: A1 (rdzeń bez treści projektowych).
- Miejsce w planie: T1, T9.
- Problem: `docs/procedury/proces-planowania.md` §2 ma w tabeli przykład `wlasciciel | Pascal`; T9 przenosi ten plik do `rdzen/procedury/`. Lista zakazanych słów nie zawiera „Pascal” ani „Yamal7”, więc kontrola z T10 tego nie wykryje.
- Czego oczekuje się od poprawki: dopisać „Pascal”, „Yamal7” do listy i w T9 zamienić przykład na neutralny.

#### 19. T21 deklaruje, że `claude-code.yml` zmienia też T24, a T24 nie ma go na liście plików – Drobna
- Punkt checklisty: B5.
- Miejsce w planie: T21 („Sekwencyjne”), T24 („Pliki”).
- Problem: niespójność list plików; po uwadze 2 pkt 4 T24 faktycznie może musieć zmienić warunek w `claude-code.yml`.
- Czego oczekuje się od poprawki: dopisać plik do T24 albo usunąć odwołanie w T21.

#### 20. T6 tworzy tylko 4 etykiety stanu – Drobna
- Punkt checklisty: B1.
- Miejsce w planie: T6.
- Problem: `repo-kontekst.md` wymienia 7 brakujących etykiet przed E4 („część tworzona w E4”). Plan zakłada, że E4 utworzyło `plan-w-toku`, `plan-do-akceptacji`, `plan-eskalacja`, bez sprawdzenia.
- Czego oczekuje się od poprawki: „utwórz wszystkie brakujące etykiety z §3 procedury” i lista w dowodzie.

#### 21. Kontrola neutralności `rdzen/` w F0 tylko ręcznym `grep` – Drobna
- Punkt checklisty: D2.
- Miejsce w planie: T2, T5, T10.
- Problem: E3.1 łączy `rdzen/` z kontrolą CI „bez treści projektowych”; plan dodaje do `rdzen/` pliki w F0 (T2, T5), a kontrolę CI dopiero w F1 (T10).
- Czego oczekuje się od poprawki: w T2 prosty test Vitest (np. `tests/rdzen-neutralnosc.test.ts` czytający `zakazane_w_rdzeniu` z adaptera), który działa w „Aplikacja” już w F0; T10 go przejmuje.

#### 22. Grupa etykiet `stan` a „przywróć poprzednią etykietę” po `proces-blad` – Drobna
- Punkt checklisty: B1.
- Miejsce w planie: T14, T16.
- Problem: w grupie wykluczającej ustawienie `proces-blad` usuwa poprzednią etykietę stanu, a §3 procedury każe człowiekowi ją przywrócić. Nigdzie nie zapisuje się, jaka była.
- Czego oczekuje się od poprawki: komentarz `proces-blad` zawiera poprzednią etykietę stanu; test w T16.

#### 23. Odnośnik do briefu w nagłówku planu wskazuje gałąź roboczą – Drobna
- Punkt checklisty: A1 (E8 krok 1: zadania linkują do plików na `main`).
- Miejsce w planie: nagłówek („Brief: … /blob/plan/rdzen-workflow/…”).
- Problem: po scaleniu PR #85 i usunięciu gałęzi odnośnik przestanie działać.
- Czego oczekuje się od poprawki: odnośnik względny (`docs/plany/brief-rdzen-workflow.md`) albo do `main`.

### Pytania do właściciela (Reguła 9)

- **W1 – Recenzent CI dla PR z Cursora na Groku/Composerze (D8, uwaga 10).** Propozycja: autor Grok → recenzent `composer-2.5`, autor Composer → `grok-4.7`; model spoza puli (cena API) tylko na żądanie właściciela. (dlaczego: zachowuje regułę „recenzent ≠ rodzina autora” i nie dokłada kosztu API przy każdym pushu.)
- **W2 – Zakres CODEOWNERS (uwaga 15).** Propozycja: wąski zakres – `/rdzen/`, `/docs/adapter-rdzenia.json`, `/.github/workflows/`, `/.github/CODEOWNERS` (obok `supabase/`); `.claude/`, `AGENTS.md`, `CLAUDE.md`, `docs/procedury/` bez wymogu Code Owners, z kontrolą „Rdzeń” jako wymaganą. (dlaczego: chroni to, co zmienia automat i bramy, a nie zatrzymuje każdego PR z dokumentacją na Pascalu.)
- **W3 – Tożsamość Grok Bota w GitHub i przekazanie recenzji (uwaga 1).** Propozycja: Grok Bot nie pisze do repozytorium; po recenzji wywołuje `workflow_dispatch` osobnym, wąskim poświadczeniem (tylko Actions: write) z raportem jako wejściem, a zapis pliku i decyzję robi workflow; wyzwalaczem recenzji jest etykieta ustawiona przez aplikację Linear. (dlaczego: zgodne z zasadą „recenzent tylko do odczytu, zapisuje orkiestrator” i E3.2, a commit nie idzie jako Pascal.)
- **W4 – Poświadczenie dla PR tworzonych przez workflowy (uwaga 2).** Propozycja: jedna GitHub App „orkiestrator” (Contents, Pull requests, Issues: read/write) zamiast fine-grained PAT; `claude-code.yml` przyjmuje `labeled` także od tej aplikacji. (dlaczego: PR uruchamiają CI, a ich autorem nie jest Pascal, więc może je zatwierdzić jako Code Owner.)

# Runda 2

## Recenzja planu: Rdzeń workflow AI (pętle wielokrotnego użytku) – runda 2

Runda 2 · Plan: `plan-rdzen-workflow.md` (wersja 2, 2026-12-12, T1–T39) · Brief: `brief-rdzen-workflow.md` (wersja 2, z decyzjami E3) · Poprzednia runda: `recenzja-planu-r1.md` (8 blokujących, 8 istotnych, 7 drobnych) · Kontekst repo: `repo-kontekst.md` + zrzut `repo-main/` (`Yamal7/Avero`, `main`)

Status: DO POPRAWY

Uwagi rundy 2: 5 blokujących (3 nowe, 2 pozostałości uwag blokujących z rundy 1), 1 istotna (pozostałość uwagi 4 z rundy 1), 0 drobnych. Zgodnie z zasadą rund 2+ nowe uwagi zgłaszane są tylko jako blokujące, a drobne nowe obserwacje pominięto.

Sprawdzenie mechaniczne (skrypt `sprawdz-cykle.js` na planie v2): 39 zadań, numeracja ciągła, brak odwołań do nieistniejących zadań, brak cykli, brak zależności „w przód”.

### Checklista
| Punkt | Wynik | Uwaga |
| --- | --- | --- |
| A1 ★ | niespełniony (NIE) | 25, 27 – „rdzeń działa w drugim projekcie po zmianie wyłącznie adaptera” (utrzymane w E3.7) jest nieosiągalne w T39; zlecanie zadań `agent:claude` z Linear przez Actions (T29) nie ruszy. |
| A2 ★ | spełniony (TAK) | Zadania T1–T39 mieszczą się w zakresie briefu i E3; „Poza zakresem” jawnie wyłącza funkcje pilotów, model-recenzenta designu i zmiany `linear-plan-sync`. |
| A3 ★ | spełniony (TAK) | Brak symlinków/submodułów, oceny liczbowej, `.cursor/rules/`, recenzenta z prawem edycji (D10-C odrzucone wprost), nowych stałych agentów; Copier zamiast własnej synchronizacji między repo. |
| A4 ★ | spełniony (TAK) | E3.1–E3.9 mają pokrycie (tabela „Pokrycie briefu i decyzji E3” zgodna z treścią zadań); pytania W1–W4 z rundy 1 przeniesione do D8–D11 z propozycjami. |
| B1 ★ | niespełniony (NIE) | 24, 25, 26, 27 |
| B2 | spełniony (TAK) | Dawne T17 podzielone na T19–T24; pozostałe zadania mają jeden PR lub są krokami bez PR. |
| B3 ★ | spełniony (TAK) | Wszystkie ścieżki używają wyłącznie etapów z katalogu; każde zadanie z PR agenta kończy się `odbior → przeglad-wlasciciela`; T28 ma `recenzja-designu`. |
| B4 ★ | niespełniony (NIE) | 28 – kryterium T21 wymaga wyzwalacza Grok Bota tworzonego dopiero w T25, a T25 zależy od T21. Cykli brak. |
| B5 | spełniony (TAK) | Sekwencyjność oznaczona dla adaptera, `AGENTS.md`, procedur, `planowanie.yml`, `claude-code.yml`, `docs/AGENCI.md`. |
| C1 ★ | spełniony (TAK) | Najbardziej ryzykowne założenie (rozróżnienie `actor=app` od właściciela) weryfikują T5 + T6 w F0, wynik jest punktem (e) bramy T9. |
| C2 | spełniony (TAK) | Pre-mortem: 5 przyczyn, każda z odpowiedzią w zadaniach. |
| C3 | spełniony (TAK) | D1–D12 z wariantami i propozycjami (m.in. D9 zakres CODEOWNERS, D11 aplikacja GitHub, D12 job Cursor CLI). |
| D1 | spełniony (TAK) | M1 daje na `main` adapter, katalog etapów, `proces-realizacji.md` i prototyp autora bramy; M2 – przejście pilota. |
| D2 | spełniony (TAK) | Testy Vitest i `pnpm verify:fast` w kryteriach zadań kodowych; brak osobnego etapu testów na końcu. |
| D3 ★ | niespełniony (NIE) | 25 (akcja `claude-code-action` nie przyjmuje zdarzeń od aplikacji bez `allowed_bots`), 27 (szablon F2 zakłada pliki projektu Avero w drugim projekcie). |

Wynik: 11 × TAK, 4 × NIE (A1 ★, B1 ★, B4 ★, D3 ★).

### Uwagi z poprzedniej rundy (runda 2+)
Statusy: ZAMKNIĘTA = Rozwiązana, CZĘŚCIOWO = Częściowo, OTWARTA = Nierozwiązana.

| Nr | Status | Komentarz |
| --- | --- | --- |
| 1 (B) Kontrakt Grok Bot ↔ workflow | ZAMKNIĘTA | (a) T21: workflow wyzwala recenzję komentarzem aplikacji z markerem; (b) raport jako wejście `workflow_dispatch`, plik zapisuje workflow tokenem aplikacji (recenzent tylko do odczytu, D10-A z uzasadnieniem, że dispatch nie przechodzi bramy; konektor GitHub Grok Bota ma narzędzie `actions_run_trigger`); (c) `limit_czasu_recenzji` → ponowienie → `proces-blad`; (d) T20: zadanie bez etykiety + `nowy-brief`, `brief` ustawia workflow. Kolejność zależności T21/T25 – patrz uwaga 28. |
| 2 (B) Tokeny dla PR z workflowów i warunek fallbacku | CZĘŚCIOWO | Aplikacja „orkiestrator” (T11, D11) użyta w T20–T24, T26, T29, T37; warunek `always() && needs.claude.outputs.limit == 'true'` i `symuluj_limit` z faktyczną porażką joba `claude` – rozwiązane. Pozostaje: T29 zmienia tylko `if` joba w `claude-code.yml`, a sama akcja odrzuca aktora-bota – uwaga 25 (blokująca). |
| 3 (B) Prototyp nie weryfikuje ryzyka | ZAMKNIĘTA | T5 (aplikacja Linear `actor=app`) w F0; T6: ta sama etykieta ręcznie → `wlasciciel`, tokenem aplikacji → `inny`; wynik w retro T9 (e), negatywny = brak startu F1. Moment uruchomienia nowego `rdzen-prototyp.yml` – patrz uwaga 26. |
| 4 (B) Realizacja bez ścieżki i wykonawcy | CZĘŚCIOWO | T24 przenosi Wykonawcę i ścieżkę do Linear, T29 ma dyspozycję dla każdej etykiety wykonawcy i ścieżki z `recenzja-designu`, T26 wykonuje `agent:cursor` w Actions – zakres blokujący rozwiązany. Pozostałość (waga: Istotna): pole „Wykonawca” w planach jest tekstem swobodnym z wartościami złożonymi („`agent:claude` (plik), orkiestrator (instrukcja)” w T25, „Pascal i orkiestrator” w T38, „`agent:claude` (tekst z dziennika), decyzja: Pascal” w T9), a T24 nie określa reguły mapowania na 4 etykiety ani zachowania przy wartości nierozpoznanej; test T24 używa tylko syntetycznych wartości. Oczekiwane: zamknięta lista wartości pola „Wykonawca” w katalogu etapów/skillu `napisz-plan` (np. jedna etykieta główna + opcjonalne „wspólnie z”) i błąd parsera przy wartości spoza listy, z przypadkiem testowym. |
| 5 (B) Brak `odbior` w ścieżkach dokumentacyjnych | ZAMKNIĘTA | T3, T9, T14, T25: `dokumentacja → odbior → przeglad-wlasciciela`; reguła ścieżek pod katalogiem; wszystkie 39 ścieżek sprawdzone – zgodne z katalogiem. |
| 6 (B) Kryteria sprzeczne / nieosiągalne | ZAMKNIĘTA | T24: syntetyczny plan 5 zadań + wariant z cyklem, dowód na prawdziwym planie tylko w opisie PR; T6, T18, T31 na danych syntetycznych (założenie 7); T31 ma ścieżkę danych `linear-zdarzenia.mjs` → plik → `metryki.mjs`. Nowe sprzeczności kryteriów – uwagi 24, 26, 27. |
| 7 (B) F2 bez workflowów, niepełne kryterium | CZĘŚCIOWO | T35 włącza sześć workflowów do szablonu i listę „Podłączenie projektu”, T38 – kroki ręczne, T39 – brief do `zadania-utworzone` i PR zadania, T34 – dostęp agentów. Pozostaje: workflowy szablonu zależą od plików projektu Avero, których szablon nie zawiera, a kryterium T39 zabrania ich dodania – uwaga 27 (blokująca). |
| 8 (B) Brakujące zależności | CZĘŚCIOWO | T25 → T20, T21, T23 i T31 → T6, T23, T26 dopisane; brak cykli i odwołań w przód. Pozostaje: kryterium T21 korzysta z wyniku T25 – uwaga 28 (blokująca). |
| 9 (I) `concurrency` gubi przebiegi | ZAMKNIĘTA | Założenie 13, `slot-claude.mjs` w T23 i T29, przeniesienie grupy na job `claude` w T26, test „slot zajęty”, ryzyko w tabeli. |
| 10 (I) Wyścig z etykietą `model:*`, koszt D8 | ZAMKNIĘTA | T27 ustala rodzinę przez `labelsFor` (funkcja istnieje: `scripts/agent-labels.mjs:12`) bez czekania na etykietę; D8-A tylko pula Cursora, koszt opisany. |
| 11 (I) Cursor CLI sprawdzany za późno | ZAMKNIĘTA | T10 na starcie F1 (przed T11 i T26): modele, cztery wywołania, koszt, limit, rekomendacja `CURSOR_FALLBACK`; D6 zależna od wyniku. |
| 12 (I) Sekret Vercel dla kodu PR | ZAMKNIĘTA | T28: konfiguracja i e2e z `main`, z PR tylko lista plików, mapowanie SHA → PR, minimalne uprawnienia, komentarz w osobnym jobie bez sekretu; kryterium z PR zmieniającym `playwright.config.ts`. |
| 13 (I) T17 za duże | ZAMKNIĘTA | Podział na T19–T24, sekwencyjnie na jednym workflowie. |
| 14 (I) Ważność tokenu Linear | ZAMKNIĘTA | T5 zapisuje typ i ważność; wariant z poświadczeniami klienta i pobieraniem tokenu w każdym przebiegu; 401 jako osobny komunikat (T19). |
| 15 (I) Zakres CODEOWNERS | ZAMKNIĘTA | D9 z wariantami A/B i propozycją A; T14 realizuje wariant wybrany przy akceptacji. Skutek wymaganej kontroli „Rdzeń” – uwaga 24. |
| 16 (I) Kto uruchamia planistę i CLI w F0 | ZAMKNIĘTA | T7: planista lokalnie u Pascala gotowym poleceniem, zdarzenia „obsługa pilota” liczone osobno (założenie 10); T6/T19 przez `workflow_dispatch`. |
| 17 (D) Liczba sekretów T13 | ZAMKNIĘTA | T11: 4 sekrety + 2 zmienne, kryterium zgodne z opisem. |
| 18 (D) `zakazane_w_rdzeniu` bez „Pascal”, „Yamal7” | ZAMKNIĘTA | T1 dopisuje oba; T12 neutralizuje przykład §2. Skutek dla katalogu etapów – uwaga 27 pkt 3. |
| 19 (D) Lista plików T21/T24 | ZAMKNIĘTA | T29 ma `claude-code.yml` na liście plików. |
| 20 (D) T6 tworzy 4 etykiety | ZAMKNIĘTA | T7: porównanie z 12 etykietami §3 i utworzenie brakujących, lista w dowodzie. |
| 21 (D) Neutralność tylko `grep` w F0 | ZAMKNIĘTA | T2: `tests/rdzen-neutralnosc.test.ts` w „Aplikacja”, T13 go przejmuje. |
| 22 (D) `proces-blad` a poprzednia etykieta | ZAMKNIĘTA | T18 `komentarzProcesBlad` z testem, T19 go używa. |
| 23 (D) Odnośnik do briefu na gałęzi | ZAMKNIĘTA | Nagłówek używa odnośnika względnego. |

Oscylacja: nie wykryto (żadna uwaga zamknięta w rundzie 1 nie wróciła). Brak postępu: nie (uwagi 2, 7, 8 mają postęp i status CZĘŚCIOWO, nie OTWARTA). Jeśli pozostałości uwag 2, 7 lub 8 (uwagi 25, 27, 28) nie zostaną zamknięte w rundzie 3, zachodzi warunek ESKALACJI.

### Nowe uwagi

#### 24. Wymagana kontrola „Rdzeń” z filtrem ścieżek blokuje scalanie wszystkich innych PR – Blokująca
- Punkt checklisty: B1 ★ (kryterium T14 „auto-merge »Linear → plan« dalej działa” staje się nieosiągalne); plan prowadzi do złego produktu.
- Miejsce w planie: T13 (`rdzen.yml` „na `pull_request` ze ścieżkami `rdzen/**`, `.claude/skills/**`, `docs/procedury/**`, `docs/adapter-rdzenia.json`, `tests/rdzen-neutralnosc.test.ts`”), T15 („dodaje »Rdzeń« do wymaganych kontroli”), T14, D9-A („z »Rdzeń« jako wymaganą kontrolą”).
- Problem: w GitHub workflow pominięty przez filtr `paths` nie raportuje statusu; wymagana kontrola takiego workflowu zostaje w stanie „Expected – Waiting for status to be reported” i blokuje scalenie (dokumentacja GitHub, „Handling skipped but required checks”). Po T15 każdy PR, który nie dotyka ścieżek z T13 – PR funkcji pilota F1 (T32, zmiany w `src/`), PR `bot/linear-plan-sync` (tylko `docs/PLAN.md`, auto-merge), PR zrzutów i metryk – nie da się scalić bez obejścia administratora. To łamie kryterium T14 i blokuje T32.
- Czego oczekuje się od poprawki: `rdzen.yml` uruchamiany na każdym `pull_request` do `main` bez filtra `paths` (kontrola trwa sekundy) albo job „Rdzeń”, który zawsze się wykonuje i sam pomija sprawdzanie przy braku zmian w ścieżkach rdzenia; kryterium T15 rozszerzone o testowy PR spoza ścieżek rdzenia (np. tylko `docs/PLAN.md`), który dostaje zielone „Rdzeń” i da się scalić.

#### 25. `claude-code-action` odrzuci zdarzenie `labeled` od aplikacji „orkiestrator” – Blokująca (pozostałość uwagi 2 z rundy 1)
- Punkt checklisty: D3 ★, B1 ★, A1 ★ (brief: „orkiestrator pobiera zadania z Linear i zleca je do Claude Code przez GitHub Actions”; E3.2).
- Miejsce w planie: T29 („`claude-code.yml` dostaje warunek przyjmujący `labeled` także od `vars.ORKIESTRATOR_APP_LOGIN`” i kryterium „przebieg na zadaniach testowych uruchamia `claude-code.yml` etykietą od aplikacji”), D11, ryzyko „PR i pushe tworzone przez workflow tokenem `GITHUB_TOKEN`…”.
- Problem: oprócz warunku `if` joba (`github.event.sender.type == 'User'`, `claude-code.yml`) akcja `anthropics/claude-code-action` sama sprawdza aktora: dla konta typu Bot/aplikacji kończy przebieg błędem „Workflow initiated by non-human actor … Add bot to allowed_bots list”, chyba że login jest w wejściu `allowed_bots` (domyślnie puste; `action.yml` i `docs/security.md` akcji). T29 nie zmienia `with:` akcji, więc każde zadanie `agent:claude` wysłane przez `realizacja.yml` zakończy się porażką joba `claude`. Porażka uruchamia krok „Limit subskrypcji” (`if: failure() && steps.claude.outcome == 'failure'`), a po T26 – ocenę wyjścia `limit`, czyli błąd konfiguracji wchodzi w ścieżkę obsługi limitu. Ścieżka Claude w realizacji F1 (T29, T32) nie działa, a kryterium T29 jest nieosiągalne.
- Czego oczekuje się od poprawki: T29 (i T26, który zmienia ten sam plik) dopisuje `allowed_bots: <login aplikacji „orkiestrator”>` (jawny login, nie `*`) i uwzględnia uwagę z `docs/security.md` akcji o poświadczeniach `git` przy ustawionym `allowed_bots`; kryterium T29: przebieg wyzwolony etykietą od aplikacji przechodzi krok akcji (nie tylko „uruchamia workflow”) i kończy się PR; test lub przebieg potwierdza, że błąd aktora nie ustawia `limit=true`.

#### 26. Kryteria z przebiegami „na żywo” nie są osiągalne przed scaleniem PR zadania – Blokująca
- Punkt checklisty: B1 ★.
- Miejsce w planie: T6 („Linki do trzech przebiegów w PR”, nowy `rdzen-prototyp.yml` tylko na `workflow_dispatch`), T19 (nowy `planowanie.yml`, przebiegi `DRY_RUN` i na żywo), T26 (issue z `agent:cursor` nałożoną przez aplikację uruchamia job `cursor`), T29 (nowy `realizacja.yml` na `schedule` + `workflow_dispatch`; `claude-code.yml` uruchamiany etykietą issue).
- Problem: według dokumentacji GitHub Actions `workflow_dispatch` wymaga, żeby plik workflowu istniał na gałęzi domyślnej, `schedule` działa tylko na ostatnim commicie gałęzi domyślnej, a zdarzenia `issues` uruchamiają wersję workflowu z gałęzi domyślnej. Przed scaleniem PR z T6, T19 i T29 nowych workflowów nie da się uruchomić, a w T26/T29 zdarzenie `labeled` na issue uruchomi stary `claude-code.yml` z `main` (bez joba `cursor` i bez nowego warunku). Ścieżka zadań kończy się `odbior → przeglad-wlasciciela` (werdykt odbioru i scalenie po spełnieniu kryterium), więc kryterium nie da się sprawdzić w pętli zadania: albo odbiór przechodzi bez dowodu, albo Pascal scala niesprawdzoną zmianę produkcyjnego `claude-code.yml`.
- Czego oczekuje się od poprawki: jawna reguła w planie (i w `proces-realizacji.md`) dla zadań z wyzwalaczami działającymi tylko z `main`: PR scala się po testach jednostkowych i z wyłączoną nową ścieżką (np. zmienna repozytorium `DRY_RUN`/`REALIZACJA_WLACZONA=false`, job `cursor` za flagą), a przebieg na żywo jest drugim krokiem kryterium wykonywanym po scaleniu, z linkiem w komentarzu zadania Linear i zamknięciem zadania dopiero po nim; alternatywnie wcześniejszy minimalny PR „szkieletu” z samym `workflow_dispatch`. Propozycja do potwierdzenia – pytanie W5.

#### 27. Rdzeń nie jest samowystarczalny ani neutralny w treści, którą plan do niego wkłada – Blokująca (pozostałość uwagi 7 z rundy 1)
- Punkt checklisty: A1 ★ (kryterium briefu utrzymane w E3.7: „rdzeń działa w drugim projekcie po zmianie wyłącznie adaptera”; „rdzeń nie zawiera nic projektowego”), D3 ★, B1 ★.
- Miejsce w planie: T35 (szablon z „częścią rdzeniową `claude-code.yml`” i `recenzja-kodu.yml`), T39 (kryterium „jedyne pliki spoza szablonu to adapter … i `.copier-answers.yml`”, „bez żadnej zmiany w plikach z szablonu”), T27, T26, T2 + sekcja „Katalog etapów”.
- Problem:
  1. `claude-code.yml` (dziś i po T26) woła `scripts/claude-labels.mjs`, `scripts/claude-dispatch.mjs`, `scripts/claude-limit-signal.mjs` (importuje `./claude-limit.mjs`), a prompt wykonawcy wymaga subagentów `.claude/agents/wykonawca.md`, `reviewer.md`, `odbior.md` i `.github/pull_request_template.md`. `recenzja-kodu.yml` (T27) importuje `labelsFor` ze `scripts/agent-labels.mjs` i czyta `.claude/agents/reviewer.md`. Kryterium „te same kontrole” opiera się na `pr-body.yml` + `scripts/pr-body-check.mjs` i `agent-labels.yml`. Żaden z tych plików nie jest w zawartości szablonu z T35 („skille, procedury, katalog etapów, skrypty i testy rdzenia” = `rdzen/…`), a T39 zabrania dodania czegokolwiek poza adapterem. W drugim projekcie job `claude` padnie na kroku „Etykiety dyspozycji”, więc kryterium T39 („co najmniej jedno zadanie kończy się PR przechodzącym kontrole”) jest nieosiągalne bez naruszenia kryterium „tylko adapter”.
  2. `claude-code.yml` zawiera `branch_prefix: kra-` i `kra-{{description}}`, a T26 każe Cursorowi używać „gałęzi `kra-…`”; `zakazane_w_rdzeniu` (T1) zawiera „KRA-”, a kontrola neutralności nie rozróżnia wielkości liter (T2). Po włączeniu workflowu do rdzenia (T35, T36) kontrola „Rdzeń” będzie czerwona albo prefiks zostanie projektowy w szablonie.
  3. F0: sekcja „Katalog etapów” mówi, że T2 zapisuje katalog „w tej samej postaci”, a tabela zawiera „Pascal” cztery razy (wiersze `recenzja-designu`, `konfiguracja-reczna`, `pilotaz`, `przeglad-wlasciciela`). „Pascal” jest na liście `zakazane_w_rdzeniu`, więc kryterium T2 „`tests/rdzen-neutralnosc.test.ts` … przechodzi na `rdzen/`” jest sprzeczne z opisem tego samego zadania.
- Czego oczekuje się od poprawki: T35 (albo wcześniejsze zadanie F1, np. rozszerzenie T12) przenosi do rdzenia skrypty i pliki, od których zależą workflowy rdzenia (`claude-labels`, `claude-dispatch`, `claude-limit`, `claude-limit-signal`, `agent-labels`, `pr-body-check`, `agent-labels.yml`, `pr-body.yml`, definicje subagentów, szablon PR), albo jawnie zalicza je do adaptera z wartościami w `copier.yml`; prefiks gałęzi i numer zadania jako klucze adaptera; kryterium T35 sprawdza, że `copier copy` do pustego repozytorium daje workflowy bez odwołań do nieistniejących plików (np. skrypt, który listuje ścieżki `node …`/`import` z workflowów i sprawdza ich obecność). W T2 katalog z „właściciel” zamiast imienia. Propozycja zakresu – pytanie W6.

#### 28. Kryterium T21 zależy od wyniku T25, a T25 zależy od T21 – Blokująca (pozostałość uwagi 8 z rundy 1)
- Punkt checklisty: B4 ★.
- Miejsce w planie: T21 (kryterium: „przebieg na żywo: zadanie testowe w `brief-recenzja` dostaje sygnał, raport Grok Bota zostaje zapisany przez aplikację”), T25 („Orkiestrator aktualizuje swoją instrukcję … i miała wyzwalacz na komentarz z markerem `rdzen:recenzja`”; „Zależy od: T20, T21, T22, T23”), Historia zmian (uwaga 8: „wszystkie listy »Zależy od« sprawdzone względem kryteriów”).
- Problem: reakcja Grok Bota na komentarz z markerem powstaje dopiero w T25, a kryterium T21 jej wymaga. W kolejności z planu T21 nie da się zamknąć, a T25 czeka na T21 – zależność wsteczna, której skrypt cykli nie wykryje, bo nie jest zapisana.
- Czego oczekuje się od poprawki: przenieść „wyzwalacz Grok Bota na marker `rdzen:recenzja`” (część instrukcji bota) do T21 albo do osobnego zadania `operacja-orkiestratora` przed T21; T25 zostawia tabelę §8 i odsyłacz. Ponownie sprawdzić kryteria pod kątem wyników zadań późniejszych (np. T26 – kto nakłada `agent:cursor` tokenem aplikacji przed T29).

### Pytania do właściciela (Reguła 9)

- **W5 – Dowód działania workflowów uruchamianych tylko z `main` (uwaga 26).** Propozycja: dwustopniowe kryterium dla T6, T19, T26, T29: PR scalany po testach jednostkowych z nową ścieżką wyłączoną zmienną repozytorium (`DRY_RUN=true`, `CURSOR_JOB=off`, `REALIZACJA_WLACZONA=false`), potem przebieg na żywo po scaleniu z linkiem w komentarzu zadania Linear; zadanie zamyka się dopiero po tym dowodzie, a porażka wyłącza flagę i otwiera poprawkę. (dlaczego: GitHub uruchamia `workflow_dispatch`, `schedule` i `issues` z gałęzi domyślnej, a flaga chroni działający dziś `claude-code.yml` przed niesprawdzoną zmianą.)
- **W6 – Co w F2 należy do rdzenia, a co do adaptera (uwaga 27).** Propozycja: do szablonu rdzenia trafiają skrypty i pliki, od których zależą workflowy rdzenia (`claude-*.mjs`, `agent-labels.mjs`, `pr-body-check.mjs`, `agent-labels.yml`, `pr-body.yml`, `.claude/agents/{wykonawca,reviewer,odbior}.md`, szablon PR); do adaptera – prefiks gałęzi, klucz zespołu, plik promptu i stos (komendy weryfikacji). Przeniesienie w F1 przez rozszerzenie T12, żeby kontrola „Rdzeń” pilnowała ich neutralności przed F2. (dlaczego: bez tego kryterium „drugi projekt po zmianie wyłącznie adaptera” jest nieosiągalne, a przeniesienie w F1 wykrywa treści projektowe zanim powstanie szablon.)

### Sporne punkty (tylko przy ESKALACJI)
Nie dotyczy (status DO POPRAWY, runda 2/3).

---

# Runda 3

## Recenzja planu: Rdzeń workflow AI (pętle wielokrotnego użytku) – runda 3

Runda 3 (ostatnia runda pętli przed eskalacją) · Plan: `plan-rdzen-workflow.md` (wersja 3, 2026-12-12, T1–T39) · Brief: `brief-rdzen-workflow.md` (wersja 2, z decyzjami E3) · Poprzednia runda: `recenzja-planu-r2.md` (5 blokujących: 24–28, 1 istotna: pozostałość uwagi 4) · Kontekst repo: `repo-kontekst.md` + zrzut `repo-main/` (`Yamal7/Avero`, `main`)

Status: ESKALACJA

Uwagi rundy 3: 3 blokujące (29, 30, 31 – wszystkie nowe, wprowadzone zmianami v3), 0 istotnych, 0 drobnych. Zgodnie z zasadą rund 2+ nowe uwagi zgłaszane są tylko jako blokujące. Uwagi 24–28 i pozostałość uwagi 4 są zamknięte. Status ESKALACJA wynika z warunku końca: po rundzie 3 zostają uwagi blokujące. Oscylacji nie wykryto. Brak postępu też nie zachodzi.

Sprawdzenie mechaniczne (skrypty `sprawdz-cykle.js` i `sprawdz-plan-v3.js` na planie v3):
- 39 zadań, numeracja ciągła, brak cykli i brak odwołań do nieistniejących zadań;
- pole „Wykonawca” zgodne ze słownikiem w 39/39 zadaniach;
- wszystkie etapy ścieżek pochodzą z katalogu, a każda ścieżka z PR kończy się `odbior → przeglad-wlasciciela`;
- w sekcji „Katalog etapów” nie ma słów „Pascal”, „Avero” ani „KRA-”;
- pole „Etap 2 (D13)” ma 17 zadań: T6, T12, T19–T26, T28–T31, T36, T37, T39. Ta lista zgadza się z listą w D13.

Sprawdzenie źródeł zewnętrznych:
- `anthropics/claude-code-action` w wersji przypiętej w `claude-code.yml` (`d305b0f…`, v1.0.296) ma wejścia `allowed_bots` i `restrict_untrusted_prs`.
- Komunikaty w `src/github/validation/actor.ts` są zgodne z komunikatami cytowanymi w T29 („Workflow initiated by non-human actor: … Add bot to allowed_bots list …” oraz „Actor … is in allowed_bots list, skipping human actor check”).
- `docs/security.md` akcji potwierdza uwagę o pomocniku poświadczeń git przy ustawionym `allowed_bots`. Potwierdza też, że boty liczą się jako autorzy bez prawa zapisu w regule `restrict_untrusted_prs`.
- Dokumentacja Linear (GitHub › Magic words) wymienia `part of` wśród słów, które nie zamykają zadania.

### Checklista
| Punkt | Wynik | Uwaga |
| --- | --- | --- |
| A1 ★ | spełniony (TAK) | Tabela „Pokrycie briefu i decyzji E3” jest zgodna z treścią zadań. Kryterium „drugi projekt po zmianie wyłącznie adaptera” pokrywają T1, T12 (D14), T13, T35, T38 i T39. Kryterium „te same kontrole CI dla Cursora” pokrywają T11, T12, T26 i T29. Wyzwalanie `agent:claude` od aplikacji jest w T29 (`allowed_bots`). |
| A2 ★ | spełniony (TAK) | T1–T39 mieszczą się w zakresie briefu i decyzji E3. „Poza zakresem” wyłącza funkcje pilotów, model-recenzenta designu i zmiany `linear-plan-sync`. |
| A3 ★ | spełniony (TAK) | W planie nie ma symlinków ani submodułów, oceny liczbowej, `.cursor/rules/`, recenzenta z prawem edycji (D10-C odrzucone) ani nowych stałych agentów. Dystrybucja idzie przez Copier zamiast własnej synchronizacji. |
| A4 ★ | spełniony (TAK) | E3.1–E3.9 mają pokrycie. Pytania W5 i W6 z rundy 2 przeniesiono do D13 i D14 z wariantami i propozycjami. |
| B1 ★ | niespełniony (NIE) | 29 – kryterium T12 jest wewnętrznie sprzeczne (neutralność plików z manifestu wobec kopii z podstawionym kluczem zespołu), a kontrola „Rdzeń” byłaby czerwona na każdym PR. 30 – przebieg kontrolny z etapu 2 T29 jest nieosiągalny przy warunku `if` joba zapisanym w tym samym zadaniu. |
| B2 | spełniony (TAK) | Każde zadanie z PR to jeden PR (z poprawkami etapu 2 w tym samym zadaniu). T12 jest największym zadaniem planu, ale ma jeden spójny zakres: przeniesienie i neutralizację plików rdzenia. |
| B3 ★ | spełniony (TAK) | Wszystkie ścieżki używają etapów z katalogu. Każda ścieżka z PR agenta kończy się `odbior → przeglad-wlasciciela`. T28 (UI) ma `recenzja-designu` przed `odbior`. |
| B4 ★ | niespełniony (NIE) | 31 – kryterium T28 wymaga kontroli „Rdzeń” (T13), a T28 zależy wyłącznie od T11. Cykli brak. |
| B5 | spełniony (TAK) | Sekwencyjność jest oznaczona dla adaptera, `AGENTS.md`, procedur, `planowanie.yml` (T19–T24), `claude-code.yml` (T12, T26, T29) i `docs/AGENCI.md` (T26, T27). |
| C1 ★ | spełniony (TAK) | Najbardziej ryzykowne założenie (odróżnienie `actor=app` od właściciela) weryfikują T5 i T6 w F0. Wynik trafia do punktu (e) bramy T9, a wynik negatywny oznacza brak startu F1. |
| C2 | spełniony (TAK) | Pre-mortem ma 5 przyczyn porażki i każda ma odpowiedź w zadaniach. Tabela ryzyk ma nowe wiersze dla uwag 24–27. |
| C3 | spełniony (TAK) | D1–D14 mają warianty i propozycje. Nowe narzędzie `actionlint` jest częścią D13 do akceptacji. |
| D1 | spełniony (TAK) | M1 daje na `main` adapter, katalog etapów z regułą D13, `proces-realizacji.md` i prototyp autora bramy. M2 daje przejście pilota F0. |
| D2 | spełniony (TAK) | Testy są w kryteriach zadań kodowych (etap 1). Przebieg na żywo (etap 2) jest częścią tego samego zadania, a nie osobnym etapem na końcu. |
| D3 ★ | spełniony (TAK) | Nowe narzędzia są nazwane w założeniu 6: Cursor CLI, Copier, `actions/create-github-app-token` i `actionlint` (D13). Wejścia `allowed_bots` i `restrict_untrusted_prs` istnieją w przypiętej wersji akcji. Sekrety i zmienne zakładają T5, T11 i T38. |

Wynik: 13 × TAK, 2 × NIE (B1 ★, B4 ★).

### Uwagi z poprzedniej rundy (runda 2+)
Statusy: ZAMKNIĘTA = Rozwiązana, CZĘŚCIOWO = Częściowo, OTWARTA = Nierozwiązana.

| Nr | Status | Komentarz |
| --- | --- | --- |
| 24 (B) Wymagana kontrola „Rdzeń” z filtrem ścieżek | ZAMKNIĘTA | T13: `rdzen.yml` działa na każdym `pull_request` do `main`, bez `paths` i `paths-ignore` i bez `if` na jobie. Kontrole potrzebują tylko Node 22. Test na treści pliku pilnuje braku `paths`. Przebieg na PR zmieniającym wyłącznie `docs/PLAN.md` jest w kryterium. T15 wymaga dowodu na PR `bot/linear-plan-sync` (auto-merge bez obejścia administratora) i na PR zmieniającym tylko `src/`. T14 i D9 odsyłają do T13. Nowy problem z treścią tej kontroli opisuje uwaga 29. |
| 25 (B) `claude-code-action` odrzuca `labeled` od aplikacji | ZAMKNIĘTA | Rozwiązanie w T29: (1) warunek `if` przyjmuje login aplikacji; (2) `allowed_bots: ${{ vars.ORKIESTRATOR_APP_LOGIN }}` z jawnym loginem, nigdy `*`; (3) zasada „brak `git push`/`fetch` po akcji”, zgodna z `docs/security.md` akcji, a istniejący `git fetch origin main` jest przed akcją; (4) `claude-limit-signal.mjs` rozpoznaje `blad=autoryzacja-aktora` z `limit=false`, a test jednostkowy używa komunikatu akcji. Etap 2 wymaga przejścia kroku akcji i PR z zielonymi kontrolami. Obsługa `restrict_untrusted_prs` dla issue z autorem-botem jest opisana. Według `docs/security.md` boty liczą się jako autorzy bez prawa zapisu, więc blokada poleceń wystąpi na pewno, a nie tylko „jeśli log pokaże”. T29 przewiduje na nią reakcję. Nowy problem z przebiegiem kontrolnym opisuje uwaga 30. |
| 26 (B) Kryteria „na żywo” przed scaleniem | ZAMKNIĘTA | Reguła D13 jest w katalogu etapów (T2) i w `proces-realizacji.md` (T3). Etap 1 to testy, `actionlint`, przełącznik `RDZEN_*` wyłączony domyślnie i `Part of` zamiast `Closes` (obsługa w `pr-body-check.mjs` od T6). Etap 2 to przebieg z `main` i link w komentarzu zadania. Pole „Etap 2 (D13)” mają T6, T12, T19–T26, T28–T31, T36, T37 i T39. T24 mapuje je na `etap-2-main`, a T29 przekazuje regułę do treści issue. T13 i T27 słusznie nie podlegają D13, bo `pull_request` uruchamia nowy plik z gałęzi PR. Zastrzeżenie niezweryfikowane (bez wpływu na status): dokumentacja Linear mówi, że gałąź z identyfikatorem zadania (np. `kra-34-…`) automatycznie linkuje PR. Dokumentacja nie określa, czy niezamykające `Part of` w opisie wyłącza wtedy zmianę statusu przy scaleniu (do odłączenia służy `skip`/`ignore <ID>`). Warto to potwierdzić na PR T6 w etapie 2. |
| 27 (B) Rdzeń niesamowystarczalny i nieneutralny | ZAMKNIĘTA | (1) T12 przenosi `claude-labels`, `claude-dispatch`, `claude-limit`, `claude-limit-signal`, `agent-labels`, `apply-agent-labels` i `pr-body-check` do `rdzen/skrypty/`, razem z subagentami i szablonem PR. Powstaje manifest ośmiu workflowów i `sprawdz-odwolania.mjs`. T35 sprawdza `copier copy` w pustym repozytorium bez trybu pomijania, a T39 sprawdza odwołania w drugim projekcie. (2) T1 dodaje klucze `galaz_zadania_prefiks`, `plik_promptu_wykonawcy`, `menedzer_pakietow` i `polecenia_weryfikacji`. T12 wprowadza krok „Parametry z adaptera” w `claude-code.yml`, a T26 nie wpisuje już `kra-` na sztywno. (3) Katalog etapów nie zawiera słów z listy zakazanych (potwierdzone skryptem), a T2 wymaga neutralności `katalog.md` testem. Skutek uboczny sposobu podstawiania w kopiach opisuje uwaga 29. |
| 28 (B) Kryterium T21 zależne od T25 | ZAMKNIĘTA | Kryterium T21 sprawdza tylko kontrakt workflowu: marker, ręczne `raport-recenzji` z syntetycznym raportem, zapis przez aplikację, odrzucenie złego wejścia i limit czasu. Rutyna Grok Bota i test end-to-end są tylko w T25, które zależy od T20–T23. T26 sam nakłada `agent:cursor` wejściem `etykieta_testowa`, bez czekania na T29. Ponowny przegląd kryteriów pod kątem wyników zadań późniejszych pominął T28 – uwaga 31. |
| 4 (I) pozostałość: pole „Wykonawca” | ZAMKNIĘTA | Słownik wykonawców w katalogu etapów (T2) ma cztery etykiety, format z `· wspólnie z:` i mapowanie „główna → jedna etykieta, współwykonawcy → linia w opisie”. T24 waliduje pole ściśle według słownika czytanego z `rdzen/etapy/katalog.md` i ma osobne przypadki testowe dla imienia, braku prefiksu, dopisku w nawiasie, dwóch etykiet głównych, braku pola i nieznanego etapu (błąd i zero utworzonych zadań). Skrypt potwierdza zgodność wszystkich 39 zadań. |

Oscylacja: nie wykryto. Żadna uwaga zamknięta w rundach 1–2 nie wróciła, a planista nie cofnął zmian żądanych przez recenzenta. Brak postępu: nie. Wszystkie uwagi blokujące z rundy 2 są zamknięte, a uwagi 29–31 są nowe.

### Nowe uwagi

#### 29. Kontrola neutralności obejmuje kopie z podstawionym kluczem zespołu, więc „Rdzeń” jest czerwony na każdym PR – Blokująca
- Punkt checklisty: B1 ★ (kryterium T12 wewnętrznie sprzeczne). Plan prowadzi też do złego produktu: po T15 wymagana kontrola „Rdzeń” blokuje scalanie wszystkich PR, czyli ten sam skutek co w uwadze 24.
- Miejsce w planie: T12 (c) („źródła neutralne z miejscami podstawienia … `{{ zespol_klucz }}`”), T12 (e) („`rdzen/manifest.json` — lista plików rdzenia poza `rdzen/` (…; kopie z `rozloz.mjs`) i mapa podstawień”), opis T12 („`tests/rdzen-neutralnosc.test.ts` obejmuje teraz także istniejące pliki z manifestu”), kryterium T12 („podstawienie z manifestu daje w kopii `.github/pull_request_template.md` wartość `zespol_linear.klucz` z adaptera” oraz „`tests/rdzen-neutralnosc.test.ts` przechodzi na `rdzen/` i na plikach z manifestu”), T13 (`sprawdz-neutralnosc.mjs` „dla `rdzen/` i plików z manifestu”, test „porażka … w pliku z manifestu”), T1 (`zakazane_w_rdzeniu` zawiera „KRA-”), T35 (1) (manifest obejmuje „subagenci, szablon PR”), T36.
- Problem: szablon PR w repo (`.github/pull_request_template.md`) zaczyna się od `Closes KRA-`. Subagenci odwołują się do `KRA-<nr>`: `.claude/agents/wykonawca.md` w liniach 3, 8, 19 i 21, `reviewer.md` w linii 28, `odbior.md` w linii 8. Po neutralizacji z T12 źródła mają `{{ zespol_klucz }}-…`, a `rozloz.mjs` podstawia w kopiach wartość z adaptera Avero, więc kopie znów zawierają „KRA-”. Te kopie należą do manifestu, a test neutralności (T12) i `sprawdz-neutralnosc.mjs` (T13) sprawdzają pliki z manifestu bez rozróżniania wielkości liter. W efekcie:
  1. T12 nie da się zamknąć, bo dwa punkty jego kryterium wykluczają się nawzajem.
  2. Jeśli wykonawca zrobi to dosłownie, „Rdzeń” jest czerwony w Avero na każdym PR. Po T15, gdzie „Rdzeń” jest kontrolą wymaganą, nie da się scalić żadnego PR (w tym PR pilota i `bot/linear-plan-sync`).
  3. Ten sam stan wraca po T36, gdy pliki pochodzą z Copiera z odpowiedziami Avero.

  Kryterium T35 (2) omija problem tylko dlatego, że używa adaptera przykładowego.
- Czego oczekuje się od poprawki: kontrola neutralności sprawdza źródła w `rdzen/` i pliki kopiowane dosłownie (workflowy z manifestu). Kopii z podstawieniami (`.github/pull_request_template.md`, `.claude/agents/*.md` i każdego pliku z wpisem w mapie podstawień) nie sprawdza, bo ich zgodność ze źródłem pilnuje `rozloz.mjs --check` (do T36) i `copier update --pretend` (od T36). Kryteria T12 i T13 dostają przypadek testowy: kopia z „KRA-” pochodzącym z podstawienia nie powoduje porażki, a to samo słowo wpisane w źródło w `rdzen/` powoduje porażkę.

#### 30. Przebieg kontrolny „z pustym `allowed_bots`” w etapie 2 T29 jest nieosiągalny – Blokująca
- Punkt checklisty: B1 ★ (kryterium nieosiągalne, więc zadania nie da się zamknąć według reguły D13).
- Miejsce w planie: T29, zmiany w `claude-code.yml` (1) i (2) („warunek `if` przyjmuje `issues.labeled` z `agent:claude` także od `vars.ORKIESTRATOR_APP_LOGIN`”; „`allowed_bots: ${{ vars.ORKIESTRATOR_APP_LOGIN }}`”; „krok przed akcją kończy job błędem, gdy zmienna jest pusta albo zawiera `*` lub przecinek”) oraz etap 2 kryterium („jednorazowy przebieg kontrolny z pustym `allowed_bots` (zmienna testowa ustawiona przez właściciela tylko na czas testu, potem przywrócona) kończy się na kroku walidacji albo błędem aktora i ustawia `blad=autoryzacja-aktora`”), pole „Etap 2 (D13)” T29 („przebieg kontrolny bez `allowed_bots`”).
- Problem: `allowed_bots` i warunek joba czytają tę samą zmienną `ORKIESTRATOR_APP_LOGIN`. Opróżnienie jej (albo dowolna inna zmiana, np. `*`) sprawia, że porównanie `github.event.sender.login == vars.ORKIESTRATOR_APP_LOGIN` daje fałsz. Job `claude` jest wtedy pominięty (`skipped`) i nie dochodzi ani do kroku walidacji, ani do akcji. Nie powstaje błąd aktora, `blad=autoryzacja-aktora` nie zostaje ustawione, a kryterium etapu 2 nie może być spełnione. Krok walidacji przy tym projekcie zadziała tylko w przebiegach od użytkownika (`@claude`, etykieta od człowieka), a nie w ścieżce aplikacji, którą miał sprawdzać. Sama właściwość bezpieczeństwa („błąd aktora ≠ limit”) jest już sprawdzona deterministycznie w etapie 1 testem `claude-limit-signal` z dokładnym komunikatem akcji.
- Czego oczekuje się od poprawki: usunąć z etapu 2 T29 przebieg kontrolny z pustym `allowed_bots`, albo zastąpić go wykonalnym. Dowodem rozróżnienia zostaje test jednostkowy z etapu 1 i test na treści workflowu: `limit` pochodzi wyłącznie z `claude-limit-signal.mjs`, a krok walidacji odrzuca pustą wartość i `*`. Do kryterium etapu 2 dopisać jedno zdanie: przy pustej lub błędnej zmiennej job `claude` dla etykiety od aplikacji jest pomijany, więc fallback z T26 nie startuje, bo `needs.claude.outputs.limit` jest puste.

#### 31. T28 wymaga kontroli „Rdzeń”, ale nie zależy od T13 – Blokująca
- Punkt checklisty: B4 ★ („Zależności są zapisane”).
- Miejsce w planie: T28 – kryterium etapu 1 („walidacja `actionlint` i „Rdzeń” zielone”), „Zależy od: T11”. Historia zmian rundy 2 → v3, uwaga 28 („ponowny przegląd kryteriów pod kątem wyników zadań późniejszych”).
- Problem: kontrolę „Rdzeń” (`rdzen.yml`) tworzy T13. T28 zależy tylko od T11 (T11 → T10 → T9), więc w kolejności z planu może wystartować równolegle z T12 i T13 albo przed nimi. Wtedy na PR T28 nie ma kontroli „Rdzeń”, a kryterium etapu 1 jest niespełnione do czasu scalenia T13. Takiej zależności nie wykryje ani skrypt cykli, ani parser E8 (T24), bo nie jest zapisana, a `realizacja.yml` (T29) uzna zadanie za gotowe zbyt wcześnie. W v2 kryterium T28 nie wymagało „Rdzeń”, więc lukę wprowadziła wersja 3. Pozostałe zadania z „Rdzeń” w kryterium (T17–T27, T29–T31, T36) zależą od T13 bezpośrednio albo przez T17 lub T18.
- Czego oczekuje się od poprawki: w T28 zmienić „Zależy od” na „T11, T13”, albo usunąć „Rdzeń” z kryterium etapu 1 T28 i zostawić samo `actionlint` uruchomione lokalnie, jak w T6.

### Sporne punkty (tylko przy ESKALACJI)

Wszystkie trzy punkty to nowe uwagi z rundy 3, a nie spór, który powtarza się między rundami. Każda poprawka zmienia jedno lub dwa zdania planu. Proponowany tryb: Pascal przy akceptacji planu (E7) potwierdza trzy poprawki jako erratę do v3. Planista nanosi je bez kolejnej pętli recenzji, a orkiestrator sprawdza naniesienie skryptem i `diff`.

1. Uwaga 29 – neutralność kopii z podstawieniami (T12, T13)
   - Planista (treść v3): `tests/rdzen-neutralnosc.test.ts` i `sprawdz-neutralnosc.mjs` obejmują `rdzen/` i „istniejące pliki z manifestu”, a manifest obejmuje kopie z `rozloz.mjs` z podstawionym `zespol_linear.klucz`.
   - Recenzent: kopie z podstawieniem zawierają „KRA-” z listy zakazanych, więc kryterium T12 jest sprzeczne, a wymagana kontrola „Rdzeń” po T15 zablokuje każdy PR.
   - Propozycja rozstrzygnięcia: neutralność sprawdzana na źródłach w `rdzen/` i na workflowach kopiowanych dosłownie. Kopie z podstawieniami są wyłączone z tej kontroli i pilnowane przez `rozloz.mjs --check` (a od T36 przez `copier update --pretend`). Do T12 i T13 dochodzi przypadek testowy „KRA- z podstawienia w kopii → zgoda; KRA- w źródle → porażka”. (dlaczego: źródło jest jedynym miejscem, gdzie może przeciec treść projektowa, a wartości z adaptera w kopiach są zamierzone)

2. Uwaga 30 – przebieg kontrolny bez `allowed_bots` (T29)
   - Planista (treść v3): etap 2 obejmuje przebieg z pustym `allowed_bots`, który ma się zakończyć na kroku walidacji albo błędem aktora z `blad=autoryzacja-aktora`.
   - Recenzent: ta sama zmienna steruje warunkiem `if` joba, więc przy pustej wartości job `claude` jest pomijany i kryterium jest nieosiągalne.
   - Propozycja rozstrzygnięcia: usunąć przebieg kontrolny z etapu 2. Dowodem zostaje test jednostkowy `claude-limit-signal` z komunikatem akcji i test na treści `claude-code.yml` z etapu 1. Do kryterium dopisać, że przy pustej lub błędnej zmiennej job `claude` dla etykiety od aplikacji jest pomijany i fallback nie startuje. (dlaczego: właściwość „błąd aktora ≠ limit” jest już sprawdzona deterministycznie, a przebiegu na żywo nie da się wywołać bez osobnej, sztucznej zmiennej w produkcyjnym workflowie)

3. Uwaga 31 – brakująca zależność T28 → T13
   - Planista (treść v3): T28 „Zależy od: T11”, a kryterium etapu 1 wymaga zielonej kontroli „Rdzeń”.
   - Recenzent: „Rdzeń” powstaje w T13, więc zależność musi być zapisana, inaczej harmonogram (i `realizacja.yml`) uzna T28 za gotowe przed T13.
   - Propozycja rozstrzygnięcia: T28 „Zależy od: T11, T13”. (dlaczego: zachowuje jednolite kryterium „Rdzeń zielone” we wszystkich zadaniach F1 i nie wydłuża ścieżki krytycznej, bo T13 kończy się przed T26–T29)

### Decyzje do akceptacji przez Pascala (kontrola Reguły 9)

Wszystkie decyzje D1–D14 i pytania P1–P4 w planie v3 mają warianty albo przyjęte założenie, konkretną propozycję i uzasadnienie (sekcje „Decyzje do akceptacji” i „Otwarte pytania”). Lista jest kompletna. Pytania W5 i W6 z rundy 2 stały się D13 i D14.

| Nr | Propozycja z planu |
| --- | --- |
| D1 | A – źródła w `rdzen/`, kopie przez `rozloz.mjs --check` |
| D2 | A – `docs/adapter-rdzenia.json` |
| D3 | A – `schedule` + `workflow_dispatch` (częstotliwość z P4) |
| D4 | A – recenzja CI informacyjna w F1 |
| D5 | tak – `Yamal7/rdzen-workflow`, prywatne, dostęp przez aplikację „orkiestrator” |
| D6 | według T10: limit wydatków → `CURSOR_FALLBACK=on`, bez limitu → `off` |
| D7 | Grok Bot od F1 nie zmienia etykiet stanu ani K1–K3 |
| D8 | A – recenzent CI z puli Cursora według rodziny autora |
| D9 | A – wąski zakres `CODEOWNERS`, „Rdzeń” jako wymagana kontrola |
| D10 | A – sygnał z markerem, raport przez `workflow_dispatch`, zapis przez workflow |
| D11 | A – aplikacja GitHub „orkiestrator”, `allowed_bots` z jawnym loginem |
| D12 | A – job Cursor CLI dla `agent:cursor` |
| D13 | A – dwuetapowe kryterium (etap 1 przed scaleniem, etap 2 z `main`) |
| D14 | A – zależne pliki w rdzeniu od F1, parametry projektu w adapterze |
| P1 | najmniejsza funkcja web z UI, bez migracji RLS, dwóch kandydatów od orkiestratora |
| P2 | sesje ze zdarzeń właściciela (≤ 15 min, +5 min), „obsługa pilota” osobno |
| P3 | następna funkcja web według kryteriów P1, wskazana na bramie T9 |
| P4 | co 15 min w godz. 6–22, poza nimi co godzinę |

Do tej listy dochodzą trzy punkty sporne powyżej (uwagi 29–31), każdy z propozycją rozstrzygnięcia.
