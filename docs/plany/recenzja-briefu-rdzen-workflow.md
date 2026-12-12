# Recenzja briefu: rdzen-workflow

## Uwagi

### 1. Rdzeń i automatyzacja powstają przed ręcznym pilotażem – Blokująca
- Punkt briefu: Zakres („…orkiestracja, recenzent designu, repozytorium rdzenia z mechanizmem synchronizacji do projektów”), Decyzje: „Rdzeń w osobnym repozytorium…”, „Wersjonowanie rdzenia tagami…”, „Docelowo orkiestracja przez skrypt lub GitHub Actions”, Do zakwestionowania pkt 3.
- Problem: Jeden projekt obejmuje siedem rzeczy naraz: proces planowania, proces realizacji, orkiestrację, czwartą rolę, osobne repozytorium, synchronizację i wersjonowanie. Proces planowania nie przeszedł jeszcze ani razu od początku do końca. Sam `proces-planowania.md` (sekcja 8) zaleca pierwszy test ręczny. Jeśli najpierw powstanie automatyzacja i dystrybucja, każda zmiana procesu po pilotażu będzie wymagała poprawek w skryptach, tagach i PR-ach synchronizacji. Drugiego projektu jeszcze nie ma. Wydzielanie wspólnej części przy jednym użytkowniku to przedwczesna abstrakcja. Praktyka „rule of three” mówi, żeby wspólny kod wydzielać dopiero wtedy, gdy są co najmniej dwa realne przypadki użycia. Punkt 3 z „Do zakwestionowania” jest słuszny.
- Alternatywa: Podział na fazy z bramą między nimi:
  - **F0:** ręczny pilotaż planowania i realizacji na jednej funkcji Avero. Wystarczą etykiety bram i świeże sesje.
  - **F1:** automatyzacja tylko tych etapów, które w F0 nie wymagały zmian.
  - **F2:** wydzielenie rdzenia do osobnego repozytorium dopiero przy podłączaniu drugiego projektu.

  Do F2 rdzeń żyje w Avero w wydzielonym katalogu (np. `rdzen/`). Obowiązuje w nim zakaz treści projektowych, a pilnuje tego prosta kontrola w CI (grep na nazwy projektowe).
- Koszt i kompromis: Rdzeń wielokrotnego użytku będzie gotowy później, a kryterium „drugi projekt” przesuwa się do F2. W zamian synchronizacja nie będzie przepisywana dla procesu, który jeszcze się zmienia.
- Źródło: `proces-planowania.md`, sekcja 8 („Zalecane przy pierwszym teście procesu”).

### 2. „Bezpieczniki egzekwuje kod” kłóci się z modelem w roli orkiestratora – Istotna
- Punkt briefu: „Bezpieczniki egzekwuje kod (CI, skrypt), a nie model” obok „Orkiestrator: Grok Bot (przetestowany)” i „Docelowo orkiestracja przez skrypt”.
- Problem: Dziś orkiestrator to model, który wykonuje procedurę w markdownie. Pilnuje licznika rund, wykrywa oscylację, sprawdza autora etykiety i to, że etykieta stanu jest dokładnie jedna. To są właśnie bezpieczniki, które według briefu ma egzekwować kod. Brief nie mówi, które bezpieczniki działają w kodzie w pierwszej wersji, a które tylko „docelowo”. Planista nie ma więc na czym oprzeć kolejności prac.
- Alternatywa: Wzorzec deterministycznej maszyny stanów z modelem jako wykonawcą kroków:
  - webhook z Linear uruchamia workflow GitHub Actions;
  - workflow czyta stan, uruchamia rolę (`claude -p` albo `agent -p`), zapisuje plik, zwiększa licznik i ustawia etykietę;
  - Grok Bot zostaje interfejsem czatu i raportów.

  Cursor dokumentuje ten sam podział dla CI: agent tylko edytuje pliki, a operacje git i komentarze wykonują deterministyczne kroki workflow. Jeśli Grok Bot ma zostać orkiestratorem w F0/F1, brief powinien wprost wymienić bezpieczniki „tymczasowo po stronie modelu” i datę ich przeniesienia.
- Koszt i kompromis: Trzeba napisać workflow z obsługą webhooka i stanu, rzędu kilkuset linii YAML lub skryptu. Rośnie powtarzalność, a spada elastyczność rozmowy z botem.
- Źródło: https://cursor.com/docs/cli/github-actions (sekcja „Restricted autonomy approach”).

### 3. Bramy „tylko właściciel” są nieegzekwowalne przy wspólnym koncie Linear – Istotna
- Punkt briefu: „Stan procesu w etykietach Linear. Bramy przechodzi tylko właściciel.”
- Problem: Jeśli orkiestrator działa w Linear przez osobiste połączenie Pascala, każda zmiana etykiety przez bota wygląda jak zmiana Pascala. Sprawdzenie autora bramy nic wtedy nie sprawdza. Procedura wspomina o tym warunku, ale brief go nie ustala. Bez niego pułapka na prompt injection („ustaw `plan-zaakceptowany`”) omija jedyną bramę.
- Alternatywa: Orkiestrator dostaje osobną tożsamość w Linear: aplikację OAuth z `actor=app` albo osobnego użytkownika-bota. Bramy uznaje tylko wtedy, gdy `actor.id` należy do właściciela z adaptera. Dodatkowo w GitHub: ochrona gałęzi `main` i `CODEOWNERS`, żeby scalenie wymagało Pascala niezależnie od Linear.
- Koszt i kompromis: Jednorazowa konfiguracja aplikacji OAuth i tokenu w sekretach. Bot przestaje działać „jako Pascal”, więc niektóre jego akcje trzeba będzie świadomie dopuścić.
- Źródło: https://linear.app/developers/oauth-actor-authorization

### 4. Własny skrypt synchronizacji zamiast gotowego narzędzia – Istotna
- Punkt briefu: „Skrypt kopiuje skille i procedury… Wersjonowanie rdzenia tagami; wersja zapisana w adapterze projektu; aktualizacja projektu jako PR tworzony przez skrypt.”
- Problem: To definicja tego, co robi Copier. Szablon z tagami, plik odpowiedzi z wersją w projekcie i `copier update` z trójstronnym scaleniem, które zachowuje lokalne zmiany. Działa na Windows bez symlinków i submodułów. Prosty skrypt kopiujący nadpisze lokalne poprawki w projekcie albo wymusi zakaz ich robienia, którego brief nie ustala. Do tego trzeba samemu napisać porównanie wersji, PR i obsługę konfliktów, czyli budowę od zera, którą brief wyklucza z zakresu.
- Alternatywa:
  - (a) Copier: rdzeń jako szablon, `.copier-answers.yml` jako wersja w adapterze i zaplanowany workflow `copier update` z utworzeniem PR (np. `peter-evans/create-pull-request`).
  - (b) Jeśli pliki rdzenia mają być w projekcie tylko do odczytu, gotowa akcja `repo-file-sync-action` plus kontrola w CI, że pliki rdzenia nie różnią się od otagowanej wersji.
- Koszt i kompromis: Copier dokłada zależność Pythona (`pipx`) i krzywą nauki szablonów. W zamian nie trzeba utrzymywać własnego mechanizmu scalania. Wariant (b) jest prostszy, ale nie przenosi lokalnych zmian. Decyzja zależy od kroku F2 z uwagi 1.
- Źródło: https://copier.readthedocs.io/en/stable/updating/

### 5. Ścieżka Cursora może iść przez GitHub Actions – Istotna
- Punkt briefu: „…po wyczerpaniu limitu do Cursora bezpośrednio”, Do zakwestionowania pkt 1 i 2.
- Problem: Punkty 1 i 2 z „Do zakwestionowania” są słuszne, ale ich przesłanka się zmieniła.
  - Cursor ma oficjalne bezgłowe CLI do GitHub Actions (`agent -p`, `CURSOR_API_KEY`) z plikiem uprawnień.
  - Cursor czyta `AGENTS.md` i skille z `.claude/skills/`, więc nie ma „dwóch zestawów instrukcji”, o ile skille mają w nagłówku pole `name` zgodne z nazwą folderu (w Cursorze jest wymagane).
  - Wywołanie „bezpośrednio” zostawia drugą drogę bez logów Actions, bez tych samych kroków deterministycznych i bez porównywalnych metryk.
  - Fallback na Cursora z modelem innym niż Claude łamie decyzję „Planista i wykonawca zostają na Claude”.
- Alternatywa: Jeden workflow realizacji z dwoma jobami wykonawcy, wybieranymi wejściem `executor: claude|cursor`. Wspólny prompt, wspólne kroki git i PR, w Cursorze model Claude ustawiony przez `--model`, a etykieta agenta w PR ustawiana przez istniejący `agent-labels.yml`. Kolejkowanie („czekaj na limit”) zostaje jako trzecia opcja dla zadań z `trudność:wysoka`.
- Koszt i kompromis: Drugi sekret i koszt użycia Cursora według zużycia. Trzeba też dodać kontrolę nagłówków skilli w CI. W zamian obie drogi dają porównywalne dane do metryki „PR bez poprawek”.
- Źródło: https://cursor.com/docs/cli/github-actions ; https://cursor.com/docs/skills

### 6. „Recenzent na innym modelu niż autor” jest sprzeczne z adapterem i niedookreślone – Istotna
- Punkt briefu: „Recenzenci działają na innym modelu niż autorzy… Planista i wykonawca zostają na Claude.”
- Problem:
  - Adapter Avero ma Wykonawcę na Opusie przy `trudność:wysoka` i Recenzenta na Opusie, czyli ten sam model po obu stronach.
  - Brief nie mówi, jaki model ma recenzent kodu w CI ani recenzent designu.
  - Recenzent z tej samej rodziny modeli dzieli te same ślepe punkty, a temu decyzja miała zapobiegać.
- Alternatywa: Tabela „rola → dostawca/model” w adapterze, z regułą w rdzeniu „recenzent ≠ rodzina modelu autora”, sprawdzaną przez skrypt workflow. Recenzja kodu w CI przez Cursor CLI w trybie tylko do odczytu (`--mode=ask`) z modelem spoza Claude. Recenzje planu i briefu przez Grok Bota, który już działa jako osobny model.
- Koszt i kompromis: Drugi dostawca w CI to dodatkowy koszt i inny styl uwag. Rośnie ryzyko szumu, który trzeba ograniczyć checklistą.
- Źródło: https://cursor.com/docs/cli/github-actions

### 7. Kryteria sukcesu nie dają się rozstrzygnąć – Istotna
- Punkt briefu: Kryteria sukcesu (wszystkie cztery).
- Problem:
  - „Maksymalnie 3 rundy” to ten sam limit co bezpiecznik. Pętla zawsze kończy się w 3 rundach, również eskalacją, więc kryterium zawsze jest spełnione.
  - „Drugi projekt” nie ma nazwy ani terminu.
  - „Odsetek PR bez poprawek Pascala” nie ma definicji poprawki, progu ani próby.
  - Cel („minimalny udział Pascala”) nie jest mierzony wcale.
- Alternatywa: Kryteria z progiem i próbą, na przykład:
  - pilotażowa funkcja dochodzi do `zadania-utworzone` bez `plan-eskalacja`;
  - ≥ 70% z pierwszych 10 PR scalonych bez commitów i komentarzy-żądań zmian od Pascala;
  - czas Pascala na jedną funkcję ≤ X minut, liczony jako suma interakcji przy bramach z raportu orkiestratora;
  - drugi projekt wskazany z nazwy.
- Koszt i kompromis: Trzeba dziś wybrać progi, które mogą okazać się chybione. Można je skorygować po F0, ale z zapisanym powodem.
- Źródło: —

### 8. Typ pilota i recenzent designu nie pasują do siebie – Istotna
- Punkt briefu: Ograniczenia („Pilot Avero: aplikacja mobilna”), Decyzje („Recenzent designu… oparty na zrzutach z podglądu PR”), Odrzucone opcje („Dużo agentów od startu”).
- Problem:
  - Adapter opisuje Avero jako aplikację Next.js na Vercelu, a brief jako mobilną. Dla aplikacji natywnej nie ma podglądu PR na Vercelu, więc mechanizm zrzutów nie zadziała.
  - Podglądy na Vercelu są zwykle chronione (Deployment Protection), więc automat potrzebuje tokenu obejścia.
  - Czwarta rola od startu kłóci się z odrzuceniem „dużo agentów od startu”.
- Alternatywa: W F0/F1 deterministyczne zrzuty Playwrightem z podglądu Vercela (z `x-vercel-protection-bypass`) dołączane do PR, które ocenia Pascal. Model-recenzent designu dopiero po pilotażu, gdy będzie wiadomo, jakie błędy UI faktycznie przechodzą.
- Koszt i kompromis: Brak automatycznej oceny UI na starcie. W zamian powstaje jeden prosty krok CI zamiast roli z własnym skillem i checklistą.
- Źródło: https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/protection-bypass-automation

### 9. Kopia skilli na claude.ai jest ręczna i może wracać do sesji jako nieaktualna – Istotna
- Punkt briefu: „Repo jest jedynym źródłem prawdy dla skilli; konto claude.ai to kopia synchronizowana po każdej zmianie w repo.”
- Problem:
  - Prywatne konto claude.ai nie ma API do wgrywania skilli. Wgrywa się ręcznie ZIP-y, więc „synchronizacja po każdej zmianie” to ręczna praca.
  - Claude Code zalogowany subskrypcją pobiera skille z konta claude.ai (jednokierunkowo, co ok. 10 min). Ta sama nazwa może więc trafić do sesji z repo i z konta w różnych wersjach. Dotyczy to także Actions, jeśli działają na tokenie OAuth.
- Alternatywa:
  - na claude.ai trzymać tylko skille fazy czatu (np. `przygotuj-brief`);
  - ZIP-y generować w CI przy tagu rdzenia jako artefakt, a wgrywać ręcznie;
  - w `.claude/settings.json` projektów ustawić `syncClaudeAiSkills: false`, żeby role w repo widziały wyłącznie wersję z repo.
- Koszt i kompromis: Ręczny krok przy wydaniu i brak skilli z konta w sesjach projektowych. Znika za to ryzyko pracy na nieaktualnej wersji.
- Źródło: https://support.claude.com/en/articles/12512180-use-skills-in-claude ; https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview

### 10. Dwanaście etykiet stanu bez egzekwowania „dokładnie jednej” – Drobna
- Punkt briefu: Do zakwestionowania pkt 4, decyzja „Stan procesu w etykietach Linear”.
- Problem: Uwaga z briefu jest słuszna. Dodatkowo procedura wymaga od orkiestratora usuwania poprzedniej etykiety, czyli kolejnego bezpiecznika po stronie modelu.
- Alternatywa: Etykiety stanu jako jednokrotnego wyboru grupa etykiet `stan` w Linear. Linear sam nie pozwala nałożyć dwóch, a stan „dokładnie jedna” egzekwuje narzędzie. Na F0 tylko 5 etykiet bram (`brief`, `brief-decyzje`, `brief-zatwierdzony`, `plan-do-akceptacji`, `plan-zaakceptowany`) plus `proces-blad`. Pozostałe dodać w F1.
- Koszt i kompromis: Mniej szczegółowa widoczność etapów pośrednich w pilotażu. Zmiana typu grupy później dotyka istniejących zadań.
- Źródło: https://linear.app/changelog/2022-11-10-label-groups

## Pytania do decyzji użytkownika
1. Czy dzielimy projekt na fazy F0 (ręczny pilotaż) → F1 (automatyzacja) → F2 (osobne repozytorium rdzenia przy drugim projekcie)?
   - Propozycja: Tak. Do F2 rdzeń żyje w Avero w katalogu `rdzen/` z kontrolą CI „bez treści projektowych”. (dlaczego: unikamy budowania synchronizacji i automatów dla procesu, który po pilotażu i tak się zmieni)
   - Inne opcje: zostawić zakres w całości i zaakceptować ryzyko przeróbek; zrobić osobne repozytorium od razu, ale bez skryptu synchronizacji do F2.
2. Które bezpieczniki muszą działać w kodzie już w pierwszej wersji, a które tymczasowo pilnuje Grok Bot?
   - Propozycja: W kodzie od F1 działają licznik rund, sprawdzanie autora bramy i jedna etykieta stanu (grupa w Linear). Grok Bot zostaje interfejsem czatu i raportów, a uruchamianiem ról steruje workflow GitHub Actions. (dlaczego: inaczej decyzja „bezpieczniki egzekwuje kod” jest pustą deklaracją)
   - Inne opcje: Grok Bot jako pełny orkiestrator w F0–F1 z jawną listą bezpieczników „po stronie modelu” i terminem przeniesienia.
3. Czy orkiestrator dostaje osobną tożsamość w Linear (aplikacja OAuth z `actor=app` albo użytkownik-bot)?
   - Propozycja: Tak, aplikacja OAuth z `actor=app` oraz `CODEOWNERS` i ochrona `main` w GitHub. (dlaczego: bez tego bramy „tylko właściciel” nie da się technicznie sprawdzić)
   - Inne opcje: w F0 bramy potwierdzane wyłącznie w czacie, bez automatycznego przejścia.
4. Jak dystrybuować rdzeń w F2?
   - Propozycja: Copier (`copier update` w zaplanowanym workflow, który tworzy PR). Wersja zapisana w `.copier-answers.yml`. (dlaczego: daje tagi, wersję w projekcie, scalanie lokalnych zmian i działanie na Windows bez własnego kodu)
   - Inne opcje: `repo-file-sync-action` z plikami rdzenia tylko do odczytu i kontrolą sumy w CI; własny skrypt, jak w briefie.
5. Jak ma działać fallback na Cursora?
   - Propozycja: Cursor CLI jako drugi job w tym samym workflow GitHub Actions, z modelem Claude (`--model`), tym samym promptem, tymi samymi krokami PR i kontrolami CI. Zadania `trudność:wysoka` czekają w kolejce na limit Claude Code. (dlaczego: jedna droga wykonania daje porównywalne metryki i nie łamie zasady „wykonawca na Claude”)
   - Inne opcje: tylko kolejka bez Cursora; Cursor uruchamiany bezpośrednio, jak w briefie.
6. Jakie modele dostają role recenzentów?
   - Propozycja: Recenzja briefu i planu przez Grok Bota, recenzja kodu w CI przez Cursor CLI w `--mode=ask` z modelem spoza rodziny Claude. Mapowanie „rola → model” zapisane w adapterze i sprawdzane przez skrypt. (dlaczego: obecny adapter ma Opusa po obu stronach przy zadaniach trudnych)
   - Inne opcje: zostać przy Opusie jako recenzencie i usunąć decyzję o innym modelu z briefu.
7. Jakie progi przyjmujemy w kryteriach sukcesu?
   - Propozycja: pilot dochodzi do `zadania-utworzone` bez `plan-eskalacja`; ≥ 70% z pierwszych 10 PR scalonych bez commitów i żądań zmian od Pascala; czas Pascala na funkcję mierzony z raportów orkiestratora (próg ustalony po F0); drugi projekt wskazany z nazwy przed F2. (dlaczego: obecne kryteria są albo zawsze spełnione, albo nierozstrzygalne)
   - Inne opcje: same metryki bez progów w F0, progi dopiero od F1.
8. Jaki typ aplikacji jest pilotem i kiedy wchodzi recenzent designu?
   - Propozycja: Pilot to aplikacja web (Next.js na Vercelu, zgodnie z adapterem). W F0/F1 deterministyczne zrzuty Playwrightem z podglądu PR, a model-recenzent designu dopiero po pilotażu. (dlaczego: brief i adapter się różnią, a czwarta rola od startu kłóci się z odrzuceniem „dużo agentów od startu”)
   - Inne opcje: pilot mobilny, wtedy zrzuty z emulatora w CI (np. Expo/EAS) i inny mechanizm podglądu.
9. Jak traktujemy kopię skilli na claude.ai?
   - Propozycja: Na claude.ai tylko skille fazy czatu, ZIP-y generowane w CI przy tagu i wgrywane ręcznie, a w projektach `syncClaudeAiSkills: false`. (dlaczego: nie ma API do synchronizacji, a automatyczne pobieranie z konta może wprowadzić do sesji nieaktualne wersje)
   - Inne opcje: całkowita rezygnacja z kopii na claude.ai; ręczne wgrywanie wszystkich skilli po każdej zmianie.
