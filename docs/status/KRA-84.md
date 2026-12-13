# KRA-84 — T6 Prototyp: autor bramy z historii Linear

Etap 1 (przed scaleniem).

Zrobione: czysta funkcja `autorBramy` (`wlasciciel` | `inny` | `nierozstrzygalny`) w `rdzen/skrypty/autor-bramy.mjs`, klient `rdzen/skrypty/linear.mjs` (client_credentials albo `LINEAR_ORKIESTRATOR_TOKEN`, osobny komunikat dla 401), workflow `.github/workflows/rdzen-prototyp.yml` (tylko `workflow_dispatch`). `docs/adapter-rdzenia.json` ma `aktor_aplikacji.linear_id: null` — identyfikator `actor=app` dopisze etap 2 z `viewer.id`, nie identyfikator aplikacji OAuth. `scripts/pr-body-check.mjs` przyjmuje `Part of KRA-<nr>` tylko razem z sekcją `## Etap 2 (D13)`.

Odstępstwa: tryb `ustaw-jako-aplikacja` najpierw zdejmuje etykietę, jeśli już jest na zadaniu, i nakłada ją ponownie — inaczej historia nie dostałaby nowego wpisu dodania. Werdykt w przebiegu `odczyt` jest `nierozstrzygalny`, dopóki adapter nie ma identyfikatora aktora.
