# Dziennik pilota F0

Zadanie pilota: [KRA-85](https://linear.app/kranz/issue/KRA-85/t7-pilot-f0-planowanie-funkcji-avero-recznie-e1-e8) (T7 – planowanie ręczne E1–E8).
Brief funkcji: [KRA-119](https://linear.app/kranz/issue/KRA-119/brief-kolumna-zaznaczania-na-listach-jak-w-linear).
Funkcja źródłowa: [KRA-75](https://linear.app/kranz/issue/KRA-75/listy-m04-kolumna-zaznaczania-grupowanie-po-kategorii-warstwy-na).
Gałąź planowania: `plan/kolumna-zaznaczania-na-listach`.

Dziennik prowadzi orkiestrator według T7. Każdy etap E1–E8 dostaje wpis: znacznik czasu, rola, model, liczba rund, odstępstwa od procedury oraz zdarzenia Pascala w kategorii „decyzja/brama” albo „obsługa pilota”. Wpis E8 powstanie przy wykonaniu tego etapu.

## E1 — Sprawdzenie briefu

- Czas: 2026-12-13 13:45 CET
- Rola: orkiestrator
- Model: Grok 4.7 (Cursor)
- Rundy: 0 (kontrola formalna, bez recenzji)
- Zdarzenia Pascala: akceptacja briefu zapisana w [KRA-119](https://linear.app/kranz/issue/KRA-119/brief-kolumna-zaznaczania-na-listach-jak-w-linear) („Brief zaakceptował właściciel 2026-12-13, w całości”) — „decyzja/brama”. W E1 brak zdarzeń „obsługa pilota”.

Komplet 12/12 etykiet §3 zweryfikowany w Linear (zespół `Kranz_`): `brief`, `brief-niekompletny`, `brief-recenzja`, `brief-decyzje`, `brief-zatwierdzony`, `plan-w-toku`, `plan-do-akceptacji`, `plan-poprawki`, `plan-eskalacja`, `plan-zaakceptowany`, `zadania-utworzone`, `proces-blad`.

Brief [KRA-119](https://linear.app/kranz/issue/KRA-119/brief-kolumna-zaznaczania-na-listach-jak-w-linear) przeszedł kontrolę formalną 9/9 sekcji: Cel, Użytkownicy i kontekst użycia, Zakres, Decyzje, Ograniczenia, Kryteria sukcesu, Odrzucone opcje, Do zakwestionowania, Otwarte pytania. Zadanie ma etykietę stanu `brief` i jest powiązane `related` z [KRA-85](https://linear.app/kranz/issue/KRA-85/t7-pilot-f0-planowanie-funkcji-avero-recznie-e1-e8) i [KRA-75](https://linear.app/kranz/issue/KRA-75/listy-m04-kolumna-zaznaczania-grupowanie-po-kategorii-warstwy-na).

Utworzono gałąź `plan/kolumna-zaznaczania-na-listach` z aktualnego `main`, zapisano `docs/plany/brief-kolumna-zaznaczania-na-listach.md` i otwarto roboczy PR: https://github.com/Yamal7/Avero/pull/99.

Odstępstwo / obserwacja procesowa: w [KRA-119](https://linear.app/kranz/issue/KRA-119/brief-kolumna-zaznaczania-na-listach-jak-w-linear) znalazła się sekcja „Agent notes” informująca o lokalnej pracy na gałęzi `kra-75-kolumna-zaznaczania` — do uwzględnienia w retro T9.

## E2 — Recenzja briefu

- Czas: 2026-12-13 13:56 CET
- Rola: recenzent briefu, niezależna sesja Cursor tylko do odczytu (`bc-7967ee8c-6e75-56d1-a2c0-440d7e602059`)
- Wejście: brief, `docs/adapter-rdzenia.json`, kod kolekcji, skill `recenzja-briefu`
- Model: niepodany w zapisie wyniku tej sesji
- Rundy: 1
- Zdarzenia Pascala: brak. Dalej brama E3 („decyzja/brama”).

Wynik: 4 uwagi (1 blokująca dot. `Closes KRA-75` vs zadanie potomne z E8, 2 istotne dot. `:focus-visible`/`selection.selected` i `pointer-coarse:`, 1 drobna dot. `pnpm verify:fast`/`pnpm verify`), 3 pytania do właściciela (K1), przejście do `brief-decyzje` / brama E3.

Pełna recenzja: `docs/plany/recenzja-briefu-kolumna-zaznaczania-na-listach.md`.

## E3 — Decyzje człowieka

- Czas: 2026-12-13 14:00 CET
- Rola: właściciel (brama)
- Model: nie dotyczy
- Rundy: 0
- Zdarzenia Pascala: zatwierdzenie w czacie wszystkich 3 propozycji z recenzji E2 oraz dopisania `pnpm verify:fast` / `pnpm verify` — „decyzja/brama”. Brak zdarzeń „obsługa pilota”.

Pascal zatwierdził w czacie wszystkie 3 propozycje z recenzji E2 oraz dopisanie `pnpm verify:fast` / `pnpm verify`.

Brief zaktualizowany na gałęzi planowania (`docs/plany/brief-kolumna-zaznaczania-na-listach.md`, sekcje „Decyzje” i „Kryteria sukcesu”; wcześniejsze brzmienie zostaje jako historia). Etykieta w Linear zmieniona na `brief-zatwierdzony` (brama E3 potwierdzona w czacie zgodnie z trybem ręcznym F0).

Gotowe do etapu E4 (planista Claude ze skillem `napisz-plan`).

## E4 — Aktualizacja briefu o decyzje

- Czas: 2026-12-13 14:00 CET (zapis razem z bramą E3)
- Rola: orkiestrator
- Model: Grok 4.7 (Cursor)
- Rundy: 0
- Zdarzenia Pascala: brak nowych. Potwierdzenie trzech propozycji z E2 jest w wpisie E3 — „decyzja/brama”.

Decyzje właściciela są w `docs/plany/brief-kolumna-zaznaczania-na-listach.md`, sekcja „Rozstrzygnięcia E3”, obok wcześniejszego brzmienia. Wynik E4 według procedury: etykieta `plan-w-toku`, przejście do E5.

## E5 — Planowanie

- Czas: 2026-12-13 14:11 CET
- Rola: planista
- Model: Claude (`claude -p --permission-mode plan`, skill `napisz-plan`)
- Rundy: 1 (wersja planu: 1)
- Zdarzenia Pascala: lokalne uruchomienie planisty — „obsługa pilota”. W F0 nie ma jeszcze workflow planisty w GitHub Actions.

Pascal uruchomił planistę lokalnie. Planista wykrył na lokalnej maszynie niezatwierdzony szkic w `src/components/collection/table.tsx` i `docs/status/KRA-75.md`, słusznie wykluczył je z PR i zapisał jako pytanie otwarte. Plan: 1 zadanie (T1), 1 decyzja do akceptacji (fokus Tab na nagłówku), 2 otwarte pytania. Zapis: `docs/plany/plan-kolumna-zaznaczania-na-listach.md`. Etykieta stanu bez zmiany względem E4: `plan-w-toku`. Przejście do E6.

## E6 — Pętla recenzji planu

### Runda 1/3

- Czas: 2026-12-13 14:21 CET
- Rola: recenzent planu, sesja Cursor tylko do odczytu
- Model: niepodany w zapisie wyniku
- Rundy: 1/3
- Zdarzenia Pascala: brak. Rozmowa o limicie puli jest we wnioskach pod T9, nie w tej rundzie.

Status: `DO POPRAWY` (2 blokujące, 2 istotne, 2 drobne). Recenzent w Cursorze skompilował `tailwindcss@4.3.5` na `src/app/tailwind.css` i złapał m.in. `@media (width < 761px)` zamiast `max-width`, brak powiązania decyzji (a)/(b) z kryterium T1, współdzielenie `checkBox(on)` przez `toolbar.tsx` i `person-categories.tsx` oraz fakt, że szkic z `table.tsx` i `docs/status/KRA-75.md` był tylko lokalny na maszynie Pascala (nie ma go na gałęzi planowania). Raport: `docs/plany/recenzja-planu-kolumna-zaznaczania-na-listach-r1.md`.

Etykieta stanu zostaje `plan-w-toku`. Przejście do E5 (runda poprawek, wersja 2).

## E5 — Runda poprawek, wersja 2

- Czas: 2026-12-13 14:32 CET
- Rola: planista
- Model: Claude (`claude -p --permission-mode plan`, skill `napisz-plan`)
- Rundy: 2 (wersja planu: 2)
- Zdarzenia Pascala: lokalne uruchomienie rundy poprawek — „obsługa pilota”.

Planista Claude uwzględnił wszystkie 6 uwag z recenzji rundy 1 i podniósł wersję na 2. Zapis: `docs/plany/plan-kolumna-zaznaczania-na-listach.md`. Etykieta stanu zostaje `plan-w-toku`. Przejście do E6 (Runda 2/3).

## E6 — Runda 2/3

- Czas: 2026-12-13 14:38 CET
- Rola: recenzent planu, niezależna sesja
- Model: niepodany w zapisie wyniku
- Rundy: 2/3
- Zdarzenia Pascala: brak

Status: `GOTOWY DO AKCEPTACJI`. Checklista 15/15 spełniona, 6/6 uwag z rundy 1 rozwiązanych, 0 nowych uwag. Raport: `docs/plany/recenzja-planu-kolumna-zaznaczania-na-listach-r2.md`. Przejście do E7.

## E7 — Raport do akceptacji

- Czas: 2026-12-13 14:38 CET
- Rola: orkiestrator
- Model: Grok 4.7 (Cursor)
- Rundy: 2/3
- Zdarzenia Pascala: brak. Brama `plan-zaakceptowany` czeka — „decyzja/brama”.

Komentarz K2 na [KRA-119](https://linear.app/kranz/issue/KRA-119/brief-kolumna-zaznaczania-na-listach-jak-w-linear). Etykieta stanu: `plan-do-akceptacji` (zdjęte `plan-w-toku`). PR #99 jest gotowy do przeglądu i zostaje niescalony do bramy `plan-zaakceptowany` (scalenie w E8).

## E8 — Tworzenie zadań

brak wpisu — etap niewykonany.

## Wnioski pod retrospektywę T9

- **Limit puli Grok/Cursor vs Claude** (z rozmowy z właścicielem): w docelowej automatyzacji F1/F2 pętlę orkiestracji (zapisy plików, licznik rund, wywołania) powinien prowadzić skrypt w GitHub Actions (0 tokenów z puli Grok/Cursor), a przy błędzie limitu/quota `cursor-cli` skrypt workflow powinien mieć automatyczny fallback recenzenta na świeżą sesję `claude-code` (`tylko-odczyt`) z adnotacją w raporcie, żeby wyczerpanie jednej puli nie zatrzymywało projektu.
