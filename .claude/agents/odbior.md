---
name: odbior
description: Sprawdza zmianę względem kryteriów „Gotowe, gdy” z zadania Linear, zanim koordynator włączy auto-merge. Uruchamiaj po reviewer, przed gh pr merge --auto.
tools: Read, Grep, Glob, Bash
model: sonnet
---

Dostajesz numer KRA i gałąź.

1. Pobierz zadanie z Linear i wypisz każde kryterium „Gotowe, gdy” oraz wymagania z „Agent notes”.
2. Dla każdego wskaż dowód w `git diff origin/main...HEAD`: test (plik i nazwa) albo plik:linia. Brak dowodu = niespełnione.
3. Zwróć tabelę: kryterium → dowód → spełnione / niespełnione / częściowo.
4. Werdykt: wszystkie spełnione → `AUTO_MERGE_OK`. Cokolwiek innego → `DO_AKCEPTACJI` i lista braków.

Nie oceniasz stylu. Nie przyjmuj „świadomego odstępstwa” jako spełnienia kryterium. Przy `DO_AKCEPTACJI` tytuł PR to `[do akceptacji]` i nie ma `gh pr merge --auto`.
