# Brief: Rdzeń workflow AI (pętle wielokrotnego użytku)

Data: 2026-12-12 · Projekt: nowy (pilot: Avero, repo `Yamal7/avero`) · Typ: projekt
Zadanie Linear: `KRA-78` · Plik w repo: `docs/plany/brief-rdzen-workflow.md`
Wersja: 3 (E4 – decyzje po recenzji briefu, 2026-12-12; aneks z decyzji właściciela po E6, 2026-12-12). Przy sprzeczności między punktami poniżej a sekcją „Decyzje po recenzji briefu (E3)” obowiązuje sekcja E3 wraz z aneksem.

## Cel

Zbudować workflow pracy z agentami AI, który działa w wielu projektach. Pod konkretny projekt zmienia się tylko to, co niezbędne. Workflow prowadzi pomysł od czatu do scalonego PR przy minimalnym udziale Pascala, ograniczonym do kontroli.

## Użytkownicy i kontekst użycia

Pascal, solo inżynier. Pomysły przychodzą spontanicznie w czacie, także poza biurkiem. Zadania realizują agenci bez jego obecności, np. w tygodniu pracy w Austrii. Pascal wchodzi przy bramach: brief, plan, scalenie PR.

## Zakres

* W zakresie: proces od czatu do zadań (brief, recenzja briefu, plan, recenzja planu), proces realizacji zadań w pętlach, role agentów, skille, szablony, bezpieczniki, orkiestracja, recenzent designu, repozytorium rdzenia z mechanizmem synchronizacji do projektów.
* Poza zakresem: konkretne funkcje Avero (Avero to tylko projekt testowy), budowa własnego narzędzia do orkiestracji od zera.

## Decyzje

* [Ustalone] Przebieg: czat → brief → plan w pętli z recenzentem → akceptacja → realizacja zadań w pętlach z bezpiecznikami. Niezależne zadania idą równolegle.
* [Ustalone] Planowanie uruchamiane komendą na końcu czatu, z automatyczną recenzją planu. Powód: przy ręcznym przekazywaniu planu między czatami oceny się rozjeżdżały.
* [Ustalone] Recenzja ma wyłapywać przytakiwanie pomysłom Pascala i proponować lepsze, sprawdzone rozwiązania.
* [Ustalone] Każde pytanie do Pascala zawiera propozycję odpowiedzi z uzasadnieniem; propozycja obowiązuje dopiero po potwierdzeniu.
* [Ustalone] Orkiestrator: Grok Bot (przetestowany). Pobiera zadania z Linear, zleca je do Claude Code przez GitHub Actions, po wyczerpaniu limitu do Cursora bezpośrednio, a po zakończeniu raportuje. **[Zmienione w E3, pkt 2 i 5]:** od F1 uruchamianiem ról steruje workflow GitHub Actions, Grok Bot zostaje interfejsem czatu i raportów; fallback na Cursora to drugi job w tym samym workflow, nie wywołanie bezpośrednie.
* [Ustalone] Pętla kodująca już działa: planista, wykonawca, recenzent oraz bezpieczniki, hooki i CI. Pascal scala PR.
* [Ustalone] Etapy zadań wybierane z puli (katalog etapów), podobnie jak skille i narzędzia.
* [Ustalone] Docelowo orkiestracja przez skrypt lub GitHub Actions. **[Doprecyzowane w E3, pkt 1 i 2]:** automatyzacja dopiero w fazie F1, po ręcznym pilotażu F0.
* [Ustalone] Skille obecnie w `.claude/skills/`, proces w `docs/procedury/proces-planowania.md` (repo Avero).
* [Ustalone] Podział na rdzeń wspólny i adapter projektu. Rdzeń nie zawiera nic projektowego.
* [Ustalone] Rdzeń w osobnym repozytorium. Skrypt kopiuje skille i procedury do `.claude/skills/` i `docs/procedury/` projektu – działa w GitHub Actions i na Windows bez symlinków i submodułów. **[Zmienione w E3, pkt 1 i 4]:** osobne repozytorium dopiero w F2 (przy drugim projekcie); do tego czasu rdzeń żyje w Avero w katalogu `rdzen/` z kontrolą CI „bez treści projektowych”. Dystrybucja w F2 przez Copier zamiast własnego skryptu.
* [Ustalone] Wersjonowanie rdzenia tagami; wersja zapisana w adapterze projektu; aktualizacja projektu jako PR tworzony przez skrypt. **[Zmienione w E3, pkt 4]:** wersja w `.copier-answers.yml`, aktualizacja przez `copier update` w zaplanowanym workflow, który tworzy PR.
* [Ustalone] Na start rdzeń obsługuje aplikacje z UI (web i mobile); etapy UI w katalogu etapów są opcjonalne, żeby później dodać inne typy projektów. **[Doprecyzowane w E3, pkt 8]:** aplikacja pilotażowa jest webowa (Next.js na Vercelu, zgodnie z adapterem `AGENTS.md`).
* [Ustalone] Repo jest jedynym źródłem prawdy dla skilli; konto claude.ai to kopia synchronizowana po każdej zmianie w repo. **[Zmienione w E3, pkt 9]:** na claude.ai tylko skille fazy czatu, ZIP-y generowane w CI przy tagu i wgrywane ręcznie; w projektach `syncClaudeAiSkills: false`.
* [Ustalone] Ścieżkę zadania przypisuje planista, recenzent ją sprawdza, a Pascal akceptuje razem z planem. Orkiestrator tylko ją wykonuje.
* [Ustalone] Warunek końca pętli to stała checklista i zero uwag blokujących, a nie ocena liczbowa. Maksymalnie 3 rundy, potem eskalacja.
* [Ustalone] Bezpieczniki egzekwuje kod (CI, skrypt), a nie model. Logika workflow leży w plikach rdzenia, a nie w konfiguracji bota. **[Doprecyzowane w E3, pkt 2]:** od F1 w kodzie działają licznik rund, sprawdzanie autora bramy i jedna etykieta stanu (grupa w Linear).
* [Ustalone] Stan procesu w etykietach Linear. Bramy przechodzi tylko właściciel. **[Doprecyzowane w E3, pkt 3]:** orkiestrator dostaje osobną tożsamość w Linear (aplikacja OAuth z `actor=app`); w GitHub `CODEOWNERS` i ochrona `main`.
* [Ustalone] Wspólne instrukcje w `AGENTS.md`, a `CLAUDE.md` je importuje. Krytyczne bezpieczniki w CI, żeby Cursor i Claude Code podlegały tym samym kontrolom.
* [Ustalone] Recenzenci działają na innym modelu niż autorzy: najpierw recenzja planu, potem recenzja kodu w CI. Planista i wykonawca zostają na Claude. **[Doprecyzowane w E3, pkt 6]:** recenzja briefu i planu przez Grok Bota, recenzja kodu w CI przez Cursor CLI w `--mode=ask` z modelem spoza rodziny Claude; mapowanie „rola → model” w adapterze sprawdzane przez skrypt. **[Aneks z 2026-12-12 po E6, zastępuje „recenzja briefu i planu przez Grok Bota”]:** Grok Bot pozostaje wyłącznie orkiestratorem (czat, wyzwalanie, raportowanie), a recenzje briefu (E2) i planu (E6) wykonuje sesja agenta w GitHub Actions — Cursor CLI w trybie tylko do odczytu (`--mode=ask`) na modelu spoza rodziny Claude, albo Claude Code (tylko do odczytu), gdy autor był z innej rodziny; model dobierany do trudności zadania (`niska` / `średnia` / `wysoka`) według mapowania „rola × trudność” w adapterze.
* [Ustalone] Recenzent designu jako czwarta rola w pętli kodującej dla zadań z UI, oparty na zrzutach z podglądu PR. **[Zmienione w E3, pkt 8]:** w F0/F1 tylko deterministyczne zrzuty Playwrightem z podglądu PR; model-recenzent designu dopiero po pilotażu.
* [Ustalone] Maksymalnie 2–3 zadania równolegle, bo wąskim gardłem jest przegląd Pascala.
* [Ustalone] Obecny przepływ realizacji (Grok Bot → Claude Code lub Cursor → raport → scalenie) zostanie spisany jako `docs/procedury/proces-realizacji.md`, uruchamiany etykietą `zadania-utworzone`, zanim zostanie zmieniony.

## Ograniczenia

* Narzędzia: Claude Code, Cursor, Grok Bot, Linear, GitHub (Actions), Supabase, Vercel, Sentry.
* Limit subskrypcji Claude Code wymusza przełączanie na Cursora (od E3: Cursor CLI w tym samym workflow, model Claude; zadania `trudność:wysoka` czekają na limit Claude Code).
* Pilot Avero: ~~aplikacja mobilna~~ **aplikacja web (Next.js na Vercelu) – zmienione w E3, pkt 8**, zadania w Linear, makiety w kodzie, stos do poznania przez model z repo.

## Kryteria sukcesu

**[Zastąpione progami z E3, pkt 7 – patrz sekcja „Decyzje po recenzji briefu (E3)”, punkt 7.]** Pierwotne brzmienie:

* Pilotażowa funkcja Avero przechodzi od briefu do utworzonych zadań w Linear w maksymalnie 3 rundach recenzji planu.
* Rdzeń działa w drugim projekcie po zmianie wyłącznie adaptera.
* Zadania wykonane przez Cursora przechodzą te same kontrole CI co zadania Claude Code.
* Workflow mierzony trzema liczbami z raportów orkiestratora: rundy recenzji planu na brief, odsetek PR scalonych bez poprawek Pascala, liczba eskalacji.

## Odrzucone opcje

* Ocena liczbowa (np. 9/10) jako warunek końca pętli: modele zawyżają i rozrzucają oceny.
* Recenzent z prawem edycji: poprawia po cichu i staje się autorem.
* Ręczne przekazywanie planu między czatami: każdy recenzent oceniał według innych kryteriów.
* Reguły w `.cursor/rules/`: nie czyta ich żaden inny agent.
* Brief i workflow specyficzne dla Avero: workflow ma być uniwersalny.
* Symlinki i submoduły gita do dystrybucji rdzenia: problemy na Windows i większa złożoność niż kopiowanie skryptem.
* Jedna pętla wizualna zamiast trzech poziomów.
* Dużo agentów od startu.

## Do zakwestionowania

Wszystkie cztery punkty rozstrzygnięte w E3: pkt 1 i 2 → decyzja E3.5, pkt 3 → E3.1, pkt 4 → E3.2 (jedna etykieta stanu jako grupa w Linear).

1. **Dwa agenty kodujące to dwa źródła niespójności.** Przełączanie z Claude Code na Cursora daje zmienną jakość i dwa zestawy instrukcji. Alternatywa: przy wyczerpanym limicie zadania czekają w kolejce, albo pełna zgodność przez `AGENTS.md` i CI.
2. **Ścieżka do Cursora omija GitHub Actions.** Dwie drogi wykonania utrudniają porównywanie i kontrolę. Alternatywa: obie drogi kończą się identycznym zestawem kontroli PR.
3. **Automatyzacja planowania przed ręcznym pilotażem.** Automatyzowanie procesu, który jeszcze się zmienia, oznacza przepisywanie automatyzacji. Alternatywa: najpierw ręcznie przejść cały proces na jednej funkcji.
4. **Dwanaście etykiet stanu** to narzut dla jednej osoby. Alternatywa: zacząć od mniejszego zestawu (np. brief, decyzje, plan do akceptacji, zaakceptowany) i dodawać w razie potrzeby.

## Otwarte pytania

brak (wszystkie pytania z recenzji briefu rozstrzygnięte w E3)

## Decyzje po recenzji briefu (E3)

Data: 2026-12-12 · Źródło: komentarz K1 w Linear `KRA-78` z 9 pytaniami i propozycjami ([recenzja briefu](https://github.com/Yamal7/Avero/blob/plan/rdzen-workflow/docs/plany/recenzja-briefu-rdzen-workflow.md)).

Odpowiedź właściciela przepisana dosłownie (odpowiedź w wątku K1, 2026-12-12 14:00 UTC+1):

> potwierdzam wszystko

Właściciel ustawił etykietę `brief-zatwierdzony`. Uwaga do zasady 5 procedury: orkiestrator działał w Linear na koncie właściciela, więc autor zmiany etykiety nie jest technicznie rozróżnialny; bramę dodatkowo potwierdził właściciel w czacie z orkiestratorem („zaaktualizowałem zadanie w linear”). Poniżej pełna treść potwierdzonych propozycji z K1 – wszystkie są wiążące dla planu.

1. **Fazy.** Pytanie: czy dzielimy projekt na fazy F0 (ręczny pilotaż) → F1 (automatyzacja) → F2 (osobne repozytorium rdzenia przy drugim projekcie)?
   - Decyzja (potwierdzona propozycja): **Tak.** Do F2 rdzeń żyje w Avero w katalogu `rdzen/` z kontrolą CI „bez treści projektowych”. (dlaczego: unikamy budowania synchronizacji i automatów dla procesu, który po pilotażu i tak się zmieni)
2. **Bezpieczniki w kodzie vs model.** Pytanie: które bezpieczniki muszą działać w kodzie już w pierwszej wersji, a które tymczasowo pilnuje Grok Bot?
   - Decyzja: W kodzie od F1 działają licznik rund, sprawdzanie autora bramy i jedna etykieta stanu (grupa w Linear). Grok Bot zostaje interfejsem czatu i raportów, a uruchamianiem ról steruje workflow GitHub Actions. (dlaczego: inaczej decyzja „bezpieczniki egzekwuje kod” jest pustą deklaracją)
3. **Tożsamość orkiestratora.** Pytanie: czy orkiestrator dostaje osobną tożsamość w Linear?
   - Decyzja: **Tak**, aplikacja OAuth z `actor=app` oraz `CODEOWNERS` i ochrona `main` w GitHub. (dlaczego: bez tego bramy „tylko właściciel” nie da się technicznie sprawdzić)
4. **Dystrybucja rdzenia w F2.** Pytanie: jak dystrybuować rdzeń w F2?
   - Decyzja: **Copier** (`copier update` w zaplanowanym workflow, który tworzy PR) z wersją w `.copier-answers.yml`. (dlaczego: daje tagi, wersję w projekcie, scalanie lokalnych zmian i działanie na Windows bez własnego kodu)
5. **Fallback na Cursora.** Pytanie: jak ma działać fallback na Cursora?
   - Decyzja: Cursor CLI jako drugi job w tym samym workflow GitHub Actions, z modelem Claude (`--model`), tym samym promptem, krokami PR i kontrolami CI; zadania `trudność:wysoka` czekają w kolejce na limit Claude Code. (dlaczego: jedna droga wykonania daje porównywalne metryki i nie łamie zasady „wykonawca na Claude”)
6. **Modele recenzentów.** Pytanie: jakie modele dostają role recenzentów?
   - Decyzja (potwierdzona propozycja): Recenzja briefu i planu przez Grok Bota, recenzja kodu w CI przez Cursor CLI w `--mode=ask` z modelem spoza rodziny Claude; mapowanie „rola → model” w adapterze sprawdzane przez skrypt. (dlaczego: obecny adapter ma Opusa po obu stronach przy zadaniach trudnych)
   - **Aneks z 2026-12-12 (po E6, decyzja właściciela po 3. rundzie recenzji planu):** część „przez Grok Bota” zastąpiona. Właściciel: „grok bot pozostanie tylko orkiestratorem a zadania będzie zlecał do claude lub cursora z recenzjami włącznie, oczywiście wybierając najlepszy do tego model w miarę trudności zadania”. Obowiązuje: Grok Bot nie recenzuje; recenzje briefu (E2), planu (E6) i kodu w CI wykonują sesje agentów w GitHub Actions (Cursor CLI `--mode=ask` na modelu spoza rodziny Claude albo Claude Code tylko do odczytu, gdy autor był z innej rodziny), a mapowanie „rola × trudność → narzędzie i model” w adapterze sprawdza skrypt. Reszta punktu 6 bez zmian.
7. **Progi kryteriów sukcesu.** Pytanie: jakie progi przyjmujemy w kryteriach sukcesu?
   - Decyzja: pilot dochodzi do `zadania-utworzone` bez `plan-eskalacja`; ≥ 70% z pierwszych 10 PR scalonych bez commitów i żądań zmian od Pascala; czas Pascala na funkcję mierzony z raportów orkiestratora (próg po F0); drugi projekt wskazany z nazwy przed F2. (dlaczego: obecne kryteria są albo zawsze spełnione, albo nierozstrzygalne)
   - Zastępuje to sekcję „Kryteria sukcesu” powyżej. Kryteria „rdzeń działa w drugim projekcie po zmianie wyłącznie adaptera” i „zadania Cursora przechodzą te same kontrole CI co zadania Claude Code” pozostają w mocy (E3 ich nie zmieniało); kryterium „maksymalnie 3 rundy” zastępuje „bez `plan-eskalacja`”.
8. **Typ pilota i recenzent designu.** Pytanie: jaki typ aplikacji jest pilotem i kiedy wchodzi recenzent designu?
   - Decyzja: Pilot to aplikacja **web** (Next.js na Vercelu, zgodnie z adapterem `AGENTS.md`). W F0/F1 deterministyczne zrzuty Playwrightem z podglądu PR, a model-recenzent designu dopiero po pilotażu. (dlaczego: brief i adapter się różnią, a czwarta rola od startu kłóci się z odrzuceniem „dużo agentów od startu”)
9. **Kopia skilli na claude.ai.** Pytanie: jak traktujemy kopię skilli na claude.ai?
   - Decyzja: Na claude.ai tylko skille fazy czatu, ZIP-y generowane w CI przy tagu i wgrywane ręcznie, a w projektach `syncClaudeAiSkills: false`. (dlaczego: nie ma API do synchronizacji, a automatyczne pobieranie z konta może wprowadzić do sesji nieaktualne wersje)

### Rozbieżności briefu rozwiązane przez E3

| Rozbieżność (z recenzji briefu) | Rozstrzygnięcie |
| --- | --- |
| Pilot „mobilny” w briefie vs Next.js na Vercelu w adapterze | Pilot web (E3.8) |
| Osobne repo i skrypt synchronizacji od startu | Fazy F0/F1/F2, `rdzen/` w Avero do F2, Copier w F2 (E3.1, E3.4) |
| „Bezpieczniki egzekwuje kod” vs model jako orkiestrator | Bezpieczniki w kodzie od F1, role uruchamia GitHub Actions (E3.2) |
| Bramy „tylko właściciel” przy wspólnym koncie Linear | Aplikacja OAuth `actor=app`, `CODEOWNERS`, ochrona `main` (E3.3) |
| Cursor „bezpośrednio” poza Actions | Drugi job w tym samym workflow, model Claude, te same kontrole (E3.5) |
| Recenzent na tym samym modelu co autor | Recenzent z innej rodziny niż autor w Actions: Cursor CLI `--mode=ask` (model spoza Claude) dla briefu, planu i kodu; Grok Bot tylko orkiestrator (E3.6 z aneksem z 2026-12-12) |
| Kryteria sukcesu bez progów | Progi z E3.7 |
| Czwarta rola (recenzent designu) od startu | Zrzuty Playwright w F0/F1, model dopiero po pilotażu (E3.8) |
| „Synchronizacja po każdej zmianie” z claude.ai bez API | Tylko skille fazy czatu, ZIP przy tagu, `syncClaudeAiSkills: false` (E3.9) |
| Dwanaście etykiet stanu bez egzekwowania „dokładnie jednej” | Jedna etykieta stanu jako grupa w Linear (E3.2) |

### Aneks z 2026-12-12 (po E6): Grok Bot wyłącznie orkiestratorem

Decyzja właściciela po 3. rundzie recenzji planu (dosłownie): „plan jest dobry z drobną uwagą, myśle że lepiej bedzie jeśli grok bot pozostanie tylko orkiestratorem a zadania będzie zlecał do claude lub cursora z recenzjami włącznie, oczywiście wybierając najlepszy do tego model w miarę trudności zadania tak jak ustaliliśmy”.

- Zmienia punkt 6 (E3.6) oraz wzmianki o recenzjach Grok Bota w tabeli rozbieżności: Grok Bot pozostaje interfejsem czatu i raportów oraz orkiestratorem (komenda z czatu, wyzwalanie i przekazywanie zadań, raport do właściciela); nie jest recenzentem.
- Recenzje briefu (E2) i planu (E6) wykonuje sesja agenta w GitHub Actions (`planowanie.yml`): Cursor CLI w trybie tylko do odczytu (`--mode=ask`) na modelu spoza rodziny Claude, albo Claude Code (tylko do odczytu), jeśli autor był z innej rodziny. Recenzja kodu w CI — jak w E3.6.
- Model dobierany do trudności zadania (`niska` / `średnia` / `wysoka`) według mapowania „rola × trudność → narzędzie i model” w adapterze (`role_modele`), sprawdzanego skryptem; planista i wykonawca zostają na Claude Code (fallback: Cursor CLI z modelem Claude).
- Reszta decyzji E3 bez zmian.
