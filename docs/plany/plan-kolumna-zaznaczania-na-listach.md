# Plan: Kolumna zaznaczania na listach

Brief: `docs/plany/brief-kolumna-zaznaczania-na-listach.md` (recenzja: `docs/plany/recenzja-briefu-kolumna-zaznaczania-na-listach.md`) · Wersja: 2 · Data: 2026-12-13

## Cel

Pole zaznaczania we wspólnej tabeli `src/components/collection/table.tsx` jest widoczne tylko wtedy, gdy jest potrzebne, jak w Linear. Zmiana obejmuje 6 list z `selectable: true` i wykonuje pkt 1 KRA-75, ale tego zadania nie zamyka.

## Założenia

- Implementacja to jeden PR w jednym zadaniu potomnym KRA-119, utworzonym w E8 (decyzja 1 z E3). Wykonawca zaczyna od aktualnego `origin/main`, na gałęzi `kra-<nr>-kolumna-zaznaczania`. Do PR wchodzi `docs/status/KRA-<nr>.md` nowego zadania, nie `docs/status/KRA-75.md`. W opisie PR jest `Closes KRA-<nr>` i zdanie o pkt 1 KRA-75 bez frazy `Closes KRA-75`.
- Wiersz z `[data-row-id]` jest tym samym elementem, który ma klasę `group/row` (`rowBase` w `src/components/table/table.tsx`). Na nim ustawia się fokus po J/K (`provider.tsx`, `focus({ preventScroll: true })` w handlerze klawisza) i przy kliknięciu (`onFocus`). Dlatego warunek „`:focus-visible` tego wiersza” to wariant `group-focus-visible/row:`. Po kliknięciu myszą przeglądarka nie nadaje `:focus-visible`, więc pole po zejściu wskaźnika znika, jak wymaga decyzja 2. `provider.tsx` się nie zmienia.
- Przycisk „zaznacz wszystkie” nie ma `tabIndex={-1}`, więc jest w kolejności Tab. W nagłówku list z `selectable: true` to jedyny taki element (`HeaderCell` nie jest przyciskiem). Dlatego `:has(:focus-visible)` na `group/head` oznacza w praktyce fokus tego przycisku. Decyzja 2 tego przypadku nie opisuje. Przyjmuję, że pole nagłówka jest widoczne także przy fokusie klawiatury na tym przycisku (`group-has-focus-visible/head:`). Powód: pierwotna decyzja briefu mówi o widoczności „przy fokusie klawiatury”, a `AGENTS.md` › UI wymaga stanu fokusu. Patrz „Decyzje do akceptacji” i „Otwarte pytania”. *(Założenie w trybie automatycznym.)*
- `checkBox` z `src/components/collection/classes.ts` jest używane też w `src/components/collection/toolbar.tsx` (opcje filtra) i `src/components/person-categories.tsx` (kategorie osoby). Brief obejmuje tylko tabelę kolekcji, więc te miejsca zostają bez zmian.
- Testy Vitest działają w Node, bez DOM. Widoczność sprawdzamy na poziomie klas i wygenerowanego CSS (wzorzec `build`/`compile` z `tests/ui-classes.test.ts`). `tests/class-conflicts.test.ts` ma dwie luki: pomija klasy z `/` przed dwukropkiem (regex `classLike`) i nie wykrywa wariantów, które Tailwind odrzuca. Dlatego istnienie każdej klasy sprawdza nowy test. Samo zachowanie na ekranie sprawdza się wzrokowo w etapie `recenzja-designu`.
- Odbiór na ekranie: `pnpm dev` (`next dev`, port 3000), właściciel loguje się na lokalne konto w panelu przeglądarki. Plan nie zakłada konta testowego w danych startowych.
- Trudność: `średnia`. Wspólny komponent 6 list, ale bez uprawnień, danych i bazy. Wykonawca: Sonnet (`role_modele.wykonawca.srednia`).

## Ryzyka

| Ryzyko | Skutek | Odpowiedź w planie |
| --- | --- | --- |
| Najbardziej ryzykowne: któryś wariant Tailwind 4.3 na `checkBox` (`group-hover/row:`, `group-focus-visible/row:`, `group-hover/head:`, `group-has-focus-visible/head:`, `max-desktop:`, `pointer-coarse:`) nie generuje reguły albo generuje regułę na złym elemencie | pole ukryte na dotyku, przy J/K albo przy Tab; martwa klasa przechodzi niezauważona | T1, krok 1, zanim zmieni się komponent. Test sprawdza, że każda klasa osobno spełnia `build([klasa]) !== build([])`. Sprawdza też, że w CSS są konkretne fragmenty selektorów i `@media` (lista w kryterium T1) |
| `disabled:opacity-50` i `transition-colors` z `plainBase` na przycisku zderzają się z nową przezroczystością | na pustej liście ukryte pole nagłówka pokazuje się w 50%; `transition-*` pada w `tests/class-conflicts.test.ts` | przezroczystość tylko na wewnętrznym `checkBox` (decyzja 2), bez `transition-opacity`; test sprawdza, że lista klas przycisku się nie zmienia |
| Zmiana sygnatury `checkBox` psuje filtr i kategorie osoby | `pnpm typecheck` pada albo pola w filtrze i kategoriach znikają | drugi argument opcjonalny, `checkBox(on)` zwraca obecny zestaw klas; `toolbar.tsx` i `person-categories.tsx` bez zmian względem `main` |
| Brak odbioru na ekranie (listy za logowaniem) | regresja widoczna dopiero u użytkowników | etap `recenzja-designu` w T1: logowanie właściciela, 6 list × motyw jasny/ciemny × szerokość <761 px × emulacja `pointer: coarse` |
| Zamknięcie KRA-75 przez PR | KRA-75 (makiety + 3 punkty) zamknięte przedwcześnie | kryterium T1: opis PR bez `Closes KRA-75`, gałąź i stan pod numerem potomka |

## Pre-mortem

1. **Pole nie pokazuje się przy J/K albo przy Tab, bo wariant celuje w zły element.** Przykłady: `focus-within` zamiast `:focus-visible` wiersza, `has-focus-visible:` na kwadracie wewnątrz przycisku albo `group-focus-visible/head:` na wierszu nagłówka. Odpowiedź: kryterium T1 nazywa warianty i wymaga w CSS fragmentów `:where(.group\/row):focus-visible` (bez `:focus-within`) oraz `:where(.group\/head):has(:focus-visible)`. Odbiór obejmuje J/K i Tab.
2. **Pole zostaje po kliknięciu myszą albo przy otwartej karcie**, bo warunek opiera się na `data-selected` (prawdziwe też dla `activeId`) albo na `selection.cursor`. Odpowiedź: kryterium T1 dopuszcza tylko `selection.selected.length > 0`, odbiór obejmuje „klik → zejście wskaźnika → pole znika”.
3. **Na tablecie w poziomie pola są ukryte**, bo zostało samo `max-desktop:`, albo na laptopie z dotykiem są zawsze widoczne, bo użyto `any-pointer-coarse:`. Odpowiedź: test wymaga `@media (pointer: coarse)` i zabrania `any-pointer-coarse`, odbiór robi emulację `pointer: coarse` na szerokości ≥761 px.
4. **Filtr albo kategorie osoby tracą widoczne pola** przez zmianę `checkBox`. Odpowiedź: parametr opcjonalny, test `checkBox(on)` bez drugiego argumentu, `toolbar.tsx` i `person-categories.tsx` bez zmian.
5. **PR odbija bramka opisu albo zamyka KRA-75.** Odpowiedź: kryterium T1 o treści opisu PR, `odbior` to sprawdza.
6. **Prawdziwy laptop z ekranem dotykowym i gładzikiem zachowa się inaczej, niż zakłada emulacja.** Akceptujemy, bo brief i recenzja (uwaga 3) wyłączają to urządzenie z odbioru, a zachowanie „jak laptop z gładzikiem” jest zamierzone.

## Kamienie milowe

1. M1 – Pole zaznaczania pojawia się tylko wtedy, gdy jest potrzebne, na 6 listach, w obu motywach, na komputerze, telefonie i ekranie dotykowym. Odbiór na ekranie u właściciela: T1.

## Zadania

### T1 – Widoczność pola zaznaczania we wspólnej tabeli list
- Opis:
  - Krok 1 (prototyp ryzyka): test, który kompiluje `src/app/tailwind.css` z klasami widoczności i sprawdza wygenerowane reguły, zanim zmieni się komponent.
  - Krok 2: w `src/components/collection/classes.ts` funkcja `checkBox` dostaje **opcjonalny** drugi argument widoczności. Wywołanie `checkBox(on)` bez niego zwraca dzisiejszy zestaw klas, bez `opacity-0`. Z argumentem wewnętrzny kwadrat ma `opacity-0` i warianty odsłaniające:
    - wiersz: `group-hover/row:opacity-100 group-focus-visible/row:opacity-100`;
    - nagłówek: `group-hover/head:opacity-100 group-has-focus-visible/head:opacity-100` (to drugie przy wariancie (a) z „Decyzji do akceptacji”);
    - oba: `max-desktop:opacity-100 pointer-coarse:opacity-100`.

    Gdy `selection.selected.length > 0`, kwadrat jest widoczny we wszystkich wierszach i w nagłówku, bez `opacity-0`.
  - Krok 3: w `src/components/collection/table.tsx` `HeaderRow` dostaje `group/head` przy `selectable`. Wywołania `checkBox` w wierszu i nagłówku przekazują widoczność. Przycisk zostaje przy `checkButton` (`plainBase`) bez zmian klas. Kolumna `select` (16 px) zostaje w siatce.
  - Ograniczenia: bez `transition-opacity`, bez `any-pointer-coarse:`, bez wartości dowolnych. `src/components/collection/toolbar.tsx`, `src/components/person-categories.tsx` i `provider.tsx` się nie zmieniają. Stan pracy w `docs/status/KRA-<nr>.md`.
- Pliki: `src/components/collection/classes.ts`, `src/components/collection/table.tsx`, `tests/collection-select-reveal.test.ts` (nowy; alternatywnie przypadki w `tests/ui-classes.test.ts`), `docs/status/KRA-<nr>.md` (nowy).
- Kryterium ukończenia:
  - Test na klasach przechodzi:
    - Przy braku zaznaczenia klasy kwadratu wiersza zawierają `opacity-0`, `group-hover/row:opacity-100`, `group-focus-visible/row:opacity-100`, `max-desktop:opacity-100` i `pointer-coarse:opacity-100`.
    - Przy braku zaznaczenia klasy kwadratu nagłówka zawierają `opacity-0`, `group-hover/head:opacity-100`, `group-has-focus-visible/head:opacity-100`, `max-desktop:opacity-100` i `pointer-coarse:opacity-100`.
    - Przy zaznaczeniu (`anyOn`) żaden kwadrat nie ma `opacity-0`.
    - Żadna lista nie zawiera `transition-opacity` ani `any-pointer-coarse`.
    - Lista klas przycisku (`checkButton`) jest identyczna jak na `main`.
    - `checkBox(true)` i `checkBox(false)` bez drugiego argumentu zwracają te same klasy co na `main`.
  - Test na wygenerowanym CSS (wzorzec `build` z `tests/ui-classes.test.ts`). Każda z klas `opacity-0`, `group-hover/row:opacity-100`, `group-focus-visible/row:opacity-100`, `group-hover/head:opacity-100`, `group-has-focus-visible/head:opacity-100`, `max-desktop:opacity-100`, `pointer-coarse:opacity-100` osobno spełnia `build([klasa]) !== build([])`. W CSS są fragmenty:
    - `@media (hover: hover)` przy `:where(.group\/row):hover` i przy `:where(.group\/head):hover`;
    - `:where(.group\/row):focus-visible`, a reguła tej klasy nie zawiera `:focus-within`;
    - `:where(.group\/head):has(:focus-visible)`;
    - `@media (width < 761px)` dla `max-desktop:` (test nie szuka napisu `max-width`);
    - `@media (pointer: coarse)`, a w CSS całego zestawu nie ma `any-pointer`.
  - Warunek „zawsze widoczne” zależy wyłącznie od `selection.selected.length > 0`, nie od `selected`/`data-selected` wiersza, `activeId` ani `selection.cursor`.
  - `src/components/collection/toolbar.tsx` i `src/components/person-categories.tsx` są bez zmian względem `main` (`git diff origin/main -- <pliki>` pusty).
  - `tests/class-conflicts.test.ts` i ESLint (`eslint-rules/tailwind-tokens.mjs`) przechodzą. W trakcie pracy `pnpm verify:fast`, przed pushem `pnpm verify`. Oba zielone, ostatnie linie w opisie PR.
  - Odbiór na ekranie (`pnpm dev`, port 3000; właściciel loguje się w panelu przeglądarki), na każdej z 6 list (Firmy, Osoby, Magazyn, Obiekty, Przeglądy, Zgłoszenia), w motywie jasnym i ciemnym:
    - szerokość ≥761 px z myszą: bez zaznaczenia pól nie widać; najechanie na wiersz pokazuje pole tylko tego wiersza; najechanie na nagłówek pokazuje „zaznacz wszystkie”;
    - J/K pokazuje pole wiersza kursora, a X zaznacza wiersz z widocznym polem;
    - Tab na „zaznacz wszystkie” przy braku zaznaczenia pokazuje kwadrat; zejście z fokusu i ze wskaźnika chowa go;
    - po zaznaczeniu jednego wiersza pola są widoczne we wszystkich wierszach i w nagłówku;
    - kliknięcie wiersza myszą i zejście wskaźnika chowa pole;
    - kolumny nie przeskakują;
    - szerokość <761 px oraz emulacja `pointer: coarse` na ≥761 px: pola widać zawsze;
    - filtr na pasku narzędzi i kategorie osoby pokazują pola jak przed zmianą.

    W PR są zrzuty motywu jasnego i ciemnego w trzech warunkach: szerokość ≥761 px z myszą, szerokość <761 px oraz emulacja `pointer: coarse` na szerokości ≥761 px.
  - Wybór wariantu (b) w „Decyzjach do akceptacji” skreśla trzy warunki: klasę `group-has-focus-visible/head:opacity-100` w teście klas i CSS, fragment `:where(.group\/head):has(:focus-visible)` w teście CSS oraz krok odbioru z Tab. Odbiór sprawdza wtedy tylko obrys fokusu z `plainBase` przy przezroczystym kwadracie.
  - Opis PR:
    - tytuł `KRA-<nr> …`;
    - `Closes KRA-<nr>` (zadanie potomne KRA-119);
    - zdanie „Wykonuje pkt 1 KRA-75” bez frazy `Closes KRA-75`;
    - tabela kryteriów według `.github/pull_request_template.md`;
    - bramka `scripts/pr-body-check.mjs` przechodzi.
- Weryfikacja: `pnpm verify:fast`; `pnpm verify`; CI „Aplikacja” i „Baza danych”; zrzuty z panelu przeglądarki.
- Ścieżka: implementacja → testy → recenzja-kodu → recenzja-designu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:claude` · wspólnie z: `wykonawca:wlasciciel` (logowanie w panelu przeglądarki do odbioru na ekranie)
- Trudność: średnia
- Zależy od: —
- Sekwencyjne: nie (jedno zadanie). Zmienia wspólny komponent 6 list i `classes.ts`, więc nie może iść równolegle z innym zadaniem dotykającym `src/components/collection/` albo `src/components/table/`.

## Decyzje do akceptacji

- **Widoczność pola „zaznacz wszystkie” przy fokusie klawiatury (Tab).** Warianty:
  - (a) Widoczne przy `:focus-visible` swojego przycisku (`group-has-focus-visible/head:`). Fokus nie trafia w niewidoczny element, zgodnie z wymogiem stanu fokusu w `AGENTS.md` › UI. Kosztuje jedną klasę więcej i trzy warunki w kryterium T1.
  - (b) Tylko najechanie na nagłówek i `selected.length > 0`, dosłownie według decyzji 2. Tab trafia wtedy w niewidoczny przycisk; widać tylko obrys fokusu z `plainBase`. Skreśla trzy warunki z kryterium T1 (patrz ostatni punkt kryterium).

  **Propozycja: (a)**. Łatwo ją cofnąć, bo to jedna klasa w jednym miejscu.
- Innych decyzji trudnych do odwrócenia plan nie wprowadza: zmiana dotyczy samych klas CSS w jednym komponencie i wycofuje ją jeden revert.

## Poza zakresem

- Pozostałe punkty KRA-75: grupowanie Firm po kategorii, warstwy na telefonie, wygląd zaznaczonego wiersza. Zamknięcie KRA-75.
- Działania na zaznaczonych wierszach.
- Pola zaznaczania w filtrze paska narzędzi (`toolbar.tsx`) i w kategoriach osoby (`person-categories.tsx`).
- Zmiany w `docs/design/` i `design/` (makiety); wpis do makiet należy do czatu projektowego (KRA-75, „kod → projekt”).
- Osobna flaga obejmująca tylko 4 listy (odrzucona), ukrywanie kolumny zamiast przezroczystości (odrzucone), animacja pojawiania się (odrzucona).
- Blokowanie kliknięć w przezroczyste pole i stale widoczne „zaznacz wszystkie” (odkrywalność oceniana po wdrożeniu).
- Konto testowe w lokalnych danych startowych; sprawdzenie na prawdziwym laptopie z ekranem dotykowym i gładzikiem.
- Nowe zależności.

## Otwarte pytania

- Czy pole „zaznacz wszystkie” ma się pokazywać przy fokusie klawiatury (Tab) na swoim przycisku? · Przyjęte założenie: tak, `group-has-focus-visible/head:opacity-100`. Dlaczego: przycisk jest jedynym elementem nagłówka w kolejności Tab, a pierwotna decyzja briefu mówi o widoczności „przy fokusie klawiatury”; bez tego fokus trafia w niewidoczne pole. Szczegóły w „Decyzje do akceptacji”.

## Zmiany względem poprzedniej wersji (runda 2+)

| Uwaga recenzji | Jak rozwiązana |
| --- | --- |
| 1. Prototyp CSS nie obala wariantów uznanych za ryzykowne (blokująca) | Nazwy klas bez zmian. Kryterium T1: każda klasa osobno spełnia `build([klasa]) !== build([])`. W CSS wymagane fragmenty: `@media (hover: hover)` przy `group/row` i `group/head`, `:where(.group\/row):focus-visible` bez `:focus-within`, `:where(.group\/head):has(:focus-visible)`, `@media (width < 761px)` zamiast `max-width` oraz `@media (pointer: coarse)` bez `any-pointer`. Założenie o testach opisuje luki `tests/class-conflicts.test.ts`. Wiersz ryzyka i pre-mortem 1 zaktualizowane. `provider.tsx` bez zmian. |
| 2. Kryterium T1 nie rozstrzyga fokusu klawiatury w nagłówku (blokująca) | Propozycja (a) i warianty zostają. Kryterium T1 dla (a) ma trzy warunki: klasa `group-has-focus-visible/head:opacity-100` przy braku zaznaczenia, reguła `:where(.group\/head):has(:focus-visible)` w teście CSS i krok odbioru z Tab. Dopisane zdanie, że (b) skreśla te trzy warunki, a odbiór sprawdza wtedy tylko obrys z `plainBase`. Założenie mówi, że przycisk jest jedynym elementem nagłówka w kolejności Tab. |
| 3. `checkBox` jest wspólne z filtrem i kategoriami osoby (istotna) | Drugi argument jest opcjonalny, a `checkBox(on)` zwraca obecny zestaw klas (test). Kryterium: `toolbar.tsx` i `person-categories.tsx` są poza plikami zadania i bez zmian względem `main`. Dodane: założenie, wiersz ryzyka, pre-mortem 4, punkt odbioru i pozycja w „Poza zakresem”. |
| 4. Pytanie o szkic dotyczy plików, których nie ma na gałęzi (istotna) | Skreślone pytanie 2 i akapit założenia o szkicu. Zostało zdanie, że wykonawca bierze `origin/main`, a do PR wchodzi `docs/status/KRA-<nr>.md` nowego zadania, nie `KRA-75.md`. |
| 5. Zdanie o zrzutach pomija telefon i wskaźnik dotykowy (drobna) | Zrzuty motywu jasnego i ciemnego: ≥761 px z myszą, <761 px oraz emulacja `pointer: coarse` na ≥761 px. |
| 6. Odbiór wskazuje nieistniejący plik `launch.json` (drobna) | Usunięte `.claude/launch.json`. Zostało `pnpm dev` (`next dev`, port 3000) i logowanie właściciela w panelu przeglądarki. |
