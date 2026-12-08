# .cursor/BUGBOT.md — zasady przeglądu Avero

Skrót do samodzielnej recenzji (Bugbot nie ładuje skilli). Pełna reguła migracji, RLS i grantów: `.claude/skills/migracja-supabase/SKILL.md`. Przy rozbieżności obowiązuje skill.

Recenzent AI oznacza jako błąd:

- Nowa tabela bez `org_id`, RLS (`org_isolation` restrictive + `rpc_access`), dostępu przez RPC albo testu pgTAP izolacji.
- Nowa funkcja bez `revoke all … from public, anon, authenticated`. Funkcja `security definer` bez `owner to avero_rpc`, poza wyjątkami z `supabase/tests/044_org_guard.sql`.
- Zmiana RLS, grantów, właściciela funkcji albo tego, co widzi portal klienta, w PR bez `[do akceptacji]` w tytule.
- Edycja migracji, która jest już na `main` (migrację z własnej niescalonej gałęzi wolno poprawić w miejscu).
- Portal klienta zwraca marżę, ceny zakupu, dostępność lub zdjęcia wewnętrzne.
- Kryterium „Gotowe, gdy” opisane jako odstępstwo przy włączonym auto-merge.
- Klucz service role albo plik `.env` w kodzie klienckim lub w `NEXT_PUBLIC_*`.

Uwaga (nie blokuje, ale wypisz):

- UI: surowe hexy, wartości dowolne Tailwinda, brak stanu ładowanie / pusty / błąd, brak motywu ciemnego.
- PR z kodem aplikacji wyraźnie powyżej około 400 linii (bez migracji i testów) albo kilka zadań KRA w jednym diffie.
