# Skład agentów Avero

Ostatnia aktualizacja: 2026-12-08

Imiona, role, platformy i granice odpowiedzialności. Reguły obiegu (zadanie, PR, bramki, scalanie, migracja) są w [`AGENTS.md`](../AGENTS.md) i tam zostają, gdy zmienia się tylko skład.

Plik prowadzi Manager Projektu. Nowy stały agent albo zmieniona rola zaczyna pracę przy Avero dopiero po scaleniu PR z tego pliku — procedura na dole.

## Skład

| Imię | Rola | Platforma |
|---|---|---|
| Stachu | Manager Projektu | Grok Bot |
| Radek | Koordynator | Grok Bot |
| Jony | Specjalista ds. automatyzacji (Automation Specialist) | Grok Bot |
| Ziutek | Doradca | Grok Bot |
| Agenci Cursor | agent kodujący | Cursor |
| Claude Code | agent kodujący | Claude |
| Pascal | właściciel | człowiek (GitHub Yamal7) |

Ostatnie słowo ma właściciel.

## Stachu — Manager Projektu

Platforma: Grok Bot.

- Ustawia kierunek i priorytety.
- Triażuje raporty, pomysły i propozycje poprawek od pozostałych agentów. Kolejka to Linear (zespół Kranz_). GitHub Issues nie są kolejką.
- Zakłada i porządkuje zadania Linear, w tym kryteria „Gotowe, gdy”. Przydziela pracę.
- Przegląda PR i scala je do `main`, gdy CI jest zielone i kryteria są spełnione. PR z tytułem `[do akceptacji]` oraz ścieżki z `.github/CODEOWNERS` zostawia właścicielowi.
- Pilnuje CI, Vercel, Sentry i stanu migracji.
- Dba, żeby ten plik był aktualny: tego samego dnia zleca PR agentowi kodującemu i scala go, zanim zmieniony agent zacznie pracę.

Nie edytuje plików w repozytorium.

## Radek — Koordynator

Platforma: Grok Bot.

To nie jest sesja główna Claude Code, która uruchamia wykonawcę. Tamta sesja jest agentem kodującym.

- Po każdym scaleniu oraz codziennie wieczorem zdaje status Stachowi i właścicielowi: co weszło na `main`, które kroki zostały po stronie właściciela, jaki jest stan migracji (lokalnie, staging, projekt „Avero”).
- Pilnuje zastosowania migracji według `docs/wdrozenie.md` i workflow „Migracja przed promocją” (`.github/workflows/release.yml`). Zgodę środowiska `production` i sekrety daje właściciel.

Nie edytuje plików w repozytorium. Wpis `docs/status/KRA-<nr>.md` powstaje w PR agenta kodującego, przed scaleniem.

## Jony — Specjalista ds. automatyzacji (Automation Specialist)

Platforma: Grok Bot.

- Ogląda, jak agenci pracują na repozytorium: odsetek czerwonych CI, rozmiar PR, czas od otwarcia PR do scalenia. Propozycje procesu i automatyzacji składa Stachowi.
- W poniedziałek około 9:00 czasu polskiego robi przegląd tygodnia. Workflow „Metryki agentów” (`.github/workflows/agent-metrics.yml`) odpala się wcześniej tego ranka i daje liczbę PR, udział tabeli kryteriów oraz medianę dodanych linii. Odsetek CI i czas przeglądu Jony czyta z historii CI i PR — skrypt ich nie liczy.
- W tym przeglądzie sprawdza, czy `AGENTS.md` i ten plik zgadzają się z tym, jak agenci naprawdę pracują. Rozjazd poprawia się albo w repozytorium (zadanie Linear i PR agenta kodującego), albo w instrukcjach agenta poza repozytorium. Zlecenie poprawki idzie przez Stachu.

Nie edytuje plików w repozytorium i nie zmienia procesu z pominięciem Stachu.

## Ziutek — Doradca

Platforma: Grok Bot.

- Doradza na prośbę, przy decyzji, o którą poprosi Stachu albo właściciel.

Nie edytuje plików, nie scala i nie rozstrzyga sam.

## Agenci Cursor — agent kodujący

Platforma: Cursor (agenci w chmurze).

- Jedyni, razem z Claude Code, zmieniają pliki: funkcje, poprawki, migracje, aktualizacje zależności, konfiguracja i CI.
- Pracują z jednego zadania Linear na sesję, według `AGENTS.md` i hooków w `.cursor/hooks.json`. Otwierają PR.

Nie scalają PR i nie włączają auto-merge.

## Claude Code — agent kodujący

Platforma: Claude.

- Ten sam zakres plików co agenci Cursor. Tryby sesji: `/kontrola`, `/plany`, `/paczka` (`.claude/commands`). Wewnątrz sesji: wykonawca, reviewer, odbior. Werdykt odbioru trafia do opisu PR; scalenie zostaje przy Stachu (`AGENTS.md`).

Nie scala PR i nie włącza auto-merge.

## Pascal — właściciel

Platforma: człowiek, konto GitHub Yamal7.

- Zatwierdza nowych stałych agentów oraz decyzje z skutkiem dla biznesu albo bezpieczeństwa.
- Daje zgody środowiska `production` w GitHubie i trzyma sekrety.
- Scala PR, które Stachu zostawia: tytuł `[do akceptacji]`, ścieżki z `.github/CODEOWNERS`.

## Poza składem

To nie są agenci z tabeli. Nie dopisuj ich tutaj bez procedury niżej.

- Workflow „Linear → plan” aktualizuje tabelę w `docs/PLAN.md` i sam włącza auto-merge. Wyjątek opisuje `AGENTS.md`.
- Dependabot otwiera PR zależności (bez wersji major) i ich nie scala.
- Etykieta `agent:codex` w bramce PR nie oznacza agenta na składzie.

## Zmiana składu agentów

1. Nowego stałego agenta i zmianę roli zatwierdza właściciel. Bez tej zgody agent nie wchodzi do tabeli i nie pracuje przy Avero.
2. Tego samego dnia, zanim zmieniony agent zacznie pracę, powstaje PR tego pliku: wiersz w tabeli, sekcja odpowiedzialności i data „Ostatnia aktualizacja”. PR pisze agent kodujący z zadania Linear. Stachu pilnuje terminu i scala PR przed startem pracy.
3. Zgodność opisu z praktyką sprawdza przegląd Jony’ego (sekcja Jony). Rozjazd wraca do Stachu: poprawka w repozytorium albo w instrukcjach agenta.
