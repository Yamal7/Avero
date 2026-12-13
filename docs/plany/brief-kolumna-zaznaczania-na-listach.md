# Brief: Kolumna zaznaczania na listach (jak w Linear)

Data: 2026-12-13 · Projekt: Avero · Typ: zmiana · Zadanie: [KRA-119](https://linear.app/kranz/issue/KRA-119/brief-kolumna-zaznaczania-na-listach-jak-w-linear)

Brief zaakceptował właściciel 2026-12-13, w całości. Propozycje AI i odpowiedzi na otwarte pytania są przez to `[Ustalone]`.

## Cel

Pole zaznaczania na listach ma się pokazywać tylko wtedy, gdy jest potrzebne, jak w Linear. Dziś widać je cały czas, co zaśmieca listy. Wykonuje to decyzję właściciela z [KRA-75](https://linear.app/kranz/issue/KRA-75/listy-m04-kolumna-zaznaczania-grupowanie-po-kategorii-warstwy-na), punkt 1.

## Użytkownicy i kontekst użycia

Pracownicy biura firmy HVACR przeglądają listy: Firmy, Osoby, Magazyn, Obiekty, Przeglądy i Zgłoszenia. Na komputerze używają myszy i klawiatury (J/K, X, Shift+X), na telefonie i tablecie dotyku.

## Zakres

* W zakresie: widoczność pola zaznaczenia w wierszach i w nagłówku (pole „zaznacz wszystkie”) we wspólnej tabeli `src/components/collection/table.tsx`.
* Poza zakresem: pozostałe punkty [KRA-75](https://linear.app/kranz/issue/KRA-75/listy-m04-kolumna-zaznaczania-grupowanie-po-kategorii-warstwy-na) (grupowanie Firm po kategorii, warstwy na telefonie, wygląd zaznaczonego wiersza), działania na zaznaczonych wierszach, zmiany w `docs/design/` i makietach.

## Decyzje

* [Ustalone] Pole jest widoczne po najechaniu na wiersz i zawsze, gdy coś jest zaznaczone. Źródło: decyzja właściciela z 2026-11-28 w [KRA-75](https://linear.app/kranz/issue/KRA-75/listy-m04-kolumna-zaznaczania-grupowanie-po-kategorii-warstwy-na). **[Doprecyzowane w E3, decyzja 2, 2026-12-13 14:00 CET]:** obowiązuje treść decyzji 2 poniżej.
* [Ustalone] Na telefonie pole jest widoczne zawsze. Telefon nie ma najechania.
* [Świadoma decyzja] Zmiana obejmuje wszystkie 6 list z `selectable: true`, a nie tylko 4 z [KRA-75](https://linear.app/kranz/issue/KRA-75/listy-m04-kolumna-zaznaczania-grupowanie-po-kategorii-warstwy-na). Odrzucona alternatywa: osobna flaga, żeby objąć tylko 4 listy. [KRA-75](https://linear.app/kranz/issue/KRA-75/listy-m04-kolumna-zaznaczania-grupowanie-po-kategorii-warstwy-na) wymienia 4, bo tylko te istniały 2026-11-28.
* [Ustalone] Pole jest widoczne także przy kursorze J/K i przy fokusie klawiatury. Bez tego X zaznacza wiersz, którego pola nie widać. **[Doprecyzowane w E3, decyzja 2, 2026-12-13 14:00 CET]:** obowiązuje treść decyzji 2 poniżej.
* [Ustalone] Na ekranach dotykowych pole jest widoczne zawsze, także na tablecie szerszym niż 761 px. Te ekrany też nie mają najechania. **[Doprecyzowane w E3, decyzja 3, 2026-12-13 14:00 CET]:** obowiązuje treść decyzji 3 poniżej.
* [Ustalone] Pole „zaznacz wszystkie” pokazuje się po najechaniu na wiersz nagłówka. Nie jest widoczne stale, bo tak brzmi decyzja z [KRA-75](https://linear.app/kranz/issue/KRA-75/listy-m04-kolumna-zaznaczania-grupowanie-po-kategorii-warstwy-na), a odkrywalność ocenimy po wdrożeniu. **[Doprecyzowane w E3, decyzja 2, 2026-12-13 14:00 CET]:** obowiązuje treść decyzji 2 poniżej.
* [Ustalone] Kolumna o szerokości 16 px zostaje w układzie, a samo pole jest tylko przezroczyste. Dzięki temu układ nie przeskakuje. **[Doprecyzowane w E3, decyzja 2, 2026-12-13 14:00 CET]:** przezroczystość na wewnętrznym kwadracie (`checkBox`), bez `transition-opacity`.
* [Ustalone] Pole pojawia się bez animacji. Linear pokazuje je od razu, a animacja gryzie się z animacją kolorów przycisku.
* [Ustalone] PR nie zamyka [KRA-75](https://linear.app/kranz/issue/KRA-75/listy-m04-kolumna-zaznaczania-grupowanie-po-kategorii-warstwy-na), tylko się do niego odwołuje. [KRA-75](https://linear.app/kranz/issue/KRA-75/listy-m04-kolumna-zaznaczania-grupowanie-po-kategorii-warstwy-na) dotyczy też makiet i 3 innych punktów. **[Potwierdzone w E3, decyzja 1, 2026-12-13 14:00 CET]:** odwołanie do pkt 1 bez frazy `Closes KRA-75`.
* [Ustalone] Sprawdzenie na ekranie: właściciel loguje się na lokalne konto w panelu przeglądarki, a agent sprawdza 6 list w obu motywach i na telefonie. **[Doprecyzowane w E3, decyzja 3, 2026-12-13 14:00 CET]:** obowiązuje odbiór z decyzji 3 poniżej.
* [Zastąpione w E3] Praca idzie na gałęzi `kra-75-kolumna-zaznaczania` z aktualnego `origin/main`, a opis zmiany w `docs/status/KRA-75.md`. To brzmienie sprzed bramy E3. Obowiązuje decyzja 1 poniżej.

### Rozstrzygnięcia E3 (2026-12-13 14:00 CET)

Pascal zatwierdził w czacie wszystkie 3 propozycje z recenzji E2. Poniższe punkty zastępują albo doprecyzowują wcześniejsze zdania tej sekcji. Wcześniejsze zdania zostają jako historia.

* [Ustalone] Decyzja 1 (z E3, zastępuje wcześniejszy punkt o `kra-75-kolumna-zaznaczania`): numer gałęzi, pliku stanu i `Closes` w PR implementacji pochodzi z zadania potomnego utworzonego w E8 z rodzica [KRA-119](https://linear.app/kranz/issue/KRA-119/brief-kolumna-zaznaczania-na-listach-jak-w-linear) (`Closes KRA-<nr potomka>`, gałąź `kra-<nr>-kolumna-zaznaczania`, stan w `docs/status/KRA-<nr>.md`). W opisie PR odwołanie do pkt 1 [KRA-75](https://linear.app/kranz/issue/KRA-75/listy-m04-kolumna-zaznaczania-grupowanie-po-kategorii-warstwy-na) bez frazy `Closes KRA-75`, dzięki czemu [KRA-75](https://linear.app/kranz/issue/KRA-75/listy-m04-kolumna-zaznaczania-grupowanie-po-kategorii-warstwy-na) pozostaje otwarte.
* [Ustalone] Decyzja 2 (z E3, doprecyzowanie widoczności na desktopie): pole wiersza widać po najechaniu na ten wiersz (`group/row`), przy `:focus-visible` tego wiersza (J/K i fokus klawiatury) oraz we wszystkich wierszach i w nagłówku gdy `selection.selected.length > 0`; pole „zaznacz wszystkie” widać także po najechaniu na wiersz nagłówka; po kliknięciu myszą i zejściu wskaźnika pole znika; przezroczystość na wewnętrznym kwadracie (`checkBox`), bez `transition-opacity`.
* [Ustalone] Decyzja 3 (z E3, doprecyzowanie ekranów dotykowych): pola zawsze widoczne przy `max-desktop:` (<761 px) oraz `pointer-coarse:` (główny wskaźnik dotykowy), bez `any-pointer-coarse:`. Odbiór: 6 list, motyw jasny i ciemny, szerokość <761 px i emulacja `pointer: coarse`, z logowaniem właściciela w panelu przeglądarki.

## Ograniczenia

* Tylko tokeny i klasy z `src/app/tailwind.css`, bez wartości dowolnych. ESLint i `tests/class-conflicts.test.ts` muszą przechodzić.
* Plików w `docs/design/` i `design/` nie zmieniamy, to obszar czatu projektowego.
* Bez nowych zależności.
* Listy wymagają logowania, a lokalnie nie ma konta testowego.

## Kryteria sukcesu

* Na komputerze bez zaznaczenia pole jest niewidoczne. Pokazuje się po najechaniu, przy kursorze J/K i przy fokusie. **[Doprecyzowane w E3, decyzja 2]:** po najechaniu na ten wiersz (`group/row`) oraz przy `:focus-visible` tego wiersza; po kliknięciu myszą i zejściu wskaźnika pole znika.
* Gdy zaznaczony jest choćby jeden wiersz, pola widać we wszystkich wierszach i w nagłówku. **[Doprecyzowane w E3, decyzja 2]:** warunek to `selection.selected.length > 0`. Pole „zaznacz wszystkie” widać także po najechaniu na wiersz nagłówka. Przezroczystość na wewnętrznym kwadracie (`checkBox`), bez `transition-opacity`.
* Poniżej 761 px i na ekranie dotykowym pola widać zawsze. **[Doprecyzowane w E3, decyzja 3]:** `max-desktop:` (<761 px) oraz `pointer-coarse:`, bez `any-pointer-coarse:`.
* Układ kolumn nie przeskakuje.
* Działa w 6 listach, w motywie jasnym i ciemnym. **[Doprecyzowane w E3, decyzja 3]:** odbiór obejmuje też szerokość <761 px i emulację `pointer: coarse`, z logowaniem właściciela w panelu przeglądarki.
* `pnpm lint`, `pnpm typecheck` i `pnpm test` przechodzą. **[Dopisane w E3, uwaga 4 z E2]:** w trakcie pracy `pnpm verify:fast`, przed pushem `pnpm verify` (`docs/adapter-rdzenia.json`).

## Odrzucone opcje

* Osobna flaga, żeby objąć tylko 4 listy z [KRA-75](https://linear.app/kranz/issue/KRA-75/listy-m04-kolumna-zaznaczania-grupowanie-po-kategorii-warstwy-na). Właściciel wybrał wszystkie 6.
* Ukrywanie kolumny zamiast przezroczystości. Układ przeskakiwałby przy najechaniu.
* Animacja pojawiania się pola. Gryzie się z animacją kolorów przycisku i nie przechodzi testu konfliktów klas.

## Do zakwestionowania

* **Zamknięcie [KRA-75](https://linear.app/kranz/issue/KRA-75/listy-m04-kolumna-zaznaczania-grupowanie-po-kategorii-warstwy-na) przez PR.** Zadanie ma etykietę „kod → projekt” i obejmuje też makiety oraz 3 inne punkty. `Closes KRA-75` zamknęłoby je przedwcześnie. Rozstrzygnięte: PR tylko odwołuje się do [KRA-75](https://linear.app/kranz/issue/KRA-75/listy-m04-kolumna-zaznaczania-grupowanie-po-kategorii-warstwy-na).
* **Brak sprawdzenia na ekranie.** Sprawdzony był tylko wygenerowany CSS. Alternatywa: testowe konto w lokalnych danych startowych albo logowanie przez właściciela w panelu przeglądarki.
* **Niewidzialne pole da się kliknąć.** Na komputerze kliknięcie w pustą kolumnę zaznacza wiersz. Najechanie i tak je odsłania, więc ryzyko jest małe. Alternatywa: blokować kliknięcia, dopóki pole jest ukryte.
* **Odkrywalność zaznaczania.** Nowy użytkownik może nie wiedzieć, że wiersze da się zaznaczać. Alternatywa: zostawić pole „zaznacz wszystkie” zawsze widoczne w nagłówku.
* **Laptop z ekranem dotykowym.** Sprawdzane jest tylko główne urządzenie wskazujące. Na takim laptopie z gładzikiem pole pokaże się dopiero po najechaniu, co jest zamierzone, ale nikt tego nie sprawdził.

## Otwarte pytania

brak — wszystkie rozstrzygnięte przy akceptacji briefu (sekcja „Decyzje”).
