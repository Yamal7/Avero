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
