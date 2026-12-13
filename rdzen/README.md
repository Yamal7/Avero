# Rdzeń workflow

Rdzeń to część procesu pracy agentów, która nie zależy od projektu. Zasada: **bez treści projektowych**. W `rdzen/` nie ma nazw produktu, zespołów, ludzi, identyfikatorów zadań ani poleceń konkretnego projektu. Takie wartości czyta rdzeń z adaptera (`docs/adapter-rdzenia.json`); lista słów zakazanych jest w polu `zakazane_w_rdzeniu`, a test `tests/rdzen-neutralnosc.test.ts` pilnuje, żeby żadne z nich nie trafiło do tego katalogu.

## Struktura

- `etapy/` — katalog etapów, ścieżki zadań, słowniki wykonawców i trudności.
- `skille/` — skille agentów.
- `procedury/` — procedury procesu.
- `agenci/` — opisy ról agentów.
- `skrypty/` — skrypty pomocnicze.
- `testy/` — testy rdzenia.
- `szablony/` — szablony zadań i dokumentów.

## Pliki poza tym katalogiem

`rdzen/manifest.json` wymienia workflowy rdzenia i kopie, które narzędzia czytają poza `rdzen/`. Każdy wpis ma tryb `dosłowna` (workflow i kopia bez podstawień) albo `podstawienie` (wartości z adaptera wchodzą w treść kopii).

`rdzen/skrypty/rozloz.mjs` kopiuje źródła w jedną stronę: skille, procedury, definicje ról i szablon pull requesta. Podstawia wartości według mapy w manifeście i dopisuje komentarz, że plik jest generowany. W kopii skilla i definicji roli komentarz stoi za nagłówkiem YAML, żeby pole `name` zostało na początku pliku. `rdzen/skrypty/rozloz.mjs --check` kończy się kodem 0, gdy kopie są zgodne ze źródłem, i kodem 1 przy różnicy.

`rdzen/skrypty/sprawdz-odwolania.mjs` sprawdza, że workflow z manifestu wskazuje istniejące pliki. Workflowu, którego jeszcze nie ma, nie traktuje jako błędu: wypisuje ostrzeżenie i idzie dalej.

`rdzen/skrypty/sprawdz.mjs` uruchamia po kolei każdy `rdzen/skrypty/sprawdz-*.mjs`, a na końcu `rozloz.mjs --check`. Nowa kontrola to nowy plik `sprawdz-*.mjs`; workflow się od tego nie zmienia. Na start są: neutralność (`sprawdz-neutralnosc.mjs`, ta sama reguła co test poza tym katalogiem), nagłówki skilli (`sprawdz-skille.mjs`: pole `name` równe nazwie folderu), odwołania, zgodność kopii i `sprawdz-workflowy.mjs` (`actionlint` w przypiętej wersji, z kontrolą sumy SHA-256, na workflowach z manifestu). Workflow `.github/workflows/rdzen.yml` woła ten jeden skrypt.

Parametry projektu (prefiks gałęzi, klucz zespołu, polecenia, plik promptu) czyta `rdzen/skrypty/adapter.mjs`. W tym katalogu ich nie zapisuj.
