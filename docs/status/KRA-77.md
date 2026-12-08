Indeks: [docs/STATUS.md](../STATUS.md).

## KRA-77 Domyślne uprawnienia

**Co zmieniono** (decyzja właściciela, cd. KRA-71/74/76; tylko zawężenie, istniejące obiekty, granty i dane bez zmian) — migracja `202611280009_default_privileges_authenticated.sql`: `alter default privileges for role postgres in schema public revoke all on tables from authenticated` oraz `… revoke execute on functions from authenticated`.

`pg_default_acl` (rola `postgres`, schemat `public`):

| Typ | Przed | Po |
|---|---|---|
| `r` tabele/widoki | `postgres=arwdDxtm, authenticated=arwd, service_role=arwdDxtm, avero_rpc=arwd` | `postgres=arwdDxtm, service_role=arwdDxtm, avero_rpc=arwd` |
| `f` funkcje | `postgres=X, authenticated=X, service_role=X, avero_rpc=X` | `postgres=X, service_role=X, avero_rpc=X` |
| `S` sekwencje | `postgres=rwU, service_role=rwU, avero_rpc=rwU` (od KRA-76) | bez zmian |

**Co to daje:** nowa tabela, widok lub sekwencja utworzone migracją bez jawnego GRANT są dla `authenticated` zamknięte (`42501`) — dostęp przez RPC; bezpośredni grant tylko jawnie, z uzasadnieniem i wpisem do listy dozwolonych w teście 048. Nowa funkcja nie dostaje osobnego wpisu EXECUTE dla `authenticated`.

**Czego nie daje:** EXECUTE dla `PUBLIC` na nowej funkcji to wbudowana, globalna wartość Postgresa (nie wpis schematu) — `authenticated` nadal wykona nową funkcję przez `PUBLIC`, dopóki migracja nie zrobi `revoke all … from public, anon, authenticated` (zasada w `CLAUDE.md` bez zmian). Globalnego odebrania świadomie nie robimy (KRA-71: objęłoby `pg_temp` i inne schematy). Funkcje w `pg_temp` nie podlegają domyślnym uprawnieniom schematu `public` — potwierdzone testem 049 (`authenticated` je wykonuje). Domyślne uprawnienia `supabase_admin` w `public` (obiekty platformy) są poza zasięgiem `postgres`.

**Zapytanie kontrolne po wgraniu na „Avero”** (SQL Editor; wynik = 0):
```sql
select count(*) from pg_default_acl d, aclexplode(d.defaclacl) a
where d.defaclrole = 'postgres'::regrole and d.defaclnamespace in (0, 'public'::regnamespace)
  and a.grantee in ('authenticated'::regrole, 'anon'::regrole);
```
`defaclnamespace = 0` to globalne domyślne uprawnienia — rewizja na poziomie schematu ich nie usuwa, więc zapytanie sprawdza oba poziomy. Sprawdzenie skutku (wynik `f`): `begin; create table public.kra77_check(id int); select has_table_privilege('authenticated','public.kra77_check','select'); rollback;`.
Podgląd: `select defaclobjtype, defaclacl from pg_default_acl where defaclrole='postgres'::regrole and defaclnamespace='public'::regnamespace;` — oczekiwane jak w kolumnie „Po”.

**Testy:** nowy `049_default_privileges.sql` (brak `authenticated`/`anon` w `pg_default_acl` dla `postgres`/`public`; `service_role` i `avero_rpc` zachowują domyślne uprawnienia do tabel, sekwencji i funkcji; nowa tabela, widok, sekwencja i identity bez uprawnień `authenticated`, odczyt → 42501; nowa funkcja bez wpisu `authenticated`, wykonywalna tylko przez `PUBLIC`, po `revoke … from public` zamknięta, jawny `grant execute` działa; funkcja `pg_temp` wykonywalna dla `authenticated`). Dostosowane do stanu docelowego: `046` (sonda funkcji po revoke zamknięta dla `authenticated` zamiast asercji informacyjnej), `047` („authenticated keeps default table grants” → „gets no default table grants”), `048` (sonda nie odbiera już grantów ręcznie; zapytanie kontrolne = 0 po utworzeniu nowej tabeli i sekwencji). Testy `002` i `009` tworzą w `public` funkcje wyzwalaczy — EXECUTE nie jest sprawdzane przy odpaleniu wyzwalacza, bez zmian.
