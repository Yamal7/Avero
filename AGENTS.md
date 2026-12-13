# Avero — instrukcje dla agentów

Produkt: FSM/CRM/ERP dla HVACR (serwis i montaż chłodnictwa, klimatyzacji, pomp ciepła; F-gaz / CRO).
Język interfejsu, commitów i PR: **polski**.

Skład (imiona, role, platformy) i procedura „Zmiana składu agentów”: [`docs/AGENCI.md`](docs/AGENCI.md). Ten plik zmienia się rzadziej: obieg, bramki i reguły kodu. Przy rozbieżności składu obowiązuje `docs/AGENCI.md`. Przy rozbieżności reguł pracy obowiązuje ten plik.

Procedury operacyjne: [`docs/procedury/raport-stanu.md`](docs/procedury/raport-stanu.md), [`docs/procedury/migracja.md`](docs/procedury/migracja.md), [`docs/procedury/audyt-przeplywu.md`](docs/procedury/audyt-przeplywu.md), [`docs/procedury/proces-realizacji.md`](docs/procedury/proces-realizacji.md), [`docs/procedury/proces-planowania.md`](docs/procedury/proces-planowania.md). Skill Grok Bota tylko do nich odsyła. Przy rozbieżności skilla z plikiem procedury obowiązuje plik. Parametry, które rdzeń workflow czyta z projektu (właściciel, prefiksy gałęzi, limity, tabela rola × trudność → model), są w [`docs/adapter-rdzenia.json`](docs/adapter-rdzenia.json).

Źródła prawdy, w tej kolejności: zadanie **Linear** (zespół Kranz_, numer KRA) → `docs/PLAN.md` (tabela generowana, nie edytuj jej ręcznie) → `docs/design/*` (tylko odczyt). Decyzje z `docs/design/DECISIONS.md` wygrywają z domysłami.

## Obieg pracy

Kolejka to zadanie Linear. GitHub Issues nie służą do zgłoszeń. Pliki w repozytorium zmieniają tylko agenci kodujący z `docs/AGENCI.md`.

1. Pomysł, raport albo propozycja poprawki trafia do Managera Projektu.
2. Manager triażuje: odrzuca, pyta Doradcę albo zakłada zadanie z kryteriami „Gotowe, gdy” (szablon `docs/szablony/zadanie-linear.md`).
3. Zadanie bierze jeden agent kodujący, w świeżej sesji. Nie łącz kolejnych modułów w tej samej sesji. Równolegle najwyżej 2–3 agentów, i tylko na modułach bez wspólnych zależności w `docs/PLAN.md` (osobne worktree albo osobne VM).
4. Gałąź `kra-<nr>-<slug>` z aktualnego `main`. Nie pushuj na `main`. Nie rób `git push --force`.
5. Przed pushem: `pnpm verify`. PR: tytuł `KRA-<nr> M<x.y> …`, w opisie `Closes KRA-<nr>` i dowód z sekcji „Dowód w PR”. Cel: poniżej około 400 linii kodu aplikacji (bez migracji, testów i lockfile). Większy zakres podziel na zadania.
6. Agent kodujący nie uruchamia `gh pr merge` i nie włącza auto-merge. PR zostaje otwarty.
7. Bramki: CI „Aplikacja” i „Baza danych” (`.github/workflows/ci.yml`), opis PR (`.github/workflows/pr-body.yml`), etykiety z sekcji „## Agent” i prefiksu gałęzi (`.github/workflows/agent-labels.yml`).
8. Orkiestrator / Manager Projektu scala PR na `main`, gdy wszystkie wymagane bramki CI są zielone, kryteria są w stanie „spełnione” i nie ma nierozwiązanych blokad, uwag krytycznych ani konfliktów. Nie obchodzi ochrony gałęzi. Tytuł `[do akceptacji]` oraz pliki z `.github/CODEOWNERS` (`supabase/migrations/`, `supabase/tests/`, `rdzen/`, `docs/adapter-rdzenia.json`, `.github/workflows/` — w tym `rdzen.yml` — i `.github/CODEOWNERS`) czekają na właściciela. `docs/PLAN.md` pozostaje poza CODEOWNERS. Sam plik CODEOWNERS nie wymusza recenzji w GitHubie — ustawienie i wymagane kontrole („Aplikacja”, „Baza danych”, „Rdzeń”) są w `docs/agenci-mcp.md`; Manager i tak prosi właściciela.
9. Migracja na staging, potem akceptacja właściciela (środowisko GitHub `production`), potem produkcja, potem promocja Vercel. Prowadzi ją Manager Projektu według [`docs/procedury/migracja.md`](docs/procedury/migracja.md). Workflow „Migracja przed promocją” (`.github/workflows/release.yml`). Przygotowanie sekretów i środowisk: [`docs/wdrozenie.md`](docs/wdrozenie.md). Zgodę środowiska `production` i sekrety daje właściciel. Agent kodujący nie wgrywa migracji na projekt Supabase „Avero”.
10. Po każdym scaleniu do `main` Manager Projektu zdaje właścicielowi krótki raport stanu. W dni robocze zdaje raport dzienny. Procedura: [`docs/procedury/raport-stanu.md`](docs/procedury/raport-stanu.md). Tylko odczyt.

Autonomiczna orkiestracja zatwierdzonego planu — samodzielne uruchamianie odblokowanych zadań i kroków technicznych oraz scalanie PR po zielonym CI i braku blokad — ma źródło prawdy w [`docs/procedury/proces-realizacji.md`](docs/procedury/proces-realizacji.md) (sekcja „Zasada działania orkiestratora”) i [`docs/procedury/proces-planowania.md`](docs/procedury/proces-planowania.md) (zasada 10), spójnie z pkt 8.

W poniedziałek około 9:00 czasu polskiego harmonogram Managera Projektu uruchamia audyt przepływu. Wykonuje go świeży wykonawca, bez kontekstu Managera, i raportuje właścicielowi oraz Managerowi w tej samej treści. Manager wyniku nie łagodzi. Procedura: [`docs/procedury/audyt-przeplywu.md`](docs/procedury/audyt-przeplywu.md).

Wyjątek auto-merge: workflow „Linear → plan” (`.github/workflows/linear-plan-sync.yml`, gałąź `bot/linear-plan-sync`) sam włącza auto-merge PR ograniczonego do tabeli w `docs/PLAN.md`. Dependabot otwiera PR zależności (bez wersji major) i ich nie scala.

Commit, który zmienia tylko dokumentację albo konfigurację agentów, nie uruchamia wdrożenia Vercel. Ścieżki: `docs/`, `design/`, `output/`, `tmp/`, `.github/`, `.cursor/`, `.claude/`, `rdzen/`, `AGENTS.md`, `CLAUDE.md`, `README.md` (`scripts/vercel-ignore.sh`, kod wyjścia 0). Zmiana `src/`, `supabase/`, `vercel.json`, skryptów albo zależności wdrożenie uruchamia.

Nowy stały agent albo zmiana roli zaczyna pracę dopiero po scaleniu PR z `docs/AGENCI.md` z tego samego dnia.

Pozwolenie `gh pr merge --auto --squash` w `.claude/settings.json` zostaje. Sesja kodująca z niego nie korzysta. Hook Cursora (`.cursor/hooks/guard-shell.mjs`) blokuje `gh pr merge --admin` oraz push na `main`.

## Jedna definicja „gotowe”

```bash
pnpm verify:fast   # lint + typecheck + vitest — w trakcie pracy
pnpm verify        # verify:fast + lokalny Supabase (albo już działający) + db:reset + db:lint + db:test
```

CI nie jest debuggerem. Push dopiero po zielonym `pnpm verify`. Dowód (ostatnie linie) wklej w opis PR.

## Kiedy tytuł `[do akceptacji]`

Manager Projektu takiego PR nie scala. Agent kodujący nie włącza auto-merge także wtedy, gdy żaden z punktów nie zachodzi.

1. Którekolwiek kryterium „Gotowe, gdy” z Linear nie jest spełnione — także opisane jako „świadome odstępstwo”.
2. Migracja zmieniająca albo usuwająca dane; zmiana RLS, grantów, właściciela funkcji albo widoku portalu klienta.
3. Nowa zależność (najpierw zgoda właściciela) albo zmiana spoza zadania.
4. `pnpm verify` nie przeszedł lokalnie w całości.

## Dowód w PR

Szablon: `.github/pull_request_template.md`. Obowiązkowo: tabela kryteriów (kryterium → test lub plik → spełnione / niespełnione), ostatnie linie `pnpm verify`, przy UI zrzuty jasny i ciemny, lista migracji, narzędzie i model.

## Baza i bezpieczeństwo

- Pełna reguła migracji, RLS, grantów i testu pgTAP jest w skillu `.claude/skills/migracja-supabase/SKILL.md`. Przy zmianie w `supabase/` załaduj ten skill — skrót jej nie zastępuje. Skrót: nowy plik `supabase/migrations/RRRRMMDDNNNN_opis.sql` (pliku z `main` nie edytuj; niescaloną gałąź wolno poprawić w miejscu); nowa tabela ma `org_id`, indeks, polityki `org_isolation` (restrictive) i `rpc_access` oraz test izolacji firm; funkcja `security definer` ma `set search_path = ''`, właściciela `avero_rpc` i `revoke all … from public, anon, authenticated`.
- `anon` nie dostaje uprawnień do tabel ani funkcji. `authenticated` nie dostaje bezpośrednich uprawnień do nowych tabel. Klucz service role tylko na serwerze (`src/lib/email`, worker), nigdy w kliencie ani w `NEXT_PUBLIC_*`.
- Wejście każdej server action i trasy `src/app/api` waliduj Zod (`packages/api-client`, `src/lib/validation`).
- Nie czytaj i nie wypisuj `.env*` (poza `.env.example`). Nie uruchamiaj `supabase db push` ani niczego na projekcie Supabase „Avero”. Nowe zmienne dopisz do `.env.example`.
- Sentry: bez Session Replay i bez `sendDefaultPii`. Własne `captureException`, `setUser`, `setExtra` przepuszczaj przez `src/lib/monitoring/scrub.ts`. Użytkownika zgłaszaj tylko po `id`.
- Portal klienta nigdy nie widzi marży, cen zakupu, dostępności ani zdjęć wewnętrznych. Pola zablokowane (stan magazynu, ładunek czynnika, częstotliwość kontroli) zmienia wyłącznie dokument.

## Stos

Next.js 15 (App Router), React 19, TypeScript `strict`, pnpm (nigdy npm/yarn). Supabase: tabele tylko przez RPC (`src/lib/supabase/browser.ts`, `server.ts`). Tailwind v4 na tokenach z `docs/design/tokens.css` (`src/app/tailwind.css`); bez surowych hexów i bez wartości dowolnych. Ikony: Phosphor Regular (`@phosphor-icons/react/ssr`). Nowej zależności nie dodawaj bez zgody właściciela.

## UI

Przy każdym ekranie czytaj `docs/precision-ui.md` (skill `precision-ui`). Stany: domyślny, hover, aktywny, fokus, wyłączony, ładowanie (szkielet), pusty, błąd. Motyw jasny i ciemny przez `[data-theme="dark"]`. Skrót w podpowiedzi przy akcji. Daty względne, pełna data z dniem tygodnia w podpowiedzi. Kwoty z `tabular-nums`, do prawej. Rdzeń nie importuje pakietu HVACR (`docs/design/LAYERS.md`).

## Kontekst — czytaj tylko potrzebne

`docs/design/HANDOFF.md`, `LAYERS.md`, `DECISIONS.md`, opis ekranu w `docs/design/screens/`.
Makiety `design/canvas/Main*.dc.html` mają ponad 1 MB: czytaj tylko fragment z `ekran="…"` (`rg`), nigdy cały plik.
Nie zmieniaj `docs/design/` ani `design/`. Błąd projektu zapisz w `docs/status/KRA-<nr>.md` i załóż zadanie z etykietą „kod → projekt”.

## Status modułu

Jeden plik na zadanie: `docs/status/KRA-<nr>.md` (co zrobiono, odstępstwa od makiety, pytania). Nie dopisuj treści modułów do `docs/STATUS.md` — to tylko indeks.

## Modele

Odbior: Haiku. Wykonawca: Sonnet, a przy etykiecie `trudność:wysoka` Opus (sesja główna nadpisuje model przy wywołaniu). Recenzent: Opus, także gdy wykonawca jest na Opusie. Trzecia runda poprawek po recenzji też na Opusie. Wybór Claude albo Cursor: `docs/AGENCI.md`. Szczegóły: `docs/PLAN.md` › „Modele” i „Pętla recenzji” oraz `CLAUDE.md`.
