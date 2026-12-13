# MCP i CODEOWNERS — kroki ręczne

Skład agentów: [`docs/AGENCI.md`](AGENCI.md). Obieg pracy: [`AGENTS.md`](../AGENTS.md).

Pliki `.mcp.json` i `.cursor/mcp.json` włączają Linear i Sentry po zalogowaniu konektora w narzędziu agenta. Tokenów nie ma w repozytorium.

## Supabase staging (dopisz po utworzeniu projektu)

Nie wpisuj refu produkcyjnego projektu „Avero”. Gdy istnieje osobny projekt staging (instrukcja w `docs/wdrozenie.md`), dopisz lokalnie, nie do gita, albo w konfiguracji użytkownika:

```json
"supabase-staging": {
  "command": "npx",
  "args": ["-y", "@supabase/mcp-server-supabase@0.21.0", "--read-only", "--project-ref=REF_STAGINGU"]
}
```

Wersja przypięta do `0.21.0` (sprawdzone w rejestrze npm 2026-12-08). Nie używaj `@latest`. Pliki `.mcp.json` i `.cursor/mcp.json` tego serwera nie zawierają — dopisz go dopiero razem z refem stagingu.

Token Supabase zostaw w zmiennej środowiska konta, nie w repozytorium.

## Wymóg recenzji CODEOWNERS

Decyzja właściciela z E3 (E3.3), potwierdzona przy akceptacji planu jako D9 wariant A, włącza wymóg recenzji Code Owners przed scaleniem na `main`.

Plik `.github/CODEOWNERS` wskazuje `@Yamal7` przy:

- `supabase/migrations/`
- `supabase/tests/`
- `rdzen/`
- `docs/adapter-rdzenia.json`
- `.github/workflows/` — katalog obejmuje `rdzen.yml`, także zanim plik jest na `main`; ta sama ścieżka jest wpisana osobno
- `.github/CODEOWNERS`

Poza tym zakresem zostają `.claude/`, `docs/procedury/`, `AGENTS.md`, `CLAUDE.md` i `docs/PLAN.md`. PR workflowu „Linear → plan” zmienia tylko tabelę w `docs/PLAN.md`, więc nie czeka na recenzję Code Owners. Dowód, że auto-merge tego PR dalej działa, jest w zadaniu T15.

Sam plik nikogo nie blokuje. GitHub wymaga recenzji dopiero po ustawieniu ochrony gałęzi: Settings → Branches → reguła `main` → „Require a pull request before merging” oraz „Require review from Code Owners”. To ustawienie włącza właściciel (T15).

Wymagane kontrole statusu na regule `main`: „Aplikacja”, „Baza danych”, „Rdzeń”. „Rdzeń” raportuje status na każdym PR, bez filtra ścieżek (T13).
