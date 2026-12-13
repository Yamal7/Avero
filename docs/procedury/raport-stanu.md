# Procedura: raport stanu

Raport stanu Avero. Wykonuje go Manager Projektu (skill Grok Bota tylko odsyła do tego pliku). Odbiorca: właściciel. Kopia zostaje przy Managerze Projektu do triażu.

Dwa warianty:

- **Po scaleniu** — krótki, zaraz po każdym scaleniu do `main`.
- **Dzienny** — pełny, raz w każdym dniu roboczym (poniedziałek–piątek, czas polski), po pracy tego dnia nad repozytorium. Dzień bez scalenia też dostaje raport.

Repozytorium: `Yamal7/Avero`. Zespół Linear: Kranz_ (identyfikatory KRA).

## Zasada

Każde twierdzenie ma źródło: link do PR, przebiegu, commita (SHA), wdrożenia, zadania Linear albo ścieżkę pliku z cytowanym fragmentem. Czego nie odczytasz, zapisz jako „brak odczytu” i podaj, które polecenie albo panel odmówiły dostępu. Braku nie uzupełniaj domysłem i nie zgłaszaj „wszystko w porządku”, gdy odczyt się nie udał.

Podczas raportu tylko odczyt. Nie scalaj, nie zmieniaj etykiet, nie komentuj w sposób, który zmienia stan, nie zapisuj w Linear, nie rób `supabase db push`, nie promuj wdrożenia i nie wklejaj sekretów ani URI baz.

## Co sprawdzić

Odhaczaj punkty w notatkach roboczych. Do raportu wchodzi wynik, nie pusta lista.

1. **Ostatnie scalenia na `main`.** `gh pr list --repo Yamal7/Avero --base main --state merged --limit 15 --json number,title,mergedAt,mergedBy,mergeCommit,url,headRefName`. Dla wariantu po scaleniu wystarczy to jedno scalenie i jego SHA. Dla wariantu dziennego: scalenia od poprzedniego raportu dziennego.
2. **CI na `main`.** Dla SHA z punktu 1: `gh run list --repo Yamal7/Avero --commit <SHA> --json databaseId,name,workflowName,conclusion,status,url,headSha`. Interesują przebiegi workflow „CI” (zadania „Aplikacja” i „Baza danych” w `.github/workflows/ci.yml`) oraz „Skan sekretów” (zadanie „Gitleaks”). Wniosek `success` albo `failure` bierz z przebiegu. Przy `failure` dopisz, które zadanie padło: `gh run view <databaseId> --repo Yamal7/Avero --json jobs`. Trwający przebieg to stan „w toku” plus link. Nie nazywaj go zielonym.
3. **Otwarte PR i bramki.** `gh pr list --repo Yamal7/Avero --base main --state open --json number,title,url,headRefName,author,createdAt,labels`. Przy każdym: `gh pr checks <nr> --repo Yamal7/Avero`. Bramki z repozytorium:
   - „CI” → „Aplikacja” i „Baza danych” (`.github/workflows/ci.yml`), na każdym PR do `main`;
   - „Opis PR” (`.github/workflows/pr-body.yml`, `rdzen/skrypty/pr-body-check.mjs`) — sekcja „## Kryteria odbioru” oraz linia zaczynająca się od `Zatwierdził:`. Przy „niespełnione” albo „częściowo” tytuł ma zaczynać się od `[do akceptacji]`. Szablon (`.github/pull_request_template.md`) zostawia `Zatwierdził: …`, dopóki nie ma ludzkiej zgody; przy tytule `[do akceptacji]` w tym polu ma być osoba, która zgadza się na scalenie. Gałęzie `bot/` i `dependabot/` oraz aktor `dependabot[bot]` są z tej bramki wyjęte;
   - „Etykiety agenta” (`.github/workflows/agent-labels.yml`) — etykiety z prefiksu gałęzi i z sekcji „## Agent”; gałęzie `bot/` i `dependabot/` nie dostają etykiet;
   - „Skan sekretów”, gdy przebieg jest na PR;
   - „Zrzuty UI” (`.github/workflows/ui-screenshots.yml`) tylko wtedy, gdy PR rusza ścieżki z tego pliku. Brak tego przebiegu na PR ograniczonym do `docs/` nie jest uchybieniem.
4. **Wdrożenia Vercel projektu Avero.** Panel: zespół `avero18`, projekt `prj_FyiAWOMuJcU6yOoEwKBvAZV5JbN8` (`docs/wdrozenie.md`). Dla najnowszego wdrożenia z `main` i dla wdrożenia, które obsługuje domenę produkcyjną, zapisz: id, SHA, środowisko, czy to produkcja po Promote, stan, czas. Nie wklejaj tokenu. Commit tylko w ścieżkach z `scripts/vercel-ignore.sh` (`docs/`, `design/`, `output/`, `tmp/`, `.github/`, `.cursor/`, `.claude/`, `AGENTS.md`, `CLAUDE.md`, `README.md`) ma pominąć wdrożenie (kod wyjścia 0). Jeśli takie SHA mimo to ma wdrożenie, zapisz to jako fakt z id wdrożenia. Brak dostępu do panelu = „brak odczytu Vercel”.
5. **Migracje a `supabase/migrations`.** Na SHA, o którym piszesz (dla raportu dziennego: czubek `main`), lista plików `supabase/migrations/*.sql`. Wersja to cyfry przed pierwszym podkreślnikiem (`202611230002_org_id_columns.sql` → `202611230002`). Zdalny odczyt, osobno staging i projekt „Avero” (produkcja), tylko jeśli masz dostęp do SQL bez wypisywania URI:

   ```sql
   select version, name
   from supabase_migrations.schema_migrations
   order by version;
   ```

   Porównaj zbiory wersji. Wersja w repo bez wpisu w bazie = nie wgrana. Wpis w bazie bez pliku na tym SHA = rozjazd. Brak połączenia = „brak odczytu” z nazwą środowiska. Nie uruchamiaj `supabase db push` ani `supabase link` na projekt „Avero”. Ostatnie przebiegi workflow „Migracja przed promocją”: `gh run list --repo Yamal7/Avero --workflow "Migracja przed promocją" --limit 5 --json databaseId,conclusion,status,url,headSha,createdAt,displayTitle`.
6. **Linear i kamień milowy.** Zadania zespołu Kranz_ (KRA), stany inne niż Done i Canceled: liczba według statusu oraz lista In Progress i In Review (identyfikator, tytuł, link). Bieżący kamień milowy z wygenerowanej tabeli `docs/PLAN.md` (między `<!-- linear:moduly:start -->` a `<!-- linear:moduly:end -->`): pierwsza faza z pogrubionego wiersza, która ma moduł bez `[x]`. Podaj numer modułu, KRA i kolumnę „Zależy od”. Ten sam kamień sprawdź w Linear. Tabela powstaje workflowem „Linear → plan” (cron `43 4 * * *`, około 5:43 albo 6:43 czasu polskiego) i może być w tyle. Różnicę statusu podaj z obu źródeł. Linear jest źródłem prawdy o stanie modułu; tabeli nie poprawiaj ręcznie.
7. **Blokery po stronie właściciela.** Zgłoś tylko te, które widać w odczycie:
   - otwarty PR z tytułem od `[do akceptacji]`;
   - otwarty PR dotykający `supabase/migrations/` albo `supabase/tests/` (`.github/CODEOWNERS` wskazuje `@Yamal7`). Sam plik nie wymusza recenzji — `docs/agenci-mcp.md`. Nie pisz, że GitHub blokuje scalenie, dopóki nie odczytasz reguły gałęzi. Odmowa odczytu (częsty wynik 403) to „brak odczytu ochrony gałęzi”, a PR i tak jest krokiem właściciela według `AGENTS.md`;
   - przebieg „Migracja przed promocją” czekający na środowisko `production`;
   - nieudany przebieg tej nazwy bez późniejszego zielonego na tym samym SHA — z logu tylko nazwa brakującego sekretu, nigdy wartość;
   - zadanie Linear albo akapit w `docs/status/`, który wprost czeka na właściciela;
   - niescalony PR z `docs/AGENCI.md` w dniu zmiany roli (zasada tego samego dnia w `docs/AGENCI.md`).

## Wariant po scaleniu

Krótki. Nie powtarzaj całego kamienia milowego ani pełnej listy otwartych zadań, chyba że to scalenie samo tworzy bloker właściciela albo zmienia pliki w `supabase/migrations/`.

Gdy CI tego SHA jeszcze trwa, wyślij raport ze stanem „w toku” i linkiem. Nie czekaj z tym wariantem na raport dzienny i nie oznaczaj CI jako zielonego przed końcem przebiegu.

```markdown
# Raport stanu Avero — po scaleniu

Czas (Europe/Warsaw):
SHA na main:
PR: numer, tytuł, kto scalił, link

## CI tego SHA
- CI / Aplikacja:
- CI / Baza danych:
- Skan sekretów:

## Migracje w tym scaleniu
Tak/nie (lista nowych plików albo „brak”). Stan zdalny: zgodny / rozjazd / brak odczytu — osobno staging i projekt „Avero”.

## Kroki właściciela z tego PR
Brak albo lista z linkiem.

## Źródła
- …

## Brak odczytu
- … albo „nie dotyczy”.
```

## Wariant dzienny

Pełna lista kontrolna z sekcji „Co sprawdzić”.

```markdown
# Raport stanu Avero — dzienny

Czas (Europe/Warsaw):
Zakres: od … do … (poprzedni raport dzienny → teraz)
Czubek `main`: SHA i link

## Scalenia
| PR | Tytuł | Scalił | SHA | Kiedy |
|---|---|---|---|---|

Dzień bez scalenia: jeden wiersz „brak” i komenda, która to pokazała.

## CI na main
Ostatni przebieg „CI” i „Skan sekretów” dla czubka `main`: wniosek, link.

## Otwarte PR
| PR | Tytuł | Autor | Aplikacja | Baza danych | Opis PR | Etykiety | Inne przebiegi |
|---|---|---|---|---|---|---|---|

## Vercel
Wdrożenie z ruchu produkcji i najnowsze z `main`: id, SHA, stan, czy Promote. Albo „brak odczytu Vercel”.

## Migracje
Liczba plików na `main`, ostatni numer wersji, różnice stagingu i projektu „Avero”, ostatni przebieg „Migracja przed promocją” (wniosek, link).

## Linear i kamień milowy
Liczby według statusu. In Progress i In Review: identyfikator, tytuł, link.
Kamień z `docs/PLAN.md`: faza, następny moduł bez `[x]`, KRA, zależności.
Ten sam punkt w Linear: zgodny albo różnica (oba źródła).

## Blokery właściciela
Lista z linkiem albo „brak w odczytanych źródłach”.

## Źródła
Po jednym linku albo ścieżce na każde twierdzenie powyżej, jeśli nie stoi już przy wierszu.

## Brak odczytu
Lista albo „nie dotyczy”.
```
