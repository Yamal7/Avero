# KRA-82 T3 Spisanie procesu realizacji

## Zrobione

- `docs/procedury/proces-realizacji.md`: procedura w obecnym kształcie (wyzwalacz, wejście, kroki R1–R6, bezpieczniki z odnośnikami do źródeł, limit subskrypcji, etap 2 D13, wyjście i raport).
- `docs/procedury/proces-planowania.md` §7: poprawiony odnośnik do procesu realizacji.
- `AGENTS.md`: procedura dopisana do listy procedur operacyjnych.

## Odstępstwa i pytania

- Bramka opisu PR (`scripts/pr-body-check.mjs`) wymaga dziś `Closes KRA-<nr>` i nie obsługuje `Part of` z reguły D13 (etap 1). Procedura to odnotowuje. Rozszerza ją pierwsze zadanie D13 w `docs/plany/plan-rdzen-workflow.md`.
- Rozbieżność: adapter (`wykonawca_fallback`, trudność `wysoka` = `czeka`) mówi, że zadania `trudność:wysoka` czekają na limit Claude, a `docs/AGENCI.md` (l. 94 i 140) kieruje je na Cursor (Grok 4.7). Procedura tego nie rozstrzyga. Pytanie: która wersja obowiązuje?
- Adapter nie ma ról `reviewer` i `odbior`; procedura odsyła do `.claude/agents/*.md`.
