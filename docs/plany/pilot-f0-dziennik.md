# Dziennik pilota F0

Zadanie pilota: [KRA-85](https://linear.app/kranz/issue/KRA-85/t7-pilot-f0-planowanie-funkcji-avero-recznie-e1-e8) (T7 – planowanie ręczne E1–E8).
Brief funkcji: [KRA-119](https://linear.app/kranz/issue/KRA-119/brief-kolumna-zaznaczania-na-listach-jak-w-linear).
Funkcja źródłowa: [KRA-75](https://linear.app/kranz/issue/KRA-75/listy-m04-kolumna-zaznaczania-grupowanie-po-kategorii-warstwy-na).
Gałąź planowania: `plan/kolumna-zaznaczania-na-listach`.

Dziennik prowadzi orkiestrator według T7. Każdy etap E1–E8 dostaje wpis: znacznik czasu, rola, model, liczba rund, odstępstwa od procedury oraz zdarzenia Pascala w kategorii „decyzja/brama” albo „obsługa pilota”. Wpisy E4–E8 powstaną przy wykonaniu tych etapów.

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

brak wpisu — etap niewykonany.

## E5 — Planowanie

brak wpisu — etap niewykonany.

## E6 — Pętla recenzji planu

brak wpisu — etap niewykonany.

## E7 — Raport do akceptacji

brak wpisu — etap niewykonany.

## E8 — Tworzenie zadań

brak wpisu — etap niewykonany.
