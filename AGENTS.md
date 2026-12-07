# Avero — instrukcje dla agentów (Claude Code, Cursor, Codex)

Produkt: FSM/CRM/ERP dla HVACR (serwis i montaż chłodnictwa, klimatyzacji, pomp ciepła; F-gaz / CRO).
Język interfejsu, commitów i PR: **polski**.

Źródła prawdy, w tej kolejności: zadanie **Linear** (zespół Kranz_, numer KRA) → `docs/PLAN.md` (tabela generowana, nie edytuj jej ręcznie) → `docs/design/*` (tylko odczyt). Decyzje z `docs/design/DECISIONS.md` wygrywają z domysłami.

## Jedna sesja, jeden PR

- Jeden agent = jedno zadanie KRA = świeża sesja. Nie łącz kolejnych modułów w tej samej sesji.
- Cel: poniżej około 400 linii kodu aplikacji na PR (bez migracji, testów i lockfile). Większy zakres podziel na zadania.
- Równolegle najwyżej 2–3 agentów, i tylko na modułach bez wspólnych zależności w `docs/PLAN.md` (osobne worktree albo osobne VM).
- Gałąź `kra-<nr>-<slug>` z aktualnego `main`. Nie pushuj na `main`. Nie rób `git push --force`.
- PR: tytuł `KRA-<nr> M<x.y> …`, w opisie `Closes KRA-<nr>`. Scalenie tylko przy zielonym CI („Aplikacja” i „Baza danych”).
- Auto-merge (`gh pr merge --auto --squash`) tylko gdy sekcja „Kiedy bez auto-merge” jest pusta. W pozostałych przypadkach tytuł zaczyna się od `[do akceptacji]` i nie ma `--auto`.

## Jedna definicja „gotowe”

```bash
pnpm verify:fast   # lint + typecheck + vitest — w trakcie pracy
pnpm verify        # verify:fast + lokalny Supabase (albo już działający) + db:reset + db:lint + db:test
```

CI nie jest debuggerem. Push dopiero po zielonym `pnpm verify`. Dowód (ostatnie linie) wklej w opis PR.

## Kiedy bez auto-merge (tytuł `[do akceptacji]`)

1. Którekolwiek kryterium „Gotowe, gdy” z Linear nie jest spełnione — także opisane jako „świadome odstępstwo”.
2. Migracja zmieniająca albo usuwająca dane; zmiana RLS, grantów, właściciela funkcji albo widoku portalu klienta.
3. Nowa zależność (najpierw zgoda właściciela) albo zmiana spoza zadania.
4. `pnpm verify` nie przeszedł lokalnie w całości.

## Dowód w PR

Szablon: `.github/pull_request_template.md`. Obowiązkowo: tabela kryteriów (kryterium → test lub plik → spełnione / niespełnione), ostatnie linie `pnpm verify`, przy UI zrzuty jasny i ciemny, lista migracji, narzędzie i model.

## Baza i bezpieczeństwo

- Migracje: nowy plik `supabase/migrations/RRRRMMDDNNNN_opis.sql`. Pliku, który jest już na `main`, nie edytuj. Migrację z własnej niescalonej gałęzi popraw w miejscu — bez migracji-łatek. Skill: `.claude/skills/migracja-supabase/SKILL.md`.
- Nowa tabela: `org_id uuid not null default public.org_default() references public.organizations(id)`, indeks na `org_id`, polityki `org_isolation` (restrictive) i `rpc_access`. Wzór: `supabase/migrations/202611230002_org_id_columns.sql`. Unikalności biznesowe zawierają `org_id`. Test pgTAP: inna firma i klient portalu nie widzą danych (testy `044`–`049`).
- RPC `security definer`: `set search_path = ''`, `alter function … owner to avero_rpc` (wyjątki w `supabase/tests/044_org_guard.sql`; wyzwalacze zostają przy `postgres`). `revoke all … from public, anon, authenticated`, potem `grant execute … to authenticated` tylko gdy woła to aplikacja. `drop` + `create` kasuje granty — powtórz je w tej samej migracji.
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

Wykonawca i recenzent: Sonnet. Moduł trudny (RLS, F-gaz, architektura): Opus. Szczegóły trybów Claude Code (`/kontrola`, `/plany`, `/paczka`) są w `CLAUDE.md` i `docs/PLAN.md`.
