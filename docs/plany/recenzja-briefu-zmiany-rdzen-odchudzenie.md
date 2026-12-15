# Recenzja briefu: zmiany-rdzen-odchudzenie

> Etap E2, 2026-12-15. Zadanie `KRA-122`. Recenzent: świeża sesja Claude Code tylko do odczytu, skill `recenzja-briefu`. **Odstępstwo od adaptera:** `role_modele.recenzent_briefu` wskazuje `cursor-cli` / `grok-4.7` (inna rodzina niż autor). Cursor nie był dostępny w sesji orkiestratora, więc użyto wariantu zapasowego z `retro-f0.md` (f): świeża sesja `claude-code` tylko do odczytu. Recenzent jest z tej samej rodziny co autor briefu.

## Uwagi

### 1. Sześć etykiet stanu usuwa bramy właściciela – Blokująca
- Punkt briefu: „Etykiety stanu z 12 do 6: `brief` → `decyzje` → `plan` → `do-akceptacji` → `zadania-utworzone` + `blad`. Eskalacja = `do-akceptacji` z komentarzem K3.” oraz „bez bota […] znika główny powód weryfikacji »kto przestawił bramę«”.
- Problem: Zasada 5 w `docs/procedury/proces-planowania.md` opiera się na dwóch etykietach, które ustawia wyłącznie właściciel: `brief-zatwierdzony` i `plan-zaakceptowany`. Ich autora sprawdza `autorBramy` (T6, wynik pozytywny w retro F0). W nowym zestawie nie ma żadnej etykiety ustawianej przez człowieka. Nie wiadomo więc, co uruchamia E4 i E8 ani czego dotyczy sprawdzenie autora. Znikają też `plan-poprawki` i `plan-eskalacja`. Skoro eskalacja to `do-akceptacji` z K3, automat nie odróżni planu po recenzji od planu, którego pętla się nie zbiegła. Weryfikacja autora nie była potrzebna tylko z powodu Grok Bota. Etykiety w Linear mogą zmieniać także sesje agentów z narzędziami Linear oraz sam token aplikacji. Do tego T16 (grupa etykiet w Linear) i T6 są ukończone, a brief deklaruje, że te zadania „zostają bez zmian”.
- Alternatywa: Usunąć tylko etykiety pośrednie, które ustawia automat, a obie bramy człowieka zostawić. Przykładowy zestaw 8 etykiet: `brief`, `brief-decyzje`, `brief-zatwierdzony` (człowiek), `plan-w-toku`, `plan-do-akceptacji` (z K3 przy eskalacji, z polem „eskalacja: tak” w komentarzu), `plan-zaakceptowany` (człowiek), `zadania-utworzone`, `proces-blad`. `plan-poprawki` zastąpić komentarzem właściciela i powrotem do `plan-w-toku`, który ustawia właściciel. Dla takiej przejściowej zmiany sprawdzenie autora jest równie potrzebne jak dla bramy.
- Koszt i kompromis: 2 etykiety więcej niż w propozycji. Model bram i T6 zostają nietknięte. Potrzebna jest zmiana T16 (usunięcie 4 etykiet w Linear) i tabeli §3 procedury.

### 2. „Usunąć Grok Bota całkowicie” obejmuje role Managera Projektu i Doradcy – Blokująca
- Punkt briefu: „Usunąć Grok Bota z workflow (T25, część T20)” oraz otwarte pytanie z propozycją „całkowicie”.
- Problem: Według `docs/AGENCI.md` Grok Bot to także Manager Projektu i Doradca. Manager triażuje zgłoszenia, scala PR (`AGENTS.md` pkt 8), prowadzi migrację staging → produkcja (pkt 9), zdaje raport po każdym scaleniu i raport dzienny (pkt 10) oraz uruchamia poniedziałkowy audyt przepływu. Brief jest zakresowo ograniczony do pętli rdzenia, a propozycja „całkowicie” usuwa scalanie i migracje bez zastępstwa. Kryterium „czas Pascala ≤ 30 min” stanie się wtedy nieosiągalne, bo scalanie i migracje spadną na niego.
- Alternatywa: Grok Bot wypada tylko ze ścieżki wykonania pętli planowania i realizacji: komenda `nowy-brief` przez etykietę w Linear albo `workflow_dispatch`, bez roli w E1–E8. Role Managera i Doradcy zostają bez zmian. Ich ewentualne przeniesienie to osobny brief zmiany z procedurą „Zmiana składu agentów”.
- Koszt i kompromis: Jedna platforma więcej do utrzymania, ale bez luki w scalaniu i migracjach. T25 kurczy się do jednego zdania w procedurze („orkiestrator nie uczestniczy w E1–E8”).

### 3. Bez Cursora jako wykonawcy nikt w automacie nie zmieni workflowów – Blokująca
- Punkt briefu: „Jedna rodzina wykonawców (Claude […]). Usunąć T26 […]. Cursor zostaje wyłącznie jako recenzent”.
- Problem: Według `docs/AGENCI.md` (sekcja „Hooki w przebiegu Actions”) i założenia 5 planu aplikacja GitHub Claude nie zmienia `.github/workflows`. Dlatego T19–T24 i T26–T31 mają `Wykonawca: agent:cursor`. Po usunięciu Cursora jako wykonawcy ok. 10 z ~14 pozostałych zadań nie ma wykonawcy. Dotyczy to także silnika z „cienkimi workflowami”, które trzeba najpierw przepisać. Brief tego nie rozstrzyga.
- Alternatywa: Do wyboru: (a) zadania zmieniające `.github/workflows/` dostają wykonawcę „lokalna sesja Claude Code właściciela” (nowa wartość słownika, np. `agent:claude-lokalnie`). Ta sesja może commitować workflowy, a PR i tak idzie do Code Owners. (b) Cursor zostaje wykonawcą tylko dla zadań z workflowami, uruchamiany ręcznie, bez joba fallbacku z T26. Fallback limitu usunąć zgodnie z propozycją.
- Koszt i kompromis: Wariant (a) zużywa czas Pascala przy każdym zadaniu z workflowem (w F1 to większość zadań), wariant (b) zachowuje drugą rodzinę wykonawców, ale bez kodu fallbacku. W obu przypadkach T26 można usunąć.

### 4. Silnik pętli i `etap.yml` uogólniają logikę, która dziś istnieje raz – Istotna
- Punkt briefu: „Jeden silnik pętli […]. Powód: logika rund jest dziś pisana osobno dla planowania i realizacji” oraz `etap.yml` z walidacją i polecenie `nowy-etap`.
- Problem: Teza o podwójnej logice jest nieprawdziwa. `planowanie.yml` nie istnieje (T19–T23 otwarte). Rundy realizacji odbywają się wewnątrz sesji LLM (sesja główna → `wykonawca` → `reviewer` → `odbior`), a nie w kodzie: w `claude-code.yml` (160 linii) ani w `rdzen/skrypty/` nie ma logiki rund. Silnik, schemat `etap.yml`, kontrola schematu i generator to warstwa abstrakcji nad jedną przyszłą pętlą. Brief sam to zauważa w punktach 5 i 6 „Do zakwestionowania”. Znana praktyka „rule of three” mówi, żeby wydzielać wspólny mechanizm przy trzecim, a najwcześniej przy drugim realnym użyciu.
- Alternatywa: T23 buduje pętlę planowania jako moduł z parametrami (limit rund, sędzia, warunek wyjścia) w jednym pliku `rdzen/skrypty/petla.mjs` z testami. Moduł ma być zwykłą funkcją, a nie silnikiem konfiguracji. Wydzielić go dopiero wtedy, gdy powstanie druga pętla w kodzie (`projekt-ui` albo recenzja kodu w CI). `etap.yml` wprowadzić tylko dla etapu, który ma konsumenta w kodzie. `nowy-etap` zastąpić plikiem szablonu (jak w punkcie 6 „Do zakwestionowania”).
- Koszt i kompromis: Kryterium „logika rund w jednym module używanym przez planowanie i realizację” trzeba przeformułować, bo realizacja nie ma dziś rund w kodzie. Mniej pracy w F1. Ryzyko późniejszego refaktoru jest małe przy jednym module z testami.

### 5. Modele tylko w adapterze stoją w sprzeczności z usunięciem kopii – Istotna
- Punkt briefu: „Pliki agentów […] nie wpisują modeli na sztywno, tylko czytają je z adaptera” oraz punkt 9 „Do zakwestionowania”: rozważyć usunięcie manifestu i kontroli zgodności w F1.
- Problem: Subagent Claude Code bierze model z pola `model:` we frontmatterze pliku (`rdzen/agenci/wykonawca.md: model: sonnet`, `reviewer.md: model: opus`). Plik nie czyta konfiguracji w czasie działania. Jedyny sposób, żeby model pochodził z adaptera, to generowanie kopii z podstawieniem, czyli dokładnie to, co robią `rozloz.mjs` i `manifest.json`. Ten sam mechanizm podstawia `{{ zespol_klucz }}` i trzyma źródła w `rdzen/` neutralne (lista `zakazane_w_rdzeniu`). Usunięcie kopii łamie neutralność i uniemożliwia propozycję o modelach.
- Alternatywa: Zostawić `rozloz.mjs` i manifest. Dodać do mapy podstawień pole `model` z `role_modele` (np. `{{ model.wykonawca.srednia }}`) i usunąć zdania o modelach z treści promptów. Punkt 9 „Do zakwestionowania” zamknąć odpowiedzią „kopie zostają”. Uprościć można co najwyżej listę kopii, np. usunąć kopie procedur w `docs/`, jeśli nikt ich nie czyta poza repozytorium.
- Koszt i kompromis: Około 1200 linii skryptów zostaje. Za to jest jedno źródło prawdy o modelach i neutralność bez dodatkowej pracy.

### 6. Zapadka jakości blokuje każdą zmianę UI na Pascalu – Istotna
- Punkt briefu: „Zmiana ekranu względem złotego wzorca blokuje merge do akceptacji Pascala” oraz „Każdy błąd znaleziony w PR staje się testem”.
- Problem: (a) Złote ekrany to kilka wzorców stylu, a nie zrzuty referencyjne ekranów aplikacji. Porównanie pikseli nowego ekranu ze złotym wzorcem innego ekranu nic nie mierzy. Jeśli chodzi o regresję wizualną zrzutów ekranów aplikacji, to każda zamierzona zmiana UI trafi do Pascala. To przeczy celowi „Pascal nie ocenia każdego ekranu” i progowi 30 min. (b) Regułę „błąd → test” trudno sprawdzić w CI, bo CI nie wie, co było błędem znalezionym w PR.
- Alternatywa: (a) Regresja wizualna przez `expect(page).toHaveScreenshot()` z Playwrighta, który już jest w `devDependencies` (bez nowej zależności), na stałych trasach (`/ui-preview` i ekrany z T28). Aktualizację zrzutów referencyjnych w PR zatwierdza recenzent designu z raportem. Do Pascala trafia tylko PR, w którym recenzent designu ma uwagi, oraz przegląd przy kamieniu milowym. (b) Zasadę „poprawka po uwadze recenzenta ma test” sprawdza `odbior` według rubryki, a nie CI.
- Koszt i kompromis: Trzeba utrzymywać zrzuty referencyjne, które są wrażliwe na fonty i renderowanie, więc generuje się je zawsze w tym samym obrazie CI. Mniej blokad dla Pascala, a ocena tej części przesuwa się na model.
- Źródło: https://playwright.dev/docs/test-snapshots

### 7. Kryteria sukcesu: punkt odniesienia z próby jednoelementowej i brak miary wyniku – Istotna
- Punkt briefu: „odsetek PR scalonych bez poprawek Pascala nie niższy niż w F0” oraz „Liczba otwartych zadań […] spada z 26 do ok. 14”.
- Problem: W F0 wynik wynosi 1/1 (100%), a retro samo zastrzega, że próba jest jednoelementowa. „Nie niższy niż w F0” oznacza więc zero poprawek na 5 funkcjach. Takie kryterium jest praktycznie nieosiągalne albo zostanie zignorowane. Liczba zadań nie mierzy utrzymywalności: 14 zadań może dać więcej kodu niż 26, jeśli dochodzą silnik i schemat. Brakuje też miary jakości produktu (punkt 7 „Do zakwestionowania” jest trafny).
- Alternatywa: (1) Próg 70% PR bez poprawek liczony z 10 PR, zgodnie z istniejącym kryterium z `KRA-78`. (2) Miara utrzymania: łączna liczba linii w `rdzen/skrypty/` i `.github/workflows/` (dziś ok. 1199 + 631) nie rośnie o więcej niż X po wdrożeniu, licząc z silnikiem. (3) Miara wyniku: odsetek ekranów przyjętych przez Pascala przy kamieniu milowym bez poprawek oraz liczba poprawek UI na funkcję, z trendem w T31.
- Koszt i kompromis: T31 liczy dwie dodatkowe metryki, a pierwszy wynik jest dostępny dopiero po 10 PR. Kryteria stają się sprawdzalne.

### 8. Recenzent designu spoza rodziny Claude wymaga wejścia obrazowego, którego nikt nie sprawdził – Istotna
- Punkt briefu: „recenzent = jeden model spoza rodziny Claude” (T17) oraz „recenzent designu jako model. Wejście: zrzuty z T28 …”.
- Problem: Recenzja designu wymaga modelu z wizją, uruchamianego bez interfejsu w Actions w trybie tylko do odczytu. T10 sprawdza Cursor CLI (`--mode=ask`) wyłącznie na plikach tekstowych. Nie sprawdzono, czy Cursor CLI w trybie headless przekazuje modelowi pliki PNG ani czy `grok-4.7` lub `composer-2.5` je ocenia. Jeśli nie, reguła „jeden recenzent spoza Claude” nie obejmie najważniejszego nowego recenzenta.
- Alternatywa: Dopisać do T10 próbę: jedno wywołanie Cursor CLI ze zrzutem PNG i rubryką. Jeśli się nie uda, recenzentem designu jest świeża sesja Claude (Opus) tylko do odczytu, a w adapterze ta rola dostaje jawny wyjątek od reguły rodzin. Niezależność zapewnia wtedy świeży kontekst, rubryka i złote ekrany, a nie inna rodzina modelu.
- Koszt i kompromis: Jedno wywołanie testowe w T10. Wyjątek w regule adaptera jest drobnym odstępstwem od zasady „inna rodzina”.

### 9. Jeden plan dla cięć i nowych mechanizmów – Istotna
- Punkt briefu: cały zakres, w tym punkt 8 „Do zakwestionowania”.
- Problem: Cięcia (Grok Bot w E1–E8, T26, etykiety, odłożenie F2, tryb szybki) nie wymagają nowego kodu i od razu zmniejszają liczbę zadań. Silnik, `etap.yml`, `projekt-ui`, recenzent designu i pętla retro to nowa praca z niepewnymi elementami (uwagi 4, 6, 8). W jednym planie i jednej pętli recenzji cięcia czekają na rozstrzygnięcie najtrudniejszych części, a zadania `KRA-78` zostają w stanie „do zmiany” przez cały czas planowania.
- Alternatywa: Dwa briefy. Pierwszy (ten, zawężony) obejmuje cięcia i zmiany zadań `KRA-78` w trybie szybkim. Drugi to brief „mechanizmy jakości” (złote ekrany, twarde kontrole, recenzent designu, retro), pisany po decyzjach z uwag 4–8.
- Koszt i kompromis: Jeden cykl planowania więcej. Za to uproszczenie działa w ciągu dni, a nie tygodni, i drugi brief opiera się już na odchudzonym procesie.

### 10. Tryb szybki nie ma wyzwalacza ani ścieżki do E8 – Drobna
- Punkt briefu: „Tryb szybki […] dla funkcji z 1–2 zadaniami: recenzja briefu, plan w opisie zadania, bez pętli recenzji planu”.
- Problem: Liczbę zadań zna się dopiero po zaplanowaniu, więc nie wiadomo, kto i kiedy wybiera tryb. Parser E8 (T24, `zadania-z-planu.mjs`) czyta plik planu z gałęzi, a nie opis zadania. Plan w opisie zadania omija więc tworzenie zadań i słownik wykonawców.
- Alternatywa: Tryb wybiera właściciel w E3 etykietą `tryb:szybki` albo odpowiedzią na pytanie z K1. Plan nadal powstaje jako plik `plan-<nazwa>.md` według szablonu (parser E8 bez zmian), pomijana jest tylko pętla E6. Jeśli planista wygeneruje więcej niż 2 zadania, automat wraca do pełnego trybu.
- Koszt i kompromis: Plik planu powstaje także dla małych funkcji. Mechanizm E8 i walidacja zostają jedne.

## Pytania do decyzji użytkownika

1. Które etykiety stanu zostają?
   - Propozycja: 8 etykiet z zachowaniem obu bram właściciela (`brief-zatwierdzony`, `plan-zaakceptowany`) i sprawdzaniem autora (dlaczego: bez etykiet ustawianych przez człowieka nie ma bramy, a T6 i T16 są już ukończone).
   - Inne opcje: 6 etykiet z briefu, jeśli bramą ma być komentarz właściciela sprawdzany przez autora komentarza (wymaga przebudowy T6 i T18).
2. Czy Grok Bot znika całkowicie?
   - Propozycja: Nie. Znika tylko ze ścieżki E1–E8, a role Managera Projektu i Doradcy (scalanie, migracje, raporty, audyt) zostają (dlaczego: inaczej scalanie i migracje spadają na Pascala i przekraczają 30 min na funkcję).
   - Inne opcje: Całkowite usunięcie przez osobny brief zmiany składu z zastępstwem dla każdej z tych ról.
3. Kto wykonuje zadania zmieniające `.github/workflows/` po usunięciu Cursora jako wykonawcy?
   - Propozycja: Cursor zostaje wykonawcą tylko dla zadań z workflowami (uruchamiany ręcznie, bez joba fallbacku). T26 usunąć (dlaczego: aplikacja Claude nie może commitować workflowów, a większość zadań F1 je zmienia).
   - Inne opcje: Lokalna sesja Claude Code Pascala jako nowy wykonawca w słowniku.
4. Czy budować silnik pętli i `etap.yml` już w tym planie?
   - Propozycja: Nie. Pętla planowania powstaje jako jeden moduł z parametrami w T23, a silnik wydziela się przy drugiej pętli w kodzie. `nowy-etap` to plik szablonu (dlaczego: dziś rundy w kodzie nie istnieją ani razu, a co dopiero dwa razy).
   - Inne opcje: Silnik od razu, ale tylko dla nowych pętli (punkt 5 „Do zakwestionowania”).
5. Czy kopie generowane (`rozloz.mjs`, manifest) zostają w F1?
   - Propozycja: Zostają i dostają podstawienie modeli z `role_modele` (dlaczego: tylko tak pliki agentów mogą brać model z adaptera, a źródła pozostają neutralne).
   - Inne opcje: Usunąć kopie i zrezygnować z neutralności `rdzen/` do F2 (wtedy modele zostają w plikach agentów).
6. Jak działa zapadka wizualna?
   - Propozycja: `toHaveScreenshot` z Playwrighta na stałych trasach. Aktualizację zrzutów referencyjnych zatwierdza recenzent designu, a Pascal widzi tylko PR z uwagami recenzenta i przegląd przy kamieniu milowym (dlaczego: blokada każdej zmiany UI na Pascalu łamie próg 30 min).
   - Inne opcje: Blokada do Pascala tylko dla ekranów oznaczonych jako złote wzorce.
7. Jakie kryteria sukcesu zastępują porównanie z F0?
   - Propozycja: 70% PR bez poprawek z 10 PR, łączna liczba linii skryptów i workflowów rdzenia nie rośnie oraz odsetek ekranów przyjętych bez poprawek przy kamieniu milowym z trendem w T31 (dlaczego: F0 to próba 1/1, a liczba zadań nie mierzy prostoty ani jakości).
   - Inne opcje: Zostawić kryteria z briefu i dopisać tylko miarę wyniku z punktu 7 „Do zakwestionowania”.
8. Co robi recenzent designu, jeśli Cursor CLI nie przyjmie zrzutów?
   - Propozycja: Próba w T10. Przy porażce recenzentem jest świeża sesja Opus tylko do odczytu, z jawnym wyjątkiem w adapterze (dlaczego: recenzja designu bez wizji jest niewykonalna, a niezależność zapewniają świeży kontekst i rubryka).
   - Inne opcje: Odłożyć recenzenta designu do czasu, aż model spoza Claude z wizją będzie dostępny w puli.
9. Jeden plan czy dwa?
   - Propozycja: Dwa briefy: najpierw cięcia (ten brief, zawężony), potem „mechanizmy jakości” (dlaczego: cięcia nie wymagają kodu i nie powinny czekać na najtrudniejsze części).
   - Inne opcje: Jeden plan z kamieniem milowym M1 „same cięcia”, scalanym przed resztą.
10. Kto włącza tryb szybki?
    - Propozycja: Właściciel w E3 (`tryb:szybki`), plan nadal jako plik dla parsera E8, a przy więcej niż 2 zadaniach automat wraca do pełnego trybu (dlaczego: liczba zadań nie jest znana przed planowaniem, a E8 czyta plik).
    - Inne opcje: Planista decyduje sam po E5 i pomija E6, gdy plan ma 1–2 zadania.
