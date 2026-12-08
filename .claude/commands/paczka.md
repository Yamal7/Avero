---
description: N kolejnych modułów w tle, bez żadnych pytań — tylko „Warunki zatrzymania”, raport na końcu. PR zostają do scalenia według AGENTS.md.
argument-hint: "[N — liczba modułów, domyślnie 3, nie więcej niż 5]"
---

Tryb **paczka** (`docs/PLAN.md` › „Tryby pracy”). Właściciela nie ma — nikt nie odpowie na pytanie, więc nie zadawaj żadnego.

Zakres: $ARGUMENTS.

- Puste argumenty → **3 moduły**, nie reszta fazy.
- Podane N większe niż 5 → i tak **5**.
- Twardy limit: **5 PR** w jednej paczce, także PR `[do akceptacji]`. Po limicie stop i raport z punktu 6 (warunek zatrzymania B.5).

1. Start sesji jak w `CLAUDE.md` › „Sposób pracy”: `git pull` na `main`, stan z tabeli modułów, porządki w Linear.
2. Moduły z `docs/PLAN.md` są zaakceptowane z góry. Dla każdego: plan zapisz w opisie PR (bez czekania na akceptację) i realizuj według „Pętli modułu” — osobny subagent `wykonawca`, weryfikacja, `reviewer`, potem `odbior`. Błędy z grupy „Błędy” wracają do wykonawcy według „Pętli recenzji” (dwie rundy tym samym modelem, trzecia na Opusie, potem bez czwartej: PR `[do akceptacji]`, wpis w `docs/status/KRA-….md`, kolejny niezależny moduł). Werdykt `AUTO_MERGE_OK` → PR bez tytułu `[do akceptacji]`. Inny werdykt → tytuł `[do akceptacji]`. Nie uruchamiaj `gh pr merge` i nie włączaj auto-merge (`AGENTS.md`).
3. Kolejność z tabeli; moduł z niescaloną zależnością — weź następny wolny albo poczekaj na scalenie (`gh pr checks <nr> --watch`).
4. „Warunki zatrzymania”: grupa A — PR `[do akceptacji]` bez `--auto` i następny moduł, który od niego nie zależy; grupa B — przerwij paczkę.
5. Pytania do projektu → zadanie „kod → projekt” + wpis w `docs/status/KRA-….md`, praca idzie dalej.
6. Na koniec (także po przerwaniu) raport dla właściciela, na początku najważniejsze:
   - **Wymaga decyzji** — PR `[do akceptacji]`, powód przerwania,
   - **Otwarte PR** — do scalenia przez Managera Projektu albo z tytułem `[do akceptacji]`, oraz te, które jeszcze czekają na CI,
   - **Pytania do projektu** — numery zadań „kod → projekt”,
   - **Odstępstwa od makiet**.
