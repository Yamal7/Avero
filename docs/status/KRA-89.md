# KRA-89 — T12 Źródła rdzenia w `rdzen/`

Zrobione: skille planowania i procedury (z poprawkami T9, przykłady w §2: `Właściciel`, `ZESP`) jako źródła w `rdzen/`; skrypty workflowów w `rdzen/skrypty/` z odczytem prefiksu gałęzi i klucza zespołu z adaptera; definicje `wykonawca` / `reviewer` / `odbior` i szablon PR z podstawieniami; `docs/prompt-wykonawcy.md`; `claude-code.yml`, `pr-body.yml` i `agent-labels.yml` wołają skrypty z `rdzen/skrypty/`; manifest, `rozloz.mjs`, `sprawdz-odwolania.mjs`; test neutralności obejmuje pliki manifestu o trybie `dosłowna`.

Odstępstwa: kopie o trybie `podstawienie` (agenci, szablon PR) są generowane i celowo zawierają wartości z adaptera. Pięć workflowów z manifestu (`rdzen.yml`, `planowanie.yml`, `recenzja-kodu.yml`, `realizacja.yml`, `rdzen-aktualizacja.yml`) jeszcze nie istnieje — `sprawdz-odwolania.mjs` pomija je z ostrzeżeniem. Etap 2 (uruchomienie `claude-code.yml` z `main`) jest po scaleniu.
