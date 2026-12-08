# MCP i CODEOWNERS — kroki ręczne

Skład agentów: [`docs/AGENCI.md`](AGENCI.md). Obieg pracy: [`AGENTS.md`](../AGENTS.md).

Pliki `.mcp.json` i `.cursor/mcp.json` włączają Linear i Sentry po zalogowaniu konektora w narzędziu agenta. Tokenów nie ma w repozytorium.

## Supabase staging (dopisz po utworzeniu projektu)

Nie wpisuj refu produkcyjnego projektu „Avero”. Gdy istnieje osobny projekt staging (instrukcja w `docs/wdrozenie.md`), dopisz lokalnie, nie do gita, albo w konfiguracji użytkownika:

```json
"supabase-staging": {
  "command": "npx",
  "args": ["-y", "@supabase/mcp-server-supabase@latest", "--read-only", "--project-ref=REF_STAGINGU"]
}
```

Token Supabase zostaw w zmiennej środowiska konta, nie w repozytorium.

## Wymóg recenzji CODEOWNERS

Plik `.github/CODEOWNERS` wskazuje `@Yamal7` przy `supabase/migrations/` i `supabase/tests/`. Sam plik nikogo nie blokuje.

Żeby GitHub wymagał tej recenzji przed scaleniem: Settings → Branches → reguła `main` → włącz „Require a pull request before merging” oraz „Require review from Code Owners”. Nie włączaj tego, dopóki właściciel nie chce przeglądać każdego PR ze schematem — do tej pory plik tylko podpowiada recenzenta.
