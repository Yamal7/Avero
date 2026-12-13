# Procedura: audyt przepływu

Cotygodniowy audyt tego, czy praca przy Avero zgadza się z [`AGENTS.md`](../../AGENTS.md) i [`docs/AGENCI.md`](../AGENCI.md). Skill Grok Bota tylko odsyła do tego pliku.

## Niezależność

Audyt wykonuje świeży wykonawca. To osobna sesja, nie subagent `wykonawca` z Claude Code i nie ciąg dalszy rozmowy Managera Projektu.

- Harmonogram Managera Projektu tylko uruchamia audyt, w poniedziałek około 9:00 czasu polskiego. Do sesji nie wolno wklejać wcześniejszych wniosków, notatek ani uspokojenia Managera.
- Czytasz wyłącznie repozytorium `Yamal7/Avero`, CI (GitHub Actions) i Linear zespołu Kranz_. Nic nie zmieniasz: bez scalania, etykiet, komentarzy, zapisu w Linear, `db push` i promocji.
- Raport dostarczasz właścicielowi i Managerowi Projektu w tej samej treści. Manager Projektu nie łagodzi, nie skraca i nie ukrywa ustaleń. Poprawka jest osobnym krokiem po raporcie: zadanie Linear i PR agenta kodującego albo zmiana instrukcji poza repozytorium.

Workflow „Metryki agentów” (`.github/workflows/agent-metrics.yml`, cron `17 6 * * 1`, czyli 06:17 UTC) odpala się wcześniej tego ranka: 07:17 zimą i 08:17 latem czasu polskiego. Skrypt `scripts/print-agent-metrics.mjs` liczy tylko trzy liczby z PR utworzonych w ostatnich 7 dniach: ile PR, ile spoza gałęzi `bot/` ma w opisie „## Kryteria odbioru”, jaka jest mediana dodanych linii poza `bot/`. Odsetka czerwonego CI i czasu od otwarcia do scalenia nie liczy. Te dwie rzeczy liczysz sam. Liczb ze skryptu nie podstawiaj pod próg 400 linii.

## Okno

Ostatnie 7 dni oraz każdy otwarty PR do `main`, także starszy. Datę „dziś” bierz z zegara, nie z pamięci.

## Lista kontrolna

Przy każdym punkcie zapisz wynik i źródło. Brak odczytu to wynik „brak odczytu”, nie zaliczenie.

1. **Zgodność opisu z praktyką.** Przeczytaj bieżące reguły w `AGENTS.md` i `docs/AGENCI.md` (skład, kto scala, kto raportuje, kto migruje, kto audytuje, wybór Claude albo Cursor). Porównaj z tym, co widać w PR i CI z okna. Szukaj też świeżych instrukcji, które nadal dają stałą rolę koordynatora albo specjalisty ds. automatyzacji. Dziennik `docs/PLAN.md` i wpis historyczny w `docs/status/` nie są rozjazdem, gdy opisują dzień przeszły i nie każą nikomu iść do zniesionej roli. Rozjazd procedury z `.github/workflows/release.yml`, `ci.yml`, `pr-body.yml`, `agent-labels.yml` albo `claude-code.yml` jest ustaleniem. Przy „Claude Code” sprawdź, czy wyzwalacz to `@claude` albo etykieta `agent:claude` na issue, czy współbieżność to jedna grupa `claude-subskrypcja` bez anulowania trwającego przebiegu, czy przebieg nie scala i czy sekret w pliku nazywa się `CLAUDE_CODE_OAUTH_TOKEN`.
2. **Kto scalał.** `gh pr list --repo Yamal7/Avero --state merged --search "merged:>=YYYY-MM-DD" --limit 40 --json number,title,mergedAt,mergedBy,author,url,headRefName`. Dozwolone w `AGENTS.md`: Manager Projektu scala zwykły PR przy zielonym CI; właściciel (GitHub Yamal7) scala tytuł `[do akceptacji]` i PR, które Manager zostawia przy `.github/CODEOWNERS`; workflow „Linear → plan” sam scala wyłącznie swój PR na gałęzi `bot/linear-plan-sync`. Agent kodujący nie scala. Dependabot nie scala swoich PR. Loginu, którego nie ma w `docs/AGENCI.md`, nie przypisuj osobie z imienia. Zapisz login i „brak mapowania w repo”.
3. **Kryteria „Gotowe, gdy”.** Dla PR spoza `bot/` i `dependabot/` opis ma sekcję „## Kryteria odbioru” (tego pilnuje `.github/workflows/pr-body.yml` i skrypt metryk) oraz linię zaczynającą się od `Zatwierdził:` (`rdzen/skrypty/pr-body-check.mjs`). Szablon zostawia `Zatwierdził: …`, dopóki nie ma ludzkiej zgody; przy tytule `[do akceptacji]` w polu ma być osoba, która zgadza się na scalenie (`.github/pull_request_template.md`). Brak linii jest uchybieniem bramki. PR z `Closes KRA-<nr>` porównaj z kryteriami „Gotowe, gdy” tego zadania w Linear. Sam nagłówek sekcji bez odpowiednika w zadaniu jest ustaleniem. PR spoza produktu może zamiast `Closes KRA-<nr>` mieć nagłówek „## Poza zadaniem Linear”; sekcji kryteriów i pola `Zatwierdził:` i tak potrzebuje, o ile nie jest z `bot/` ani Dependabota. Komórka „niespełnione” albo „częściowo” wymaga tytułu od `[do akceptacji]`.
4. **Etykiety.** Reguły są w `rdzen/skrypty/agent-labels.mjs`. Gałąź `cursor/` → `agent:cursor`. Gałąź z prefiksem `galaz_zadania_prefiks` z adaptera (tu `kra-`) zawierająca `claude` → `agent:claude`. Sekcja „## Agent” (pierwsze 600 znaków) dokłada `agent:cursor`, `agent:claude`, `agent:codex` oraz `model:opus`, `model:sonnet`, `model:haiku`, `model:grok`, `model:composer`, `model:gpt`. Gałęzie `bot/` i `dependabot/` nie dostają etykiet. Sprawdź, czy zadanie „Etykiety” workflow „Etykiety agenta” jest zielone i czy etykiety na PR zgadzają się z tą regułą. Zielone zadanie i brak etykiety, którą reguła każe dodać, to ustalenie. Etykiety dyspozycji `trudność:wysoka` i `limit-claude` pochodzą ze składu (`docs/AGENCI.md`), nie z tej bramki.
5. **Jeden agent, jedno zadanie.** Jeden PR agenta kodującego zamyka jedno KRA i jedną sesję (`AGENTS.md`). Ustalenie: więcej niż jedno `Closes KRA-`, numer w gałęzi `kra-<nr>` inny niż w `Closes`, albo dwa moduły z tabeli `docs/PLAN.md` w jednym PR bez zadania, które ten podział opisuje. Nie licz tu PR `bot/linear-plan-sync` ani Dependabota.
6. **Rozmiar PR.** Próg z `AGENTS.md`: około 400 linii kodu aplikacji, bez migracji, testów i lockfile. Z `gh api --paginate repos/Yamal7/Avero/pulls/<nr>/files` zsumuj dodane i usunięte linie. Nie licz `docs/`, `design/`, `supabase/migrations/`, `supabase/tests/`, `pnpm-lock.yaml`, plików `*.test.*` i `*.spec.*` ani katalogu `e2e/`. PR samych dokumentów ma 0 linii aplikacji. Medianę ze skryptu metryk podaj osobno i nazwij ją medianą dodanych linii (wszystkie pliki poza `bot/`), nie progiem 400.
7. **Bramki CI działają i nie są omijane.** Na scalonych i otwartych PR odczytaj `gh pr checks <nr> --repo Yamal7/Avero`. Zestaw, którego wymaga komentarz w `.github/workflows/ci.yml` i `docs/PLAN.md`: zadania „Aplikacja” i „Baza danych”. Do tego na PR spoza wyjątków mają być „Opis PR” i „Etykiety”. Scalenie przy `failure`, `cancelled` albo przy braku tych dwóch zadań CI jest obejściem. Odczyt ochrony gałęzi (`gh api repos/Yamal7/Avero/branches/main/protection` albo rulesets) bywa 403 — wtedy „brak odczytu ochrony gałęzi” i nie pisz, że reguła na GitHubie jest włączona albo wyłączona. Obejście, które i tak widać po sprawdzeniach scalonego PR, zgłoś.
8. **Czas od PR do scalenia.** Dla PR scalonych w oknie: `mergedAt` minus `createdAt`. Podaj medianę i najdłuższy PR (numer, czas, link). W repozytorium nie ma progu czasu. Sama długość nie jest uchybieniem. Uchybieniem jest długość połączona z czerwonym CI albo z tytułem `[do akceptacji]` scalonym przez kogoś innego niż właściciel.
9. **Czerwone CI.** `gh run list --repo Yamal7/Avero --workflow CI --limit 40 --json databaseId,conclusion,headBranch,event,url,headSha,createdAt`. Osobno: udział `failure` na `pull_request` i na `push` do `main`. Czerwone CI na `main` jest ustaleniem zawsze. Czerwone CI na PR, które przed scaleniem przeszło w zielone, wlicz do odsetka i nie podnoś do P1, jeśli scalenie było już na zielono. Skrypt metryk tej liczby nie podaje.
10. **Dependabot.** Konfiguracja: `.github/dependabot.yml` — ekosystemy npm i github-actions, tygodniowo, limit 5 otwartych PR, ignorowane aktualizacje `semver-major`. Sprawdź otwarte i świeżo scalone PR Dependabota. Ustalenie: PR wersji major, więcej niż 5 otwartych, albo `mergedBy` = `dependabot[bot]`. Scalenie minor albo patch przez Managera Projektu przy zielonym CI nie jest złamaniem zdania „Dependabot ich nie scala”: to zdanie dotyczy bota, nie człowieka.
11. **Dryf dokumentacji.** Porównaj [`docs/procedury/migracja.md`](migracja.md) z `.github/workflows/release.yml` (pola `deployment` i `confirm`, kolejność zadań, sekrety, komenda `vercel promote`). Porównaj nazwy bramek z `ci.yml`, `pr-body.yml` i `agent-labels.yml`. Porównaj skład w `docs/AGENCI.md` z tym, kto w oknie naprawdę scalał i kto jest w tabeli składu. Wspomniane pliki procedur, `AGENTS.md` i `docs/wdrozenie.md` mają mówić to samo o tym, kto klika „Run workflow”, a kto zatwierdza `production`.

## Priorytety

- **P1** — scalenie przy czerwonym albo pominiętym CI, obejście ochrony `main`, scalenie `[do akceptacji]` przez kogoś innego niż właściciel, agent kodujący scala własny PR, rozjazd wydania z `release.yml` który mógłby wgrać migrację w złej kolejności, stała rola zniesionego agenta nadal wpisana jako obowiązująca.
- **P2** — brak kryteriów albo rozjazd z „Gotowe, gdy”, etykiety niezgodne z zieloną bramką, PR powyżej około 400 linii kodu aplikacji, więcej niż jedno zadanie w PR, Dependabot scala sam albo otwiera major, czerwone CI na `main`.
- **P3** — suchy rozjazd dokumentacji bez skutku w oknie, mediana czasu i mediana linii jako obserwacja, czerwone CI na PR później poprawione na zielono.

Nie dokładaj priorytetu, którego nie ma na tej liście.

## Format raportu

```markdown
# Audyt przepływu Avero

Okres:
Sesja: świeży wykonawca, bez kontekstu Managera Projektu
Czas dostarczenia (Europe/Warsaw):

## Ustalenia

| # | Punkt listy | Wynik | Priorytet | Źródło |
|---|---|---|---|---|
| 1 | Zgodność opisu z praktyką | zgodne / ustalenie / brak odczytu |  | link albo ścieżka |

Punkt bez uchybienia: wynik „zgodne”, priorytet „—”.

## Liczby

- Metryki agentów (przebieg, link, trzy liczby skryptu):
- Czas do scalenia (mediana, maksimum, liczba PR):
- CI: ile przebiegów, ile `failure` na PR, ile `failure` na `main`:
- PR powyżej około 400 linii kodu aplikacji:

## Rekomendacje

| Id | Priorytet | Z ustalenia | Co dalej |
|---|---|---|---|
| R1 | P1 | nr wiersza | zadanie Linear / PR dokumentacji / instrukcja poza repo / decyzja właściciela |

Rekomendacja nie jest wykonaną zmianą. Audyt nie otwiera PR i nie zapisuje w Linear.

## Brak odczytu

Lista albo „nie dotyczy”.

## Niezależność

Ten tekst jest wynikiem audytu. Właściciel i Manager Projektu dostają go w tej samej treści. Manager Projektu go nie łagodzi.
```
