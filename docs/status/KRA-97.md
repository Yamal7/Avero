# KRA-97 — T30 ZIP-y skilli fazy czatu przy tagu rdzenia

Zrobione: `rdzen/skrypty/pakuj-skille.mjs` czyta `skille_fazy_czatu` z adaptera i pakuje `rdzen/skille/<nazwa>/` do `<nazwa>.zip` z folderem skilla w korzeniu. Test na katalogu syntetycznym sprawdza listę wpisów i zgodność `SKILL.md` także przez `unzip`. Workflow `.github/workflows/rdzen-skille-zip.yml` startuje przy tagu `rdzen-v*`, powtarza `unzip -l` i porównanie `SKILL.md`, potem wrzuca zipy jako artefakt. `rdzen/README.md` opisuje ręczne wgranie na claude.ai i to, że na koncie są tylko skille fazy czatu.

Odstępstwa: etap 2 (tag `rdzen-v0.1.0` na `main`, artefakt z zipem skilla fazy czatu) jest po scaleniu — tag zakłada właściciel. Tego tagu ten PR nie tworzy. Opis PR ma `Closes`, nie `Part of`, bo tak brzmi zlecenie; reguła D13 w procedurze chce `Part of`, żeby scalenie nie zamykało zadania przed komentarzem z linkiem do przebiegu.
