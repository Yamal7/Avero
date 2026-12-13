# KRA-84 — T6 Prototyp: autor bramy z historii Linear

Etap 2, krok 2. Zadanie zamyka się dopiero po komentarzu z linkami do trzech przebiegów weryfikacji (kroki 4–6).

Zrobione: czysta funkcja `autorBramy` (`wlasciciel` | `inny` | `nierozstrzygalny`) w `rdzen/skrypty/autor-bramy.mjs`, klient `rdzen/skrypty/linear.mjs` (client_credentials albo `LINEAR_ORKIESTRATOR_TOKEN`, osobny komunikat dla 401), workflow `.github/workflows/rdzen-prototyp.yml` (tylko `workflow_dispatch`). `docs/adapter-rdzenia.json` ma `aktor_aplikacji.linear_id` = `b9fcb85f-3168-410a-997a-55b689f3f95d` — `viewer.id` z przebiegu odczytu na KRA-118 (https://github.com/Yamal7/Avero/actions/runs/49103564630), czyli `actor=app`, nie identyfikator aplikacji OAuth. `scripts/pr-body-check.mjs` przyjmuje `Part of KRA-<nr>` tylko razem z sekcją `## Etap 2 (D13)`.

Odstępstwa: tryb `ustaw-jako-aplikacja` najpierw zdejmuje etykietę, jeśli już jest na zadaniu, i nakłada ją ponownie — inaczej historia nie dostałaby nowego wpisu dodania. Pierwszy przebieg `odczyt` (run 49103564630) zwrócił `nierozstrzygalny`, bo adapter miał wtedy `null`.
