# Wdrożenie: migracja przed ruchem produkcyjnym

Workflow `.github/workflows/release.yml` **nie** startuje na PR ani na push. Kolejne wydanie odpala Manager Projektu według [`docs/procedury/migracja.md`](procedury/migracja.md): Actions → „Migracja przed promocją” → Run workflow, gałąź `main`, pole `confirm` = `staging`, pole `deployment` = ID albo URL wdrożenia z Vercel. Właściciel wcześniej zakłada sekrety i środowiska (poniżej) i zatwierdza środowisko `production`, gdy GitHub zatrzyma zadanie. Komentarz w pliku workflow mówi, że właściciel odpala ręcznie, gdy sekrety już są. Sam plik nie sprawdza aktora. Bramką produkcji jest środowisko `production`.

Kolejność w pliku: migracja na staging → środowisko GitHub `production` (tu ma być recenzent) → migracja na produkcyjną bazę → `vercel promote`.

## 1. Osobny projekt Supabase na staging

Nie używamy branchy Supabase. W `CLAUDE.md` były świadomie pominięte, a podgląd PR nie ma dostępu do projektu „Avero”.

1. [supabase.com/dashboard](https://supabase.com/dashboard) → New project. Nazwa np. `avero-staging`, region EU (ten sam co produkcja). To **nie** jest projekt „Avero”.
2. Settings → Database → Connection string → URI. Hasło z kreatora. Ten URI (z hasłem, kodowany procentowo jeśli ma znaki specjalne) trafia do sekretu, nie do gita.
3. Settings → API → Project URL oraz `anon` `public` key. Te dwa nie są sekretem serwisowym, ale i tak ustawiamy je tylko w Vercel, nie w repo.

## 2. Sekrety GitHub (Settings → Secrets and variables → Actions)

| Sekret | Skąd |
|---|---|
| `SUPABASE_STAGING_DB_URL` | URI bazy staging z kroku 1.2 |
| `SUPABASE_PRODUCTION_DB_URL` | URI bazy projektu „Avero” (Settings → Database → URI). Tylko właściciel. |
| `VERCEL_TOKEN` | Vercel → Account → Tokens. Zakres: zespół `avero18`. |
| `VERCEL_SCOPE` | `avero18` |

Nie wklejaj tych wartości do issue, PR ani czatu.

## 3. Środowiska GitHub, zanim ktokolwiek kliknie Run

Settings → Environments.

1. New environment → `production` → Required reviewers → właściciel. Bez tego pierwsze uruchomienie utworzy środowisko **bez** recenzenta i migracja produkcji pójdzie od razu.
2. New environment → `staging`. Recenzent nie jest konieczny.

Dopiero potem Actions → Migracja przed promocją.

## 4. Vercel: podgląd PR na bazie staging

Projekt z przeglądu: zespół `avero18`, projekt `prj_FyiAWOMuJcU6yOoEwKBvAZV5JbN8`.

Settings → Environment Variables. Dla środowiska **Preview** (nie Production) ustaw:

- `NEXT_PUBLIC_SUPABASE_URL` = Project URL stagingu
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon key stagingu
- `APP_URL` = zostaw puste albo domenę podglądu; aplikacja i tak buduje linki z tej zmiennej, więc na podglądzie nie wstawiaj produkcyjnego adresu
- `SUPABASE_SERVICE_ROLE_KEY` — tylko jeśli podgląd ma wołać worker poczty. Osobny klucz ze stagingu, nigdy z „Avero”.

Produkcja zostaje przy projekcie „Avero”. Po zmianie zmiennych Preview trzeba przebudować podgląd (redeploy), bo `NEXT_PUBLIC_*` wchodzi w build.

`ignoreCommand` w `vercel.json` jest w repozytorium. Vercel go czyta sam: kod wyjścia 0 pomija wdrożenie, 1 je robi. Commit tylko w `docs/`, `design/`, `output/`, `tmp/`, `.github/`, `.cursor/`, `.claude/`, `AGENTS.md`, `CLAUDE.md` albo `README.md` nie wdraża aplikacji. Nie trzeba tego klikać w panelu.

## 5. Żeby kod produkcyjny nie wyprzedzał migracji

Dziś push na `main` od razu przypina domenę produkcyjną. Żeby promocja z tego workflow miała sens:

Vercel → projekt → Settings → Environments → Production → wyłącz automatyczne przypinanie domeny produkcyjnej do każdego wdrożenia z `main` (w panelu: auto-assign custom production domains). Nowe wdrożenie `main` ma się zbudować, ale domena zostaje na poprzednim, aż ktoś zrobi Promote.

Potem każdy release:

1. Poczekaj na zielone CI pusha na `main`.
2. Skopiuj ID wdrożenia z Vercel → Deployments (to jeszcze nieobsługujące ruchu, jeśli krok wyżej jest zrobiony).
3. Manager Projektu odpala workflow z tym ID i `confirm=staging`, z gałęzi `main` ([`docs/procedury/migracja.md`](procedury/migracja.md)).
4. Właściciel zatwierdza środowisko `production`, gdy GitHub o to zapyta.

Gdy przełącznika nie ma pod tą nazwą: efekt, którego szukasz, to „wdrożenie z `main` nie przesuwa domeny, dopóki nie ma Promote”. Przycisk Promote jest na stronie wdrożenia. Ta sama komenda jest w workflow: `vercel promote <id> --scope avero18`.

## 6. Czego ten workflow nie robi

Nie tworzy projektu Supabase, nie wstawia sekretów i nie zmienia ustawień Vercel. Puste sekrety kończą zadanie komunikatem, bez próby połączenia z „Avero” po nazwie.
