---
name: migracja-supabase
description: Tworzenie lub zmiana migracji Supabase w Avero (tabela, RPC, RLS, granty) z testem pgTAP. Używaj przy każdej zmianie w supabase/.
---

# Migracja Supabase w Avero

1. Nazwa: `supabase/migrations/RRRRMMDDNNNN_opis.sql`. `NNNN` to następny wolny numer tego dnia (`ls supabase/migrations | tail -5`).
2. Nowa tabela: jak w `supabase/migrations/202611230002_org_id_columns.sql` — `org_id uuid not null default public.org_default() references public.organizations(id)`, indeks, polityki `org_isolation` (restrictive) i `rpc_access`. Unikalność biznesowa zawiera `org_id`.
3. Funkcja: `security definer`, `set search_path = ''`, `alter function … owner to avero_rpc` (wyzwalacz zostaje przy `postgres`; inne wyjątki są w `supabase/tests/044_org_guard.sql`). Potem `revoke all on function … from public, anon, authenticated`. `grant execute … to authenticated` tylko wtedy, gdy woła ją aplikacja. Po `drop` + `create` granty nadaj od nowa w tej samej migracji.
4. Zmienne PL/pgSQL z prefiksem `v_` (słowa zastrzeżone, na przykład `natural`, `user`, `order`, wywalają migrację).
5. Numeracja dokumentów: `next_org_number` / `org_doc_counters`. Nie wracaj do starych liczników.
6. Test: `supabase/tests/NNN_nazwa.sql`. Inna firma i klient portalu nie widzą danych. `plan(n)` równa się liczbie asercji.
7. Pętla lokalna: `pnpm db:reset && pnpm db:lint && pnpm db:test` aż zielono. Dopiero potem push. Nie używaj CI jako debugera.
8. Poprawka migracji z własnej niescalonej gałęzi = edycja tego pliku. Poprawka migracji już na `main` = nowy plik, nie łatka w starym.
