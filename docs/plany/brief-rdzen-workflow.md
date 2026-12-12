# Brief: Rdzeń workflow AI (pętle wielokrotnego użytku)

Data: 2026-12-12 · Projekt: nowy (pilot: Avero, repo `Yamal7/avero`) · Typ: projekt
Zadanie Linear: `KRA-78` · Plik w repo: `docs/plany/brief-rdzen-workflow.md`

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
* [Ustalone] Orkiestrator: Grok Bot (przetestowany). Pobiera zadania z Linear, zleca je do Claude Code przez GitHub Actions, po wyczerpaniu limitu do Cursora bezpośrednio, a po zakończeniu raportuje.
* [Ustalone] Pętla kodująca już działa: planista, wykonawca, recenzent oraz bezpieczniki, hooki i CI. Pascal scala PR.
* [Ustalone] Etapy zadań wybierane z puli (katalog etapów), podobnie jak skille i narzędzia.
* [Ustalone] Docelowo orkiestracja przez skrypt lub GitHub Actions.
* [Ustalone] Skille obecnie w `.claude/skills/`, proces w `docs/procedury/proces-planowania.md` (repo Avero).
* [Ustalone] Podział na rdzeń wspólny i adapter projektu. Rdzeń nie zawiera nic projektowego.
* [Ustalone] Rdzeń w osobnym repozytorium. Skrypt kopiuje skille i procedury do `.claude/skills/` i `docs/procedury/` projektu – działa w GitHub Actions i na Windows bez symlinków i submodułów.
* [Ustalone] Wersjonowanie rdzenia tagami; wersja zapisana w adapterze projektu; aktualizacja projektu jako PR tworzony przez skrypt.
* [Ustalone] Na start rdzeń obsługuje aplikacje z UI (web i mobile); etapy UI w katalogu etapów są opcjonalne, żeby później dodać inne typy projektów.
* [Ustalone] Repo jest jedynym źródłem prawdy dla skilli; konto claude.ai to kopia synchronizowana po każdej zmianie w repo.
* [Ustalone] Ścieżkę zadania przypisuje planista, recenzent ją sprawdza, a Pascal akceptuje razem z planem. Orkiestrator tylko ją wykonuje.
* [Ustalone] Warunek końca pętli to stała checklista i zero uwag blokujących, a nie ocena liczbowa. Maksymalnie 3 rundy, potem eskalacja.
* [Ustalone] Bezpieczniki egzekwuje kod (CI, skrypt), a nie model. Logika workflow leży w plikach rdzenia, a nie w konfiguracji bota.
* [Ustalone] Stan procesu w etykietach Linear. Bramy przechodzi tylko właściciel.
* [Ustalone] Wspólne instrukcje w `AGENTS.md`, a `CLAUDE.md` je importuje. Krytyczne bezpieczniki w CI, żeby Cursor i Claude Code podlegały tym samym kontrolom.
* [Ustalone] Recenzenci działają na innym modelu niż autorzy: najpierw recenzja planu, potem recenzja kodu w CI. Planista i wykonawca zostają na Claude.
* [Ustalone] Recenzent designu jako czwarta rola w pętli kodującej dla zadań z UI, oparty na zrzutach z podglądu PR.
* [Ustalone] Maksymalnie 2–3 zadania równolegle, bo wąskim gardłem jest przegląd Pascala.
* [Ustalone] Obecny przepływ realizacji (Grok Bot → Claude Code lub Cursor → raport → scalenie) zostanie spisany jako `docs/procedury/proces-realizacji.md`, uruchamiany etykietą `zadania-utworzone`, zanim zostanie zmieniony.

## Ograniczenia

* Narzędzia: Claude Code, Cursor, Grok Bot, Linear, GitHub (Actions), Supabase, Vercel, Sentry.
* Limit subskrypcji Claude Code wymusza przełączanie na Cursora.
* Pilot Avero: aplikacja mobilna, zadania w Linear, makiety w kodzie, stos do poznania przez model z repo.

## Kryteria sukcesu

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

1. **Dwa agenty kodujące to dwa źródła niespójności.** Przełączanie z Claude Code na Cursora daje zmienną jakość i dwa zestawy instrukcji. Alternatywa: przy wyczerpanym limicie zadania czekają w kolejce, albo pełna zgodność przez `AGENTS.md` i CI.
2. **Ścieżka do Cursora omija GitHub Actions.** Dwie drogi wykonania utrudniają porównywanie i kontrolę. Alternatywa: obie drogi kończą się identycznym zestawem kontroli PR.
3. **Automatyzacja planowania przed ręcznym pilotażem.** Automatyzowanie procesu, który jeszcze się zmienia, oznacza przepisywanie automatyzacji. Alternatywa: najpierw ręcznie przejść cały proces na jednej funkcji.
4. **Dwanaście etykiet stanu** to narzut dla jednej osoby. Alternatywa: zacząć od mniejszego zestawu (np. brief, decyzje, plan do akceptacji, zaakceptowany) i dodawać w razie potrzeby.

## Otwarte pytania

brak
