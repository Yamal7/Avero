@AGENTS.md

## Tylko Claude Code

Uprawnienia i hooki tej sesji zostają w `.claude/settings.json` (allow / ask / deny oraz PreToolUse, PostToolUse, Stop). Nie usuwaj ich — Cursor ma osobny odpowiednik w `.cursor/hooks.json`. Zdarzenie `preToolUse` z matcherem `Write` chroni te same pliki co PreToolUse Claude (Cursor nie ma `beforeFileEdit`).

- Tryby: `/kontrola`, `/plany N`, `/paczka N` (`.claude/commands`). Sesja główna → subagent `wykonawca` → `reviewer` → `odbior`. Sesja główna jest agentem kodującym. Raport stanu i migrację prowadzi Manager Projektu (`docs/procedury/`, skład w `docs/AGENCI.md`).
- Modele: odbior na Haiku; wykonawca na Sonnecie, a przy etykiecie `trudność:wysoka` na Opusie (sesja główna nadpisuje model przy wywołaniu); reviewer na Opusie. Trzecia runda poprawek po reviewer też idzie na Opusie (`docs/PLAN.md` › „Modele”, `docs/AGENCI.md`).
- Nie scalaj PR i nie włączaj auto-merge. Po `reviewer` uruchom `odbior`. Werdykt `AUTO_MERGE_OK` znaczy, że kryteria są spełnione i PR czeka na Managera Projektu; inny werdykt to tytuł `[do akceptacji]`. Obieg: `AGENTS.md`. Skład: `docs/AGENCI.md`.
- `/paczka` bez liczby bierze 3 moduły i kończy się najpóźniej po 5 PR.

## Sposób pracy

Start sesji, zanim ruszysz moduł:

1. `git pull` na `main` (bez force-push; gałąź zadania od aktualnego `main`).
2. Stan z tabeli modułów w `docs/PLAN.md` i z Linear — bierz moduł, który nie jest Done i ma scalone zależności.
3. Porządki w Linear: zadanie Done tylko gdy kod jest na `main`; numer modułu, jeśli brakuje; etykiety „projekt → kod” / „kod → projekt” zgodnie z `docs/PLAN.md`.

Dalej obowiązuje „Pętla modułu”, „Pętla recenzji” i „Warunki zatrzymania” w `docs/PLAN.md`. Szczegóły komend: `.claude/commands/`.
