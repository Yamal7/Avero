# KRA-79 — T1 Adapter rdzenia

Zrobione: `docs/adapter-rdzenia.json` (wartości Avero, wszystkie klucze z §2 i T1, `role_modele` wg T17), `tests/adapter-rdzenia.test.ts`, odnośniki w `AGENTS.md` i §2 `docs/procedury/proces-planowania.md`.

Braki do uzupełnienia (pole `uwagi` w JSON, wartości `null`):
- `wlasciciel.linear_id` i `zespol_linear.id` — identyfikatorów Linear nie ma w repozytorium, Linear MCP był niedostępny.
- `wykonawca_fallback.*.model` — model Claude w Cursorze wyznacza T10.
- `pula_cursora` ma tylko `grok-4.7` i `composer-2.5`; identyfikatory Grok 4.6 / 4.5 nie występują w repozytorium.

Klucz `uwagi` jest spoza specyfikacji; narzędzia (T13/T17) mają go ignorować. Jednostka limitów czasu (minuty) jest w `uwagi` i w kolumnie „Przykład” §2.

Niespełniony element: `wlasciciel.linear_id` i `zespol_linear.id` = `null` — do uzupełnienia.
