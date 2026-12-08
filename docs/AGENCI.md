# Skład agentów Avero

Ostatnia aktualizacja: 2026-12-08

Imiona, role, platformy i granice odpowiedzialności. Reguły obiegu (zadanie, PR, bramki, scalanie) są w [`AGENTS.md`](../AGENTS.md). Procedury operacyjne są w [`docs/procedury/`](procedury/). Przy rozbieżności składu obowiązuje ten plik. Przy rozbieżności reguł pracy obowiązuje `AGENTS.md`. Przy rozbieżności skilla Grok Bota z procedurą obowiązuje plik procedury.

Plik prowadzi Manager Projektu. Nowy stały agent albo zmieniona rola zaczyna pracę przy Avero dopiero po scaleniu PR z tego pliku — procedura na dole.

Decyzja właściciela z 2026-12-08: jak najmniej agentów, jak najwięcej umiejętności. Raport stanu, migracja i audyt przepływu są umiejętnościami Managera Projektu (krótkie skille Grok Bota), a nie osobnymi agentami.

## Skład

| Imię | Rola | Platforma |
|---|---|---|
| Stachu | Manager Projektu | Grok Bot |
| Ziutek | Doradca | Grok Bot |
| Agenci Cursor | agent kodujący | Cursor |
| Claude Code | agent kodujący | Claude |
| Pascal | właściciel | człowiek (GitHub Yamal7) |

Ostatnie słowo ma właściciel.

## Gdzie co żyje

Źródłem prawdy jest repozytorium.

- **Repozytorium** — zasady i procedury: ten plik, [`AGENTS.md`](../AGENTS.md), [`docs/procedury/`](procedury/). Procedura jest kompletna: da się ją wykonać bez skillu i bez pamięci rozmowy.
- **Biblioteka umiejętności Grok Bota** — krótkie skille. Skill nie powtarza kroków. Odsyła do pliku procedury i każe wykonać ten plik. Gdy skill i plik się rozjadą, obowiązuje plik.
- **Harmonogramy i wyzwalacze Managera Projektu** — tylko odpalają skill we właściwej chwili (po scaleniu, w dniu roboczym, w poniedziałek, przy migracji). Nie są źródłem zasad i nie zastępują świeżej sesji tam, gdzie procedura wymaga niezależności.

## Stachu — Manager Projektu

Platforma: Grok Bot.

- Ustawia kierunek i priorytety.
- Triażuje raporty, pomysły i propozycje poprawek od pozostałych agentów. Kolejka to Linear (zespół Kranz_). GitHub Issues nie są kolejką.
- Zakłada i porządkuje zadania Linear, w tym kryteria „Gotowe, gdy”. Przydziela pracę.
- Przegląda PR i scala je do `main`, gdy CI jest zielone i kryteria są spełnione. PR z tytułem `[do akceptacji]` oraz ścieżki z `.github/CODEOWNERS` zostawia właścicielowi.
- Pilnuje CI, Vercel, Sentry i stanu migracji.
- Po każdym scaleniu do `main` zdaje właścicielowi krótki raport stanu. W dni robocze zdaje raport dzienny. Procedura: [`docs/procedury/raport-stanu.md`](procedury/raport-stanu.md). Tylko odczyt.
- Prowadzi migrację: staging, akceptacja właściciela, produkcja, promocja Vercel. Procedura: [`docs/procedury/migracja.md`](procedury/migracja.md). Przygotowanie sekretów i środowisk: [`docs/wdrozenie.md`](wdrozenie.md). Zgodę środowiska GitHub `production` i sekrety daje właściciel.
- W poniedziałek około 9:00 czasu polskiego harmonogram Managera uruchamia audyt przepływu. Audytu nie wykonuje sesja Managera. Patrz sekcja „Audyt przepływu” i [`docs/procedury/audyt-przeplywu.md`](procedury/audyt-przeplywu.md).
- Dba, żeby ten plik był aktualny: tego samego dnia zleca PR agentowi kodującemu i scala go, zanim zmieniony agent zacznie pracę.

Nie edytuje plików w repozytorium. Wyniku audytu nie łagodzi, nie skraca i nie ukrywa.

## Audyt przepływu

To nie jest osoba ze składu i nie jest trybem sesji Managera Projektu.

- Uruchomienie: harmonogram Managera Projektu, poniedziałek około 9:00 czasu polskiego. Harmonogram tylko startuje pracę.
- Wykonanie: świeży wykonawca, bez kontekstu rozmów, notatek i wcześniejszych wniosków Managera Projektu. Czyta repozytorium, CI i Linear (zespół Kranz_). Nic nie zmienia.
- Wynik: raport według [`docs/procedury/audyt-przeplywu.md`](procedury/audyt-przeplywu.md), dostarczony właścicielowi i Managerowi Projektu w tej samej treści.
- Manager Projektu nie może złagodzić, przeformułować ani pominąć ustaleń. Poprawka procesu idzie potem zadaniem Linear i PR-em agenta kodującego albo zmianą instrukcji agenta poza repozytorium. Najpierw jest raport, potem decyzja.
- Workflow „Metryki agentów” (`.github/workflows/agent-metrics.yml`) ma cron `17 6 * * 1` (06:17 UTC: 07:17 zimą i 08:17 latem czasu polskiego). Daje liczbę PR z ostatnich 7 dni, udział tabeli kryteriów i medianę dodanych linii poza gałęziami `bot/`. Odsetka czerwonego CI i czasu od otwarcia PR do scalenia ten skrypt nie liczy — audyt czyta je z historii CI i PR.

## Ziutek — Doradca

Platforma: Grok Bot.

Doradca na żądanie, poza stałą pętlą (raport stanu, migracja, audyt). Doradza przy decyzji, o którą poprosi Manager Projektu albo właściciel.

Nie edytuje plików, nie scala i nie rozstrzyga sam.

## Agenci Cursor — agent kodujący

Platforma: Cursor (agenci w chmurze).

- Jedyni, razem z Claude Code, zmieniają pliki: funkcje, poprawki, migracje, aktualizacje zależności, konfiguracja i CI.
- Pracują z jednego zadania Linear na sesję, według `AGENTS.md` i hooków w `.cursor/hooks.json`. Otwierają PR.

Nie scalają PR i nie włączają auto-merge.

## Claude Code — agent kodujący

Platforma: Claude.

- Ten sam zakres plików co agenci Cursor. Tryby sesji: `/kontrola`, `/plany`, `/paczka` (`.claude/commands`). Wewnątrz sesji: wykonawca, reviewer, odbior. Werdykt odbioru trafia do opisu PR; scalenie zostaje przy Managerze Projektu (`AGENTS.md`).

Nie scala PR i nie włącza auto-merge.

## Pascal — właściciel

Platforma: człowiek, konto GitHub Yamal7.

- Zatwierdza nowych stałych agentów oraz decyzje z skutkiem dla biznesu albo bezpieczeństwa.
- Daje zgody środowiska `production` w GitHubie i trzyma sekrety.
- Scala PR, które Manager Projektu zostawia: tytuł `[do akceptacji]`, ścieżki z `.github/CODEOWNERS`.
- Dostaje raport stanu i raport audytu przepływu.

## Poza składem

To nie są agenci z tabeli. Nie dopisuj ich tutaj bez procedury niżej.

- Radek i Jony nie są w składzie i nie mają stałej roli przy Avero (decyzja właściciela 2026-12-08). Dawny raport stanu, migracja i przegląd przepływu są procedurami Managera Projektu, a audyt wykonuje świeży wykonawca. Powrót którejkolwiek z tych osób do stałej roli wymaga zgody właściciela i PR tego pliku z tego samego dnia.
- Workflow „Linear → plan” aktualizuje tabelę w `docs/PLAN.md` i sam włącza auto-merge. Wyjątek opisuje `AGENTS.md`.
- Dependabot otwiera PR zależności (bez wersji major) i ich nie scala.
- Etykieta `agent:codex` w bramce PR nie oznacza agenta na składzie.

## Zmiana składu agentów

1. Nowego stałego agenta i zmianę roli zatwierdza właściciel. Bez tej zgody agent nie wchodzi do tabeli i nie pracuje przy Avero.
2. Tego samego dnia, zanim zmieniony agent zacznie pracę, powstaje PR tego pliku: wiersz w tabeli, sekcja odpowiedzialności i data „Ostatnia aktualizacja”. PR pisze agent kodujący. Manager Projektu pilnuje terminu i scala PR przed startem pracy.
3. Zgodność opisu z praktyką sprawdza niezależny audyt przepływu (sekcja „Audyt przepływu”, [`docs/procedury/audyt-przeplywu.md`](procedury/audyt-przeplywu.md)). Rozjazd wraca do właściciela i Managera Projektu w raporcie audytu. Poprawka w repozytorium idzie zadaniem Linear i PR-em agenta kodującego; poprawka instrukcji agenta poza repozytorium — przez Managera Projektu. Manager nie zastępuje raportu własnym streszczeniem.
