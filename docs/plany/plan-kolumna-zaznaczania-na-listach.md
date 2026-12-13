# Plan: Kolumna zaznaczania na listach

Brief: `docs/plany/brief-kolumna-zaznaczania-na-listach.md` (recenzja: `docs/plany/recenzja-briefu-kolumna-zaznaczania-na-listach.md`) · Wersja: 1 · Data: 2026-12-13

## Cel

Pole zaznaczania we wspólnej tabeli `src/components/collection/table.tsx` jest widoczne tylko wtedy, gdy jest potrzebne, jak w Linear. Zmiana obejmuje 6 list z `selectable: true` i wykonuje pkt 1 KRA-75, ale tego zadania nie zamyka.

## Założenia

- Implementacja to jeden PR w jednym zadaniu potomnym KRA-119, utworzonym w E8 (decyzja 1 z E3). Gałąź `kra-<nr>-kolumna-zaznaczania` od aktualnego `origin/main`, stan w `docs/status/KRA-<nr>.md`, w opisie PR `Closes KRA-<nr>` i zdanie o pkt 1 KRA-75 bez frazy `Closes KRA-75`.
- Na gałęzi planowania `plan/kolumna-zaznaczania-na-listach` są niezatwierdzone pliki: szkic w `src/components/collection/table.tsx` i `docs/status/KRA-75.md`. Szkic nie jest punktem wyjścia. Ustawia przezroczystość na przycisku, a nie na `checkBox`, używa `group-focus-within/row` zamiast `:focus-visible` wiersza i `focus-visible:` na przycisku z `tabIndex={-1}`. To rozmija się z decyzją 2. Wykonawca może go czytać jako odniesienie. Do PR nie trafia ani szkic, ani `docs/status/KRA-75.md` (decyzja 1). *(Założenie w trybie automatycznym.)*
- Wiersz z `[data-row-id]` jest tym samym elementem, który ma klasę `group/row` (`rowBase` w `src/components/table/table.tsx`). Na nim ustawia się fokus po J/K (`provider.tsx`, `focus()`) i przy kliknięciu (`onFocus`). Dlatego warunek „`:focus-visible` tego wiersza” to wariant `group-focus-visible/row:`. Po kliknięciu myszą przeglądarka nie nadaje `:focus-visible`, więc pole po zejściu wskaźnika znika, jak wymaga decyzja 2.
- Przycisk „zaznacz wszystkie” nie ma `tabIndex={-1}` i jest w kolejności Tab. Decyzja 2 tego nie opisuje. Przyjmuję, że pole nagłówka jest widoczne także przy `:focus-visible` swojego przycisku (`group-has-focus-visible/head:`), bo pierwotna decyzja briefu mówi o widoczności „przy fokusie klawiatury”, a `AGENTS.md` › UI wymaga stanu fokusu. Patrz „Otwarte pytania”, pyt. 1. *(Założenie w trybie automatycznym.)*
- Testy Vitest działają w Node, bez DOM. Logika widoczności jest sprawdzana na poziomie klas i wygenerowanego CSS (wzorzec `compile` z `tests/ui-classes.test.ts`). Samo zachowanie na ekranie sprawdza się wzrokowo w etapie `recenzja-designu`.
- Konto do odbioru na ekranie: właściciel loguje się na lokalne konto w panelu przeglądarki (`.claude/launch.json`, `pnpm dev`, port 3000). Plan nie zakłada konta testowego w danych startowych.
- Trudność: `średnia`. Wspólny komponent 6 list, ale bez uprawnień, danych i bazy. Wykonawca: Sonnet (`role_modele.wykonawca.srednia`).

## Ryzyka

| Ryzyko | Skutek | Odpowiedź w planie |
| --- | --- | --- |
| Najbardziej ryzykowne: zestaw wariantów Tailwind 4.3 na `checkBox` (`opacity-0` + `group-hover/row:`, `group-focus-visible/row:`, `group-hover/head:`, `max-desktop:`, `pointer-coarse:`) nie wygeneruje oczekiwanych reguł albo zderzy się z istniejącymi klasami | pole ukryte na dotyku albo przy J/K; test konfliktów klas albo ESLint tokenów pada | T1, krok 1: najpierw test na wygenerowanym CSS (`@media (hover: hover)`, `@media (pointer: coarse)`, `max-width` progu `desktop`, selektory `group/row`/`group/head`), dopiero potem zmiana komponentu |
| `disabled:opacity-50` i `transition-colors` z `plainBase` na przycisku zderzają się z nową przezroczystością | na pustej liście ukryte pole nagłówka pokazuje się w 50%; `transition-*` pada w `tests/class-conflicts.test.ts` | przezroczystość tylko na wewnętrznym `checkBox` (decyzja 2), bez `transition-opacity`; test sprawdza, że lista klas przycisku się nie zmienia |
| Brak odbioru na ekranie (listy za logowaniem) | regresja widoczna dopiero u użytkowników | etap `recenzja-designu` w T1: logowanie właściciela, 6 list × motyw jasny/ciemny × szerokość <761 px × emulacja `pointer: coarse` |
| Zamknięcie KRA-75 przez PR | KRA-75 (makiety + 3 punkty) zamknięte przedwcześnie | kryterium T1: opis PR bez `Closes KRA-75`, gałąź i stan pod numerem potomka |

## Pre-mortem

1. **Pole nie pokazuje się przy J/K, bo wariant celuje w zły element** (np. `focus-within` zamiast `:focus-visible` wiersza albo `focus-visible:` na przycisku z `tabIndex={-1}`). Odpowiedź: kryterium T1 nazywa wariant `group-focus-visible/row:`, test klas go wymaga, a odbiór na ekranie obejmuje J/K.
2. **Pole zostaje po kliknięciu myszą albo przy otwartej karcie**, bo warunek opiera się na `data-selected` (prawdziwe też dla `activeId`) albo na `selection.cursor`. Odpowiedź: kryterium T1 dopuszcza tylko `selection.selected.length > 0`, test sprawdza brak `data-selected`/`cursor` w warunku, odbiór obejmuje „klik → zejście wskaźnika → pole znika”.
3. **Na tablecie w poziomie pola są ukryte**, bo zostało samo `max-desktop:`, albo na laptopie z dotykiem są zawsze widoczne, bo użyto `any-pointer-coarse:`. Odpowiedź: test wymaga `pointer-coarse:` i zabrania `any-pointer-coarse`, odbiór robi emulację `pointer: coarse` na szerokości ≥761 px.
4. **PR odbija bramka opisu albo zamyka KRA-75.** Odpowiedź: kryterium T1 o treści opisu PR, `odbior` to sprawdza.
5. **Prawdziwy laptop z ekranem dotykowym i gładzikiem zachowa się inaczej, niż zakłada emulacja.** Akceptujemy, bo brief i recenzja (uwaga 3) wyłączają to urządzenie z odbioru, a zachowanie „jak laptop z gładzikiem” jest zamierzone.

## Kamienie milowe

1. M1 – Pole zaznaczania pojawia się tylko wtedy, gdy jest potrzebne, na 6 listach, w obu motywach, na komputerze, telefonie i ekranie dotykowym. Odbiór na ekranie u właściciela: T1.

## Zadania

### T1 – Widoczność pola zaznaczania we wspólnej tabeli list
- Opis: Krok 1 (prototyp ryzyka): test, który kompiluje `src/app/tailwind.css` z klasami widoczności i sprawdza wygenerowane reguły, zanim zmieni się komponent. Krok 2: w `src/components/collection/classes.ts` funkcja `checkBox` dostaje parametr widoczności. Wtedy wewnętrzny kwadrat ma `opacity-0` i warianty odsłaniające: dla wiersza `group-hover/row:opacity-100 group-focus-visible/row:opacity-100`, dla nagłówka `group-hover/head:opacity-100 group-has-focus-visible/head:opacity-100` (to drugie według założenia o fokusie nagłówka), a dla obu `max-desktop:opacity-100 pointer-coarse:opacity-100`. Gdy `selection.selected.length > 0`, kwadrat jest widoczny we wszystkich wierszach i w nagłówku, bez `opacity-0`. Krok 3: w `src/components/collection/table.tsx` `HeaderRow` dostaje `group/head` przy `selectable`. Przycisk zostaje przy `checkButton` (`plainBase`) bez zmian klas. Kolumna `select` (16 px) zostaje w siatce. Bez `transition-opacity`, bez `any-pointer-coarse:`, bez wartości dowolnych. Stan pracy w `docs/status/KRA-<nr>.md`.
- Pliki: `src/components/collection/classes.ts`, `src/components/collection/table.tsx`, `tests/collection-select-reveal.test.ts` (nowy; alternatywnie przypadki w `tests/ui-classes.test.ts`), `docs/status/KRA-<nr>.md` (nowy).
- Kryterium ukończenia:
  - Test na klasach przechodzi. Przy braku zaznaczenia klasy kwadratu wiersza zawierają `opacity-0`, `group-hover/row:opacity-100`, `group-focus-visible/row:opacity-100`, `max-desktop:opacity-100` i `pointer-coarse:opacity-100`. Klasy kwadratu nagłówka zawierają `group-hover/head:opacity-100`. Przy zaznaczeniu (`anyOn`) żaden kwadrat nie ma `opacity-0`. Żadna lista nie zawiera `transition-opacity` ani `any-pointer-coarse`. Lista klas przycisku (`checkButton`) jest identyczna jak na `main`.
  - Test na wygenerowanym CSS (`compile` z `tailwindcss`, jak w `tests/ui-classes.test.ts`) potwierdza: reguła najechania jest w `@media (hover: hover)`, jest reguła w `@media (pointer: coarse)`, jest reguła progu `desktop` (`max-width` poniżej 761 px), a selektory odwołują się do `group/row` i `group/head`.
  - Warunek „zawsze widoczne” zależy wyłącznie od `selection.selected.length > 0`, nie od `selected`/`data-selected` wiersza, `activeId` ani `selection.cursor`.
  - `tests/class-conflicts.test.ts` i ESLint (`eslint-rules/tailwind-tokens.mjs`) przechodzą. `pnpm verify:fast` w trakcie pracy, `pnpm verify` przed pushem, zielone, ostatnie linie w opisie PR.
  - Odbiór na ekranie (właściciel loguje się w panelu przeglądarki), na każdej z 6 list (Firmy, Osoby, Magazyn, Obiekty, Przeglądy, Zgłoszenia), w motywie jasnym i ciemnym:
    - szerokość ≥761 px z myszą: bez zaznaczenia pól nie widać; najechanie na wiersz pokazuje pole tylko tego wiersza; najechanie na nagłówek pokazuje „zaznacz wszystkie”;
    - J/K pokazuje pole wiersza kursora, a X zaznacza wiersz z widocznym polem;
    - po zaznaczeniu jednego wiersza pola są widoczne we wszystkich wierszach i w nagłówku;
    - kliknięcie wiersza myszą i zejście wskaźnika chowa pole;
    - kolumny nie przeskakują;
    - szerokość <761 px oraz emulacja `pointer: coarse` na ≥761 px: pola widać zawsze.

    Zrzuty, jasny i ciemny, są w PR.
  - Opis PR: tytuł `KRA-<nr> …`, `Closes KRA-<nr>` (zadanie potomne KRA-119), zdanie „Wykonuje pkt 1 KRA-75” bez frazy `Closes KRA-75`, tabela kryteriów według `.github/pull_request_template.md`. Bramka `scripts/pr-body-check.mjs` przechodzi.
- Weryfikacja: `pnpm verify:fast`; `pnpm verify`; CI „Aplikacja” i „Baza danych”; zrzuty z panelu przeglądarki.
- Ścieżka: implementacja → testy → recenzja-kodu → recenzja-designu → odbior → przeglad-wlasciciela
- Wykonawca: `agent:claude` · wspólnie z: `wykonawca:wlasciciel` (logowanie w panelu przeglądarki do odbioru na ekranie)
- Trudność: średnia
- Zależy od: —
- Sekwencyjne: nie (jedno zadanie). Zmienia wspólny komponent 6 list i `classes.ts`, więc nie może iść równolegle z innym zadaniem dotykającym `src/components/collection/` albo `src/components/table/`.

## Decyzje do akceptacji

- **Widoczność pola „zaznacz wszystkie” przy fokusie klawiatury (Tab).** Warianty:
  - (a) Widoczne przy `:focus-visible` swojego przycisku (`group-has-focus-visible/head:`). Fokus nie trafia w niewidoczny element, zgodnie z wymogiem stanu fokusu w `AGENTS.md` › UI. Kosztuje jedną klasę więcej.
  - (b) Tylko najechanie na nagłówek i `selected.length > 0`, dosłownie według decyzji 2. Tab trafia wtedy w niewidoczny przycisk; widać tylko obrys fokusu z `plainBase`.

  **Propozycja: (a)**. Łatwo ją cofnąć, bo to jedna klasa w jednym miejscu.
- Innych decyzji trudnych do odwrócenia plan nie wprowadza: zmiana dotyczy samych klas CSS w jednym komponencie i wycofuje ją jeden revert.

## Poza zakresem

- Pozostałe punkty KRA-75: grupowanie Firm po kategorii, warstwy na telefonie, wygląd zaznaczonego wiersza. Zamknięcie KRA-75.
- Działania na zaznaczonych wierszach.
- Zmiany w `docs/design/` i `design/` (makiety); wpis do makiet należy do czatu projektowego (KRA-75, „kod → projekt”).
- Osobna flaga obejmująca tylko 4 listy (odrzucona), ukrywanie kolumny zamiast przezroczystości (odrzucone), animacja pojawiania się (odrzucona).
- Blokowanie kliknięć w przezroczyste pole i stale widoczne „zaznacz wszystkie” (odkrywalność oceniana po wdrożeniu).
- Konto testowe w lokalnych danych startowych; sprawdzenie na prawdziwym laptopie z ekranem dotykowym i gładzikiem.
- Nowe zależności.

## Otwarte pytania

- Czy pole „zaznacz wszystkie” ma się pokazywać przy fokusie klawiatury (Tab) na swoim przycisku? · Przyjęte założenie: tak, `group-has-focus-visible/head:opacity-100` (dlaczego: przycisk jest w kolejności Tab, a pierwotna decyzja briefu mówi o widoczności „przy fokusie klawiatury”; bez tego fokus trafia w niewidoczne pole). Szczegóły w „Decyzje do akceptacji”.
- Co zrobić z niezatwierdzonym szkicem w `src/components/collection/table.tsx` i plikiem `docs/status/KRA-75.md` na gałęzi planowania? · Propozycja: nie przenosić ich do PR. Wykonawca zaczyna od `origin/main`, a orkiestrator po utworzeniu gałęzi zadania odrzuca szkic z gałęzi planowania, za zgodą właściciela (dlaczego: szkic rozmija się z decyzją 2, a plik stanu ma nosić numer zadania potomnego według decyzji 1).
