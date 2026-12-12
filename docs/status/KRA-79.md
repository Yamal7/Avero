# KRA-79 — T1 Adapter rdzenia

Zrobione: `docs/adapter-rdzenia.json` (wartości Avero, wszystkie klucze z §2 i T1, `role_modele` wg T17), `tests/adapter-rdzenia.test.ts`, odnośniki w `AGENTS.md` i §2 `docs/procedury/proces-planowania.md`.

Braki do uzupełnienia (pole `uwagi` w JSON):
- `wykonawca_fallback.*.model` — model Claude w Cursorze wyznacza T10.
- `pula_cursora` ma tylko `grok-4.7` i `composer-2.5`; identyfikatory Grok 4.6 / 4.5 nie występują w repozytorium.

Klucz `uwagi` jest spoza specyfikacji; narzędzia (T13/T17) mają go ignorować. Jednostka limitów czasu (minuty) jest w `uwagi` i w kolumnie „Przykład” §2.

Uzupełniono na życzenie właściciela (odczytane z Linear): `wlasciciel.linear_id` = `35213661-abc6-44d1-a585-cfbc3f8b97e2`, `zespol_linear.id` = `f0faa3b6-4f2a-4d20-b15b-402fa16ba612`. Test sprawdza, że oba są UUID.
