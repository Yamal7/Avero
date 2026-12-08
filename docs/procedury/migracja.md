# Procedura: migracja przed promocją

Jedno wydanie Avero: migracja staging → akceptacja właściciela → migracja produkcji → promocja Vercel. Prowadzi ją Manager Projektu. Skill Grok Bota tylko odsyła do tego pliku.

Źródło zachowania workflow: `.github/workflows/release.yml` (nazwa „Migracja przed promocją”). Ten plik opisuje to, co workflow robi, oraz kto może który krok wykonać. Komentarz na górze YAML mówi, że właściciel odpala workflow ręcznie, gdy sekrety i środowiska już są. Sam YAML nie sprawdza, kto kliknął „Run workflow”. Kliknięcie należy do Managera Projektu. Właściciel zakłada sekrety i środowiska oraz zatwierdza środowisko `production`.

Przygotowanie jednorazowe (projekt staging, sekrety, required reviewers, przełącznik domeny Vercel) jest w [`docs/wdrozenie.md`](../wdrozenie.md). Tej procedury nie używaj, żeby utworzyć projekt Supabase albo wkleić sekret.

Agent kodujący nie wgrywa migracji na projekt Supabase „Avero” i nie uruchamia tego workflow.

## Warunki wejścia

Wszystkie punkty muszą być prawdziwe. Inaczej nie uruchamiaj workflow.

- [ ] Na `main` jest commit, który ma wejść na produkcję, i jego CI jest zielone: workflow „CI”, zadania „Aplikacja” i „Baza danych”. SHA zapisz w notatce wydania.
- [ ] Ten SHA nie jest samym commitem dokumentacji. `scripts/vercel-ignore.sh` pomija wdrożenie, gdy zmiana mieści się w `docs/`, `design/`, `output/`, `tmp/`, `.github/`, `.cursor/`, `.claude/`, `AGENTS.md`, `CLAUDE.md`, `README.md`. Bez wdrożenia nie ma czego promować.
- [ ] W Vercel (zespół `avero18`, projekt `prj_FyiAWOMuJcU6yOoEwKBvAZV5JbN8`) jest wdrożenie zbudowane z tego SHA. Skopiuj jego ID albo URL. To wartość pola `deployment`.
- [ ] Wydanie idzie z gałęzi `main` w oknie „Run workflow”. Innej gałęzi nie wybieraj: `actions/checkout` bez `ref` bierze gałąź uruchomienia, a `supabase db push` wgra migracje z tego checkoutu.
- [ ] Istnieją sekrety Actions (wartości zostają u właściciela, tu tylko nazwy): `SUPABASE_STAGING_DB_URL`, `SUPABASE_PRODUCTION_DB_URL`, `VERCEL_TOKEN`, `VERCEL_SCOPE`. `VERCEL_SCOPE` ma być zespołem `avero18`.
- [ ] Środowisko GitHub `staging` istnieje. Środowisko `production` istnieje i ma required reviewer = właściciel (konto Yamal7), ustawione **zanim** ktokolwiek pierwszy raz uruchomi ten workflow. Pierwsze uruchomienie bez recenzenta tworzy środowisko bez recenzenta i migracja produkcji idzie od razu (`docs/wdrozenie.md`, punkt 3).
- [ ] Wiesz, które pliki `supabase/migrations/*.sql` są nowe względem ostatniej produkcji. Wersja to cyfry przed pierwszym podkreślnikiem w nazwie pliku.

Gdy konto Managera Projektu nie może uruchomić workflow, zatrzymaj się i napisz to właścicielowi. Nie proś agenta kodującego o `db push` i nie wklejaj sekretu do polecenia lokalnego.

## Przebieg

Workflow startuje wyłącznie przez `workflow_dispatch`. Nie startuje na PR ani na push. Uprawnienia przebiegu: `contents: read`. Workflow nie commituje i nie otwiera PR.

Pola:

| Pole | Wartość |
|---|---|
| `deployment` | ID albo URL wdrożenia Vercel z warunków wejścia. Wymagane. |
| `confirm` | Dokładnie `staging`. Wymagane. Inny tekst pomija zadanie „Migracja staging”. Zadanie produkcji ma `needs: staging` i bez własnego `if: always()`, więc też się nie wykona. Nic nie zostaje wgrane i nic nie jest promowane. |

Kolejność jest w pliku i nie da się jej odwrócić z poziomu formularza.

### 1. Staging

Zadanie „Migracja staging”. Warunek: `github.event.inputs.confirm == 'staging'`. Środowisko GitHub: `staging`. Limit: 20 minut.

Kroki: checkout, pnpm 10, Node 22, `pnpm install --frozen-lockfile`, potem:

```bash
pnpm exec supabase db push --db-url "$SUPABASE_STAGING_DB_URL" --yes
```

Pusty `SUPABASE_STAGING_DB_URL` kończy zadanie błędem „Brak sekretu SUPABASE_STAGING_DB_URL” i nie łączy się z bazą. Produkcja wtedy nie startuje.

`db push` wgrywa tylko wersje, których nie ma w `supabase_migrations.schema_migrations`. Już wgranych nie powtarza.

### 2. Akceptacja właściciela

Zadanie „Migracja produkcji i promocja” jest przypisane do środowiska GitHub `production` i czeka na required reviewers tego środowiska. Zatwierdza właściciel. Manager Projektu nie zatwierdza produkcji sam sobie i nie obchodzi oczekiwania.

Odrzucenie recenzji albo jej brak anuluje to zadanie. Staging ma już migracje z kroku 1. Nie promuj wdrożenia. Nie cofaj stagingu ręcznie. Kolejna próba to nowy przebieg tego samego workflow z gałęzi `main`: staging wykona `db push` ponownie i pominie wersje już zapisane.

Jeśli zadanie produkcji weszło bez recenzji, zatrzymaj kolejne wydania i zgłoś to właścicielowi jako błąd konfiguracji środowiska. Nie usuwaj środowiska samodzielnie.

### 3. Produkcja

To samo zadanie, po zatwierdzeniu środowiska. Limit: 20 minut. Checkout, pnpm i Node jak na stagingu, potem:

```bash
pnpm exec supabase db push --db-url "$SUPABASE_PRODUCTION_DB_URL" --yes
```

Pusty `SUPABASE_PRODUCTION_DB_URL` kończy zadanie komunikatem „Brak sekretu SUPABASE_PRODUCTION_DB_URL. Nie promuję wdrożenia.” Promocja w tym przebiegu nie startuje, bo leży w następnym kroku tego samego zadania.

### 4. Promocja Vercel

Krok „Promocja wdrożenia Vercel” w tym samym zadaniu, po udanym `db push` produkcji. Przy pustym `VERCEL_TOKEN` albo `VERCEL_SCOPE` krok kończy się błędem: „Brak VERCEL_TOKEN albo VERCEL_SCOPE. Migracja produkcji już przeszła — promuj ręcznie z panelu”. Baza jest wtedy już zmigracja, a domena jeszcze nie.

Gdy sekrety są, workflow woła:

```bash
npx --yes vercel@68.7.0 promote "$DEPLOYMENT" --token "$VERCEL_TOKEN" --scope "$VERCEL_SCOPE" --yes
```

`$DEPLOYMENT` to pole `deployment` z formularza. Nie podmieniaj go w trakcie zadania na inne wdrożenie.

## Weryfikacja po

- [ ] Przebieg zielony. Oba zadania: „Migracja staging” oraz „Migracja produkcji i promocja”. Link do przebiegu zostaje w raporcie stanu.
- [ ] W przebiegu widać zatwierdzenie środowiska `production` przez właściciela.
- [ ] Wejście `deployment` jest tym wdrożeniem, które obsługuje domenę produkcyjną. Jego SHA równa się SHA checkoutu przebiegu.
- [ ] Odczyt tylko do odczytu, osobno staging i projekt „Avero”, bez wklejania URI:

  ```sql
  select version, name
  from supabase_migrations.schema_migrations
  order by version;
  ```

  Zbiór wersji obejmuje pliki `supabase/migrations` z SHA przebiegu. Wpis bez pliku na tym SHA też zapisz. Brak połączenia = „brak odczytu”, nie „zgodne”.

Wynik weryfikacji dopisz do najbliższego raportu stanu ([`raport-stanu.md`](raport-stanu.md)).

## Gdy coś padnie

Workflow nie ma kroku cofania. `db push` idzie tylko do przodu.

| Co widać w przebiegu | Co już się stało | Co zrobić |
|---|---|---|
| `confirm` inne niż `staging` | Nic. Oba zadania pominięte. | Nowy przebieg z dokładnie `staging`. Nie „poprawiaj” historii bazy. |
| Błąd sekretu stagingu albo `db push` stagingu | Produkcja nie startowała. Na stagingu mogą być wersje zapisane przed plikiem, na którym polecenie padło. | Zatrzymaj się. Z logu weź wersję pliku. Potem odczytaj `schema_migrations` na stagingu. Nie powtarzaj w ciemno, dopóki nie wiesz, czy plik został zapisany. Nie wgrywaj tej samej poprawki ręcznym SQL. |
| Odrzucenie środowiska `production` | Staging zaktualizowany. Produkcja i promocja nie. | Zostaw staging. Nie promuj. Nowy przebieg dopiero, gdy właściciel ma zatwierdzić produkcję. |
| Błąd sekretu produkcji | Promocji nie było. | Właściciel uzupełnia sekret. Nowy przebieg. |
| `db push` produkcji padł | Promocji nie było. Wcześniejsze pliki tego przebiegu mogą być już w `schema_migrations` projektu „Avero”. Domena zostaje na poprzednim wdrożeniu, o ile automatyczne przypinanie domeny jest wyłączone (`docs/wdrozenie.md`, punkt 5). | Nie promuj. Odczytaj wersje w bazie i porównaj z repo. Dalszy ruch tylko za zgodą właściciela. |
| Promocja padła, a `db push` produkcji był zielony | Baza produkcji jest nowsza niż domena. | Promuj **to samo** wdrożenie (to samo id, ten sam SHA) z panelu Vercel. Innego SHA nie promuj: starsze nie pasuje do nowej bazy, nowsze może chcieć migracji, których ten przebieg nie wgrał. |

Przerwany `db push` zostawia w `supabase_migrations.schema_migrations` wersje, które zdążył zapisać. Plik, na którym polecenie padło, zwykle wpisu nie ma. Potwierdź to zapytaniem, nie założeniem.

Cofnięcie zmiany schematu, która już weszła, nie jest ponownym przebiegiem tego workflow. Robi je nowa migracja do przodu, PR agenta kodującego, a gdy zmienia albo usuwa dane — tytuł `[do akceptacji]` i scalenie przez właściciela (`AGENTS.md`). Pliku skryptu `supabase/rollback/m0-1-organizations-down.sql` nie używaj jako ogólnego cofnięcia. To jednorazowy skrypt M0.1, poza katalogiem migracji, i uruchamia go wyłącznie właściciel na warunkach z nagłówka tego pliku.

## Czego nigdy nie robić

- Ręczne SQL albo zmiany schematu w panelu Supabase, na stagingu albo na projekcie „Avero”, bez zgody właściciela.
- `supabase db push`, `supabase link` albo inne pisanie do projektu „Avero” z maszyny agenta kodującego, z czatu albo z lokalnego `.env`.
- Edycja pliku w `supabase/migrations/`, który jest już na `main` albo ma wiersz w `schema_migrations`. Poprawka to nowy plik. Wyjątek z `AGENTS.md` (poprawka w miejscu na niescalonej gałęzi) nie dotyczy wydania z `main`.
- Usuwanie albo przerabianie wierszy `supabase_migrations.schema_migrations`, żeby „zgodzić” historię z edytowanym plikiem.
- Ominięcie ochrony `main`: `git push --force` na `main`, `gh pr merge --admin`, wyłączenie wymaganych sprawdzeń, scalenie przy czerwonym CI.
- Wklejenie sekretu, URI z hasłem albo tokenu Vercel do raportu, PR, issue, Linear albo czatu.
- Promocja wdrożenia, zanim `db push` produkcji w tym wydaniu się powiedzie.
- Uruchomienie workflow z gałęzi innej niż `main` albo z `confirm` ustawionym „na próbę” na inną wartość.
