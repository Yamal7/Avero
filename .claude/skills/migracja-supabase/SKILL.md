---
name: migracja-supabase
description: Tworzenie lub zmiana migracji Supabase w Avero (tabela, RPC, RLS, granty) z testem pgTAP. Używaj przy każdej zmianie w supabase/.
---

# Migracja Supabase w Avero

To jest pełna reguła migracji, RLS, grantów i testu pgTAP. `AGENTS.md`, `.cursor/rules/supabase.mdc`, `.cursor/BUGBOT.md` i agent `reviewer` tylko do niej odsyłają. Przy rozbieżności obowiązuje ten skill.

## Plik

1. Nazwa: `supabase/migrations/RRRRMMDDNNNN_opis.sql`. `NNNN` to następny wolny numer tego dnia (`ls supabase/migrations | tail -5`).
2. Poprawka migracji z własnej niescalonej gałęzi = edycja tego pliku. Poprawka migracji już na `main` = nowy plik, bez łaty w starym.
3. Zmienne PL/pgSQL z prefiksem `v_` (słowa zastrzeżone, na przykład `natural`, `user`, `order`, wywalają migrację).
4. Numeracja dokumentów: `next_org_number` / `org_doc_counters`. Nie wracaj do starych liczników.

## Tabela

Nowa tabela, wzór `supabase/migrations/202611230002_org_id_columns.sql`:

- `org_id uuid not null default public.org_default() references public.organizations(id)`
- indeks na `org_id`
- polityki `org_isolation` (restrictive) i `rpc_access`
- unikalność biznesowa zawiera `org_id`

## Funkcja i granty

- Funkcja jest `security definer`, z `set search_path = ''`.
- `alter function … owner to avero_rpc`. Wyzwalacz zostaje przy `postgres`. Inne wyjątki są w `supabase/tests/044_org_guard.sql`.
- Potem `revoke all on function … from public, anon, authenticated`.
- `grant execute … to authenticated` tylko wtedy, gdy woła ją aplikacja.
- Po `drop` + `create` granty nadaj od nowa w tej samej migracji — `drop` je kasuje.
- `anon` nie dostaje uprawnień do tabel ani funkcji.
- `authenticated` nie dostaje bezpośrednich uprawnień do nowych tabel.
- Klucz service role zostaje na serwerze (`src/lib/email`, worker). Nie trafia do klienta ani do `NEXT_PUBLIC_*`.

## Widok portalu i pola zablokowane

Migracja i RPC nie wystawiają klientowi portalu marży, cen zakupu, dostępności ani zdjęć wewnętrznych. Pola zablokowane (stan magazynu, ładunek czynnika, częstotliwość kontroli) zmienia wyłącznie dokument.

## Test

Plik `supabase/tests/NNN_nazwa.sql`. Inna firma i klient portalu nie widzą danych (wzorzec testów `044`–`049`). `plan(n)` równa się liczbie asercji.

## Pętla lokalna

`pnpm db:reset && pnpm db:lint && pnpm db:test` aż zielono. Dopiero potem push. Nie używaj CI jako debugera. Nie uruchamiaj `supabase db push` ani niczego na projekcie Supabase „Avero”.
