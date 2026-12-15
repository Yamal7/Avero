# Brief zmiany: Odchudzenie rdzenia workflow AI i mechanizmy jakości

Data: 2026-12-15 · Projekt: rdzeń workflow AI (pilot: Avero, repo `Yamal7/avero`) · Typ: zmiana
Zadanie Linear: `KRA-122` · Plik w repo: `docs/plany/brief-zmiany-rdzen-odchudzenie.md`
Odnosi się do: `KRA-78` (brief), `docs/plany/plan-rdzen-workflow.md`, `docs/plany/retro-f0.md`
Wersja: 1 (E1, kopia opisu zadania Linear z 2026-12-15)

## Cel

Uprościć rdzeń workflow tak, żeby jedna osoba mogła go utrzymać, przy tej samej albo lepszej skuteczności. Równocześnie dodać mechanizmy, które pchają agentów do najlepszych wyników, a nie do przeciętnych, i pozwalają workflow poprawiać się z wersji na wersję. Zasada (za Karpathym): mniej złożony workflow, który działa tak samo albo lepiej, to sukces.

## Użytkownicy i kontekst użycia

Pascal, solo inżynier. Pracuje z AI po pracy i w wolnych chwilach, często na telefonie. Agenci pracują sami, a Pascal wchodzi przy bramach i scaleniu PR. Wąskim gardłem jest jego uwaga, nie przepustowość agentów.

## Zakres

- W zakresie: zmiany w otwartych zadaniach `KRA-78` (T10–T39), w procedurach planowania i realizacji, w skillach recenzji i w katalogu etapów; nowe zadania jakościowe.
- Poza zakresem: konkretne funkcje Avero; ukończone zadania T1–T9, T12–T14, T16 (zostają bez zmian).

## Decyzje

- [Ustalone] Cel pętli to nie tylko automatyzacja. Każda kolejna wersja ma być lepsza od poprzedniej, a produkt końcowy na topowym poziomie.
- [Ustalone] Pętle mają działać automatycznie od planu do końca.
- [Ustalone] Role w pętli kodującej (planista, wykonawca, recenzent) zostają rozdzielone, każda w świeżym kontekście. Powód: recenzent w kontekście autora ocenia własną pracę i przytakuje.
- [Ustalone] Recenzent designu zostaje. Cel: interfejsy topowej jakości, a nie przeciętne. Pascal nie ma czasu oceniać każdego ekranu co kilka minut.
- [Ustalone] Recenzje mają wyłapywać przytakiwanie i proponować lepsze rozwiązania (bez zmian względem `KRA-78`).
- [Propozycja AI] Usunąć Grok Bota z workflow (T25, część T20). Komenda przez etykietę w Linear albo `workflow_dispatch`. Powód: retro F0 zaleca prowadzenie pętli skryptem w Actions; bez bota działającego na koncie Pascala znika główny powód weryfikacji „kto przestawił bramę”.
- [Propozycja AI] Jedna rodzina wykonawców (Claude: sonnet albo opus według trudności, jak dziś). Usunąć T26 (Cursor jako wykonawca i fallback). Po wyczerpaniu limitu zadania czekają w kolejce. Cursor zostaje wyłącznie jako recenzent z innej rodziny modeli.
- [Propozycja AI] T17 zredukować do dwóch reguł w adapterze: autor = Claude według trudności, recenzent = jeden model spoza rodziny Claude. Bez tabeli rola × trudność z 7 kontrolami. Włączyć do T18.
- [Propozycja AI] Etykiety stanu z 12 do 6: `brief` → `decyzje` → `plan` → `do-akceptacji` → `zadania-utworzone` + `blad`. Eskalacja = `do-akceptacji` z komentarzem K3. Realizuje punkt 4 „Do zakwestionowania” z `KRA-78`.
- [Propozycja AI] Połączyć T19, T20 i T22 w jedno zadanie: szkielet `planowanie.yml`, E1, E4/E7.
- [Propozycja AI] Odłożyć fazę F2 (T33–T39) do czasu, aż powstanie realny drugi projekt. Kryterium „drugi projekt po zmianie wyłącznie adaptera” zostaje, realizowane wtedy.
- [Propozycja AI] Tryb szybki w procedurze planowania dla funkcji z 1–2 zadaniami: recenzja briefu, plan w opisie zadania, bez pętli recenzji planu. Pełny cykl dla większych funkcji. Powód: pilot F0 przeprowadził jednozadaniową funkcję przez 8 etapów i 12 etykiet.
- [Propozycja AI] Nowe zadanie: recenzent designu jako model (zamiast „po pilotażu” w katalogu etapów). Wejście: zrzuty z T28, rubryka, 5–10 złotych ekranów Precision UI zatwierdzonych przez Pascala, twarde kontrole (tylko tokeny, skala 4 px, kontrast, stany: pusty, błąd, ładowanie). Pascal ocenia całe przepływy przy kamieniach milowych, przez galerię zrzutów w PR.
- [Propozycja AI] Nowe zadanie: zapadka jakości w CI. Każdy błąd znaleziony w PR staje się testem. Zmiana ekranu względem złotego wzorca blokuje merge do akceptacji Pascala.
- [Propozycja AI] Nowe zadanie: pętla samodoskonalenia. Dziennik prób przy każdym zadaniu (próba, commit, wynik CI, status keep/discard/crash, przyczyna: pomysł / wykonanie / środowisko). Po scaleniu funkcji agent robi szkic retro (poprawki Pascala, powtarzające się uwagi recenzentów) i otwiera PR ze zmianami w skillach i rubrykach. Scala tylko Pascal.
- [Propozycja AI] Zmiany w skillach `recenzja-planu` i recenzji kodu: obowiązkowe „2 alternatywy i najlepsze rozwiązanie w tej kategorii” oraz kryterium prostoty (mniej kodu przy tym samym efekcie = plus).
- [Propozycja AI] Jeden silnik pętli zamiast osobnej logiki w każdym workflow: autor → sędzia → poprawki → maks. N rund → eskalacja. Każdy etap to konfiguracja: wejście, skille, narzędzia, rubryka, kontrole CI, warunek wyjścia, limit rund. Powód: logika rund jest dziś pisana osobno dla planowania i realizacji; jeden mechanizm to mniej kodu i łatwiejsze ulepszanie.
- [Propozycja AI] Każdy etap ma własny plik `rdzen/etapy/<nazwa>/etap.yml` (zastępuje tabelę w `rdzen/etapy/katalog.md`) z jego zestawem, np. `recenzja-designu: skille [precision-ui, heurystyki-ux], narzędzia [playwright, axe], rubryka rubryka-ui.md, wzorce zlote-ekrany/`. Dodanie skilla, narzędzia lub biblioteki UX/UI do pętli = zmiana jednej linii w PR, sprawdzonej kontrolą „Rdzeń”. Powód: dziś skille trafiają do agentów pośrednio przez `AGENTS.md`, co jest rozproszone i grozi konfliktami.
- [Propozycja AI] Modele ról tylko w adapterze (`role_modele`). Pliki agentów (`rdzen/agenci/wykonawca.md`, `reviewer.md`, `odbior.md`) nie wpisują modeli na sztywno, tylko czytają je z adaptera. Powód: dziś są dwa źródła prawdy (np. `reviewer.md`: Opus na sztywno).
- [Propozycja AI] Nowy opcjonalny etap `projekt-ui` w katalogu etapów, przed `implementacja`, włączany przez ścieżkę zadania z UI. Agent projektuje ekran lub przepływ, recenzent designu porównuje projekt z rubryką i złotymi ekranami, dopiero potem implementacja. Powód: dziś istnieje tylko recenzja designu po implementacji, bez pętli projektowania.
- [Propozycja AI] Docelowa struktura rdzenia (wersja odchudzona), budowana już w F1 wewnątrz Avero w `rdzen/`, w tym samym układzie, w jakim w F2 trafi do osobnego repozytorium. F2 sprowadza się wtedy do przeniesienia katalogu i dodania Copiera, bez przebudowy (zgodne z D1-A).

```
rdzen/
├── silnik/          ← pętla, sędzia, stan, dziennik prób, kontrole + testy
├── etapy/
│   ├── implementacja/etap.yml
│   ├── recenzja-kodu/{etap.yml, rubryka.md}
│   └── recenzja-designu/{etap.yml, rubryka.md}
├── role/            ← prompty agentów, bez modeli
├── skille/          ← planowanie, jakość, zewnętrzne (przypięte, ze źródłem)
├── procedury/       ← planowanie.md, realizacja.md
└── workflowy/       ← cienkie, tylko wołają silnik

<projekt>/
├── rdzen.adapter.json   ← m.in. pole `sciezki` (ścieżki zadań złożone z etapów z puli)
└── projekt/{skille/, wzorce/}
```

- [Propozycja AI] Zasady utrzymania struktury: (1) katalog powstaje razem z pierwszym plikiem, bez pustych katalogów na zapas; (2) limit rozmiaru silnika ok. 600–800 linii z testami; przekroczenie = sygnał, że logika etapu przecieka do silnika zamiast do konfiguracji; (3) rubryka leży obok konfiguracji swojego etapu, a nie w osobnym katalogu; (4) `projekt/etapy/` i `projekt/sedziowie/` powstają dopiero przy pierwszej realnej potrzebie.
- [Propozycja AI] Polecenie `nowy-etap <nazwa>` w silniku tworzy katalog etapu z szablonem `etap.yml`. Docelowa struktura opisana w README rdzenia i w `AGENTS.md`, żeby agenci tworzyli pliki we właściwych miejscach. Powód: Pascal nie musi pamiętać układu katalogów.

## Ograniczenia

- Narzędzia jak w `KRA-78`, bez Grok Bota w ścieżce wykonania.
- Zmiany rdzenia przechodzą przez CI i kontrolę „Rdzeń”.
- Zmiany zadań `KRA-78` dopiero po akceptacji tego briefu i planu.

## Kryteria sukcesu

- Liczba otwartych zadań infrastruktury `KRA-78` spada z 26 do ok. 14; dochodzą maksymalnie 3 zadania jakościowe.
- Na pierwszych 5 funkcjach po zmianie: odsetek PR scalonych bez poprawek Pascala nie niższy niż w F0, czas Pascala na funkcję ≤ 30 min (próg z retro F0).
- Każdy PR z UI ma galerię zrzutów i raport recenzenta designu.
- Po każdej scalonej funkcji powstaje szkic retro; co najmniej jedna zmiana skilla lub rubryki na 3 funkcje.
- Dodanie nowego skilla lub narzędzia do istniejącego etapu nie wymaga zmian w żadnym pliku workflow (`.github/workflows/`), tylko w konfiguracji etapu.
- Logika rund jest w jednym module silnika pętli, używanym przez planowanie i realizację.
- Kontrola „Rdzeń” sprawdza każdy `etap.yml`: wymagane pola (skille, narzędzia, sędzia, warunek wyjścia, limit rund), istnienie wskazanych plików (rubryka, skille) i położenie w `rdzen/etapy/<nazwa>/`. Błąd podaje w PR, czego brakuje i gdzie.
- Silnik pętli z testami mieści się w limicie rozmiaru.

## Odrzucone opcje

- Połączenie planisty, wykonawcy i recenzenta w jednego agenta: utrata niezależnej oceny i większe przytakiwanie.
- Usunięcie recenzji planu w całości: w F0 runda 1 złapała realne błędy (media query, współdzielony `checkBox`).
- Usunięcie recenzenta designu: UI zszedłby do przeciętnej, a ocena każdego ekranu przez Pascala jest niewykonalna czasowo.

## Do zakwestionowania

1. **Kolejka zamiast fallbacku Cursora** może spowolnić pracę przy częstym wyczerpywaniu limitu. Alternatywa: zmierzyć w T31, jak często limit realnie blokuje zadania, zanim fallback zostanie usunięty na stałe.
2. **Recenzent designu bez wzorców** sam ocenia według średniej. Alternatywa: najpierw złote ekrany i rubryka, dopiero potem włączenie recenzenta w pętli.
3. **Pętla samodoskonalenia** może rozdmuchać skille o jednorazowe przypadki. Alternatywa: do skilli trafia tylko wzorzec powtórzony 2–3 razy.
4. **Rubryka recenzji** może stać się celem samym w sobie (prawo Goodharta). Alternatywa: okresowo rozszerzać rubrykę, a ostateczną ocenę opierać na realnym użyciu Avero w terenie.
5. **Jeden silnik pętli** to przebudowa działającego `claude-code.yml` i planowanej pętli E5–E6. Alternatywa: wprowadzić silnik najpierw tylko w nowych pętlach (planowanie, `projekt-ui`), a realizację przenieść po pilocie F1.
6. **Odchudzenie kontra modułowy rdzeń dla wielu dziedzin.** Brief usuwa ok. 12 zadań, ale dokłada silnik pętli, schemat `etap.yml` z walidacją, polecenie `nowy-etap`, etap `projekt-ui`, recenzenta designu, zapadkę jakości i pętlę samodoskonalenia. Łączna złożoność może nie spaść. Elastyczność pod „różne dziedziny” jest projektowana bez drugiego projektu, który mógłby ją sprawdzić (F2 jest odłożone). Alternatywa: układ `rdzen/` modułowy, ale tylko w zakresie potrzebnym Avero; uogólnianie dopiero wtedy, gdy drugi projekt pokaże realne potrzeby. `nowy-etap` na start jako plik szablonu, bez polecenia.
7. **Kryteria sukcesu mierzą proces, nie topową jakość.** Galeria zrzutów, szkic retro i zmiana skilla dają się spełnić przy przeciętnym produkcie. Alternatywa: dodać miarę wyniku, np. odsetek ekranów przyjętych przez Pascala bez poprawek względem złotych wzorców, liczba błędów zgłoszonych z terenu na funkcję, oraz trend tych liczb z wersji na wersję. Bez tego nie da się sprawdzić, że każda wersja jest lepsza od poprzedniej.
8. **Kolejność wdrożenia.** Cięcia i nowe mechanizmy jakości w jednym planie sprawiają, że uproszczenie czeka na najtrudniejsze części. Alternatywa w trzech krokach: (1) same cięcia (Grok Bot, T26, etykiety, tryb szybki, odłożenie F2), bez nowego kodu; (2) złote ekrany i twarde kontrole; (3) recenzent designu jako model i pętla retro.
9. **Kopie plików rdzenia.** Brief pomija złożoność kopii: źródła w `rdzen/`, wygenerowane kopie w `.claude/` i `docs/`, spięte manifestem i kontrolą zgodności (dziś 52 pliki w `rdzen/`, ok. 1200 linii skryptów). Alternatywa: sprawdzić, czy w F1 kopie są potrzebne, skoro rdzeń żyje w tym samym repozytorium; jeśli nie, usunąć manifest i kontrolę zgodności do czasu F2.

_Punkty 6–9 dopisał orkiestrator 2026-12-15 na prośbę Pascala._

## Otwarte pytania

- Czy usunąć Grok Bota całkowicie, czy zostawić go tylko do raportowania stanu w czacie? · Propozycja: całkowicie (dlaczego: raport stanu da Linear i powiadomienia GitHub, a każda warstwa to dodatkowe utrzymanie).
- Co z T30 (ZIP-y skilli przy tagu, w toku)? · Propozycja: dokończyć w obecnym zakresie (dlaczego: zadanie jest w toku i wspiera skille fazy czatu na telefonie).
- Ile złotych ekranów na start? · Propozycja: 5, po jednym na typ (lista, karta rekordu, formularz, panel, ekran telefonu technika) (dlaczego: pokrywają główne wzorce Precision UI przy małym nakładzie).
