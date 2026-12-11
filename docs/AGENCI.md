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
- Pracują z jednego zadania Linear na sesję, według `AGENTS.md` i hooków w `.cursor/hooks.json`. Otwierają PR. Kiedy ich brać: sekcja „Wybór Claude albo Cursor”.

Nie scalają PR i nie włączają auto-merge.

## Claude Code — agent kodujący

Platforma: Claude.

- Ten sam zakres plików co agenci Cursor. Tryby sesji: `/kontrola`, `/plany`, `/paczka` (`.claude/commands`). Wewnątrz sesji: wykonawca, reviewer, odbior. Werdykt odbioru trafia do opisu PR; scalenie zostaje przy Managerze Projektu (`AGENTS.md`).
- Domyślne narzędzie kolejki Linear, przez GitHub Actions (sekcja „Wybór Claude albo Cursor”). Lokalna sesja Claude Code zostaje dla właściciela.

Nie scala PR i nie włącza auto-merge.

## Wybór Claude albo Cursor

Decyzja właściciela z 2026-12-08: zwykła kolejka idzie na Claude Code w GitHub Actions i zużywa subskrypcję Claude (Pro/Max), a nie plan Cursor. Pipeline jest ten sam po obu stronach: sesja główna, potem `wykonawca`, `reviewer`, `odbior`. Pliki ról są w `.claude/agents/`. Obieg PR zostaje w `AGENTS.md`.

Stachu ustawia etykietę i nie przekłada zadania, dopóki nie jest skończone. Wyjątek to limit subskrypcji Claude. Gdy zadanie nie jest pilne, zostaje przy Claude: Stachu czeka na reset okna 5 h i kończy je na subskrypcji. Gdy jest pilne, zdejmuje `agent:claude`, zakłada `agent:cursor`, dopisuje powód i zostawia `limit-claude`, jeśli przebieg ją dodał. Dalszy ciąg na API Claude jest wykluczony. Opus zostaje po stronie subskrypcji Claude, w GitHub Actions.

| Kiedy | Etykieta |
|---|---|
| Domyślnie: zwykłe zadanie z kolejki Linear, większa funkcja, zmiana wielu plików, migracja, refaktor | `agent:claude` |
| Pilna poprawka produkcji | `agent:cursor` |
| Limit Claude, zadanie niepilne | zostaje `agent:claude`; czekamy na reset okna 5 h |
| Limit Claude, zadanie pilne | `agent:cursor`, model rodzica Grok 4.7, powód; zostaje `limit-claude` |
| Claude ma już przebieg w Actions | `agent:cursor` |
| Zmiana UI, która potrzebuje przeglądarki i zrzutów | `agent:cursor` |

Do twardego zadania Stachu dokłada `trudność:wysoka`, zanim wyzwoli pracę. Twarde to migracja z RLS albo uprawnieniami, reguły F-gaz / CRO albo inne pola zablokowane, architektura wspólna dla wielu modułów. Trzecia runda poprawek po `reviewer` i tak idzie na Opus, także bez tej etykiety.

Wyzwolenie Claude w Actions (`.github/workflows/claude-code.yml`):

- jeden wyzwalacz, nie oba naraz: komentarz z `@claude` pod issue, w komentarzu recenzji PR albo w recenzji, albo `@claude` w tytule lub treści nowego issue;
- albo etykieta `agent:claude` na issue. Najpierw `trudność:wysoka`, potem `agent:claude`, żeby przebieg zobaczył obie. Drugi wyzwalacz na tym samym issue startuje drugi przebieg;
- tylko konto użytkownika z prawem zapisu (właściciel, członek, współpracownik). Bot nie startuje przebiegu. Fork akcja pomija;
- etykieta `agent:claude` na PR nie startuje nowego przebiegu. Tę samą nazwę bramka nakłada na PR z gałęzi i z sekcji „## Agent”. Na gotowym PR Stachu pisze `@claude`.

Tytuł issue, od którego akcja nazywa gałąź, najlepiej zaczyna się od numeru zadania i slugu, bez liter `KRA-`: `34 karta urzadzenia` daje gałąź `kra-34-karta-urzadzenia`. Tytuł `KRA-34 …` daje `kra-kra-34-…`. W obu razach opis PR ma `Closes KRA-<nr>`. Akcja sama zakłada gałąź i każe na niej zostać.

Przebieg otwiera PR i go nie scala. Nie włącza auto-merge i nie pcha na `main`. Współbieżność to jeden slot (`cancel-in-progress: false`): drugi przebieg czeka w kolejce i też zużyje limit, więc gdy jeden już trwa, kolejne zadanie idzie od razu na Cursor. Cap jest jeden, bo wyrażenia Actions nie mają reszty z dzielenia, a jedna grupa naprawdę kolejkuje. Czas jednego przebiegu to najwyżej 180 minut.

Gdy wynik wykonania mówi o limicie subskrypcji, przebieg komentuje zdarzenie i dodaje `limit-claude`. Inna porażka zostaje czerwonym przebiegiem, bez tej etykiety i bez przekładania zadania.

### Modele etapów

Pole `model` w `.claude/agents/*.md` jest umową Claude Code. Kolejność, gdy źródeł jest kilka (dokumentacja Claude Code, sub-agents): parametr wywołania, potem pole pliku, potem zmienna `CLAUDE_CODE_SUBAGENT_MODEL`, potem model sesji. Workflow tej zmiennej nie ustawia.

| Etap | Plik | W przebiegu |
|---|---|---|
| odbior | `model: haiku` | zostaje |
| wykonawca | `model: sonnet` | sesja główna wywołuje go z `opus`, gdy na zdarzeniu jest `trudność:wysoka` albo gdy to trzecia runda poprawek. Workflow wpisuje w polecenie `sonnet` albo `opus` według etykiet zdarzenia |
| reviewer | `model: opus` | zostaje, także gdy wykonawca jest na Opusie |

Sesja główna zostaje na modelu subskrypcji. Workflow nie podaje `--model`, żeby nie przykryć wyboru z konta.

Sesja bez etykiety, która w zakresie widzi migrację RLS, F-gaz albo architekturę wspólną, i tak uruchamia wykonawcę na Opusie i zapisuje to w opisie PR (`docs/PLAN.md` › „Modele”).

### Cursor a pole `model`

Sprawdzone 2026-12-08. Subagenty: [cursor.com/docs/subagents](https://cursor.com/docs/subagents). Pula i ceny: [cursor.com/docs/models](https://cursor.com/docs/models).

Cursor czyta subagenty projektu także z `.claude/agents/` (zgodność z Claude Code). Przy tej samej nazwie wygrywa `.cursor/agents/`. Ta sama strona przypisuje Cloud Agents wprost do `.cursor/agents/` i pisze, że hostowany Cloud Agent nie czyta subagentów z katalogu domowego. `.claude/agents/` jest w tabeli jako zgodność dla bieżącego projektu. Zdania „Cloud Agents pomijają `.claude/agents/`” tam nie ma.

Pole `model` w tej dokumentacji to `inherit` albo identyfikator modelu Cursora. Przykład ze strony subagentów: `composer-2.5`. Aliasów Claude Code `haiku`, `sonnet` i `opus` ta strona nie wymienia. Strona modelu [Grok 4.7](https://cursor.com/docs/models/grok-4-7) (odczyt 2026-12-11) podaje w polu „Model ID” wartość `grok-4.7`. To jest przypięcie w `.cursor/agents/reviewer.md`, bez wariantu Fast.

Aliasy w `.claude/agents` zostają umową Claude Code i ten plik ich nie zmienia: recenzent Claude Code jest na `opus`. Każde zadanie z etykietą `agent:cursor`, także pilna poprawka, UI i zapas po limicie, bierze model wliczony w pulę, nie model Claude. Wykonawca i odbior nie mają własnego pliku w `.cursor/agents/`, więc dziedziczą model rodzica. Stachu wybiera rodzica przy starcie (w chmurze model agenta, w IDE selektor). Recenzent jest zawsze Grok 4.7, także gdy rodzic jest na Composerze:

| Zadanie w Cursorze | Rodzic: wykonawca i odbior | Recenzent |
|---|---|---|
| Proste | Composer 2.5 | Grok 4.7, `.cursor/agents/reviewer.md` |
| Zwykłe i twarde (`trudność:wysoka`) | Grok 4.7 | Grok 4.7, ten sam plik |

Instrukcja recenzji zostaje w `.claude/agents/reviewer.md`. Plik Cursora każe ją przeczytać i nie kopiuje listy punktów. Test w `tests/claude-dispatch.test.ts` pilnuje, że opis obu plików jest ten sam, alias Claude to `opus`, a pin Cursora to `grok-4.7`.

Release notes IDE (3.28) i Cloud Agents (tydzień z 19.10.2026) mówią, że przy modelu zablokowanym, niedostępnym albo wymagającym Max Mode subagent schodzi na model rodzica, a rodzic dostaje informację, który model ruszył. Sesja wpisuje to w opis PR. Przegląd, który został tylko na Composerze, nie wystarcza: tytuł `[do akceptacji]`, odbior nie wystawia `AUTO_MERGE_OK`.

`scripts/protect-policy.mjs`, `.github/CODEOWNERS` i lint nie mają osobnej reguły dla `.cursor/agents/`. Plik recenzenta wolno edytować i nie czeka na właściciela z powodu CODEOWNERS. Katalog `.cursor/` i tak pomija wdrożenie Vercel (`scripts/vercel-ignore.sh`).

Modeli Claude (Haiku, Sonnet, Opus i pozostałe z cennika stron trzecich) w Cursorze nie wybieramy. Idą z ceny API, z kredytu przedpłaconego, nie z puli wliczonej. Wyjątek wymaga zgody właściciela. Praca na Opusie zostaje w GitHub Actions, na subskrypcji Claude.

### Pula Cursora

Grok Build, czyli Cursor, jest częścią subskrypcji X. Na bieżących planach jedna pula tygodniowa obejmuje Grok 4.7, Grok 4.6, Grok 4.5 i Composer 2.5. Ta sama pula schodzi w Cursorze, w Cloud Agents, w Grok Bocie i w aplikacjach Grok. Boty na tym koncie to Stachu i Ziutek oraz Radek i Jony; ci dwaj nie mają stałej roli przy Avero (sekcja „Poza składem”). Duża praca kodem w Cursorze może spowolnić boty. Stachu patrzy na stan puli na [grok.com/dashboard](https://grok.com/dashboard).

Plany starsze (w dokumentacji: Pro, Pro+, Ultra, a także Hobby, Start oraz miejsca Teams Standard i Premium) rozliczają się inaczej: dwie pule miesięczne i zużycie na żądanie, nie ta pula tygodniowa.

### Hooki w przebiegu Actions

Sprawdzone przy tym workflow, bez zmiany polityki plików.

- `scripts/protect-policy.mjs` jest czystą decyzją. `.claude/hooks/protect-files.mjs` czyta JSON ze standardowego wejścia i `CLAUDE_PROJECT_DIR` (inaczej katalog roboczy). Job robi `git fetch origin main`, bo bez tego refa edycja istniejącej migracji jest zablokowana (`unknown`). To jest blokada, nie przepuszczenie.
- `.claude/hooks/after-edit.mjs` woła `pnpm exec eslint`. Job instaluje zależności przed akcją. Późniejszy checkout akcji nie kasuje nieśledzonego `node_modules`.
- `.claude/hooks/stop-check.mjs` woła `pnpm typecheck`, Vitest, a przy plikach `supabase/` także `pnpm db:reset`, `db:lint` i `db:test`. CLI `supabase` jest w devDependencies, Docker jest na `ubuntu-latest`. Timeout hooka Stop w `.claude/settings.json` to 600 s. Hook nie czyta `.env` i nie chce terminala.
- Deny w `.claude/settings.json` zostaje: force-push, push na `main`, `supabase db push`, `gh pr merge --admin`. Allow na `gh pr merge --auto --squash` też zostaje, bo tak każe `AGENTS.md` dla sesji lokalnej. Przebieg Actions dokłada własny deny na każde `gh pr merge` (ustawienia użytkownika runnera i `--disallowedTools`). Deny wygrywa z allow. Akcja i tak pcha wrapperem tylko na gałąź sesji, bez flag.
- Aplikacja GitHub Claude nie zmienia `.github/workflows`. Poprawkę workflow robi agent, który te pliki może commitować, nie ten przebieg.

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
