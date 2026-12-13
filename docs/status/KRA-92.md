# KRA-92 — T13 Kontrola CI „Rdzeń”

Zrobione: `rdzen/skrypty/sprawdz.mjs` uruchamia wszystkie `sprawdz-*.mjs` i na końcu `rozloz.mjs --check`. Kontrole: neutralność (logika testu z T2/T12, kopie `podstawienie` pominięte), nagłówki skilli (`name` = folder), odwołania, zgodność kopii, `actionlint` 1.7.12 z przypiętą sumą SHA-256 na workflowach z manifestu. Workflow `.github/workflows/rdzen.yml`, job „Rdzeń”, bez filtra ścieżek i bez `if` na jobie. Test neutralności woła moduł.

Odstępstwa: `on.pull_request.branches` to `main` i `cursor/**`. Samo `main` nie uruchomiłoby przebiegu na PR dowodowym, którego baza jest gałęzią zadania (jedyna zmiana: `docs/PLAN.md`), zanim ten plik jest na `main`. Każdy PR do `main` i tak dostaje status. `actionlint` idzie bez shellcheck i pyflakes, żeby wynik zależał tylko od przypiętej binarki.
