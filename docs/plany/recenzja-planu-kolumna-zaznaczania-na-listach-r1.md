# Recenzja planu: Kolumna zaznaczania na listach – runda 1

Status: DO POPRAWY

## Checklista
| Punkt | Wynik | Uwaga |
| --- | --- | --- |
| A1 ★ | spełniony | — |
| A2 ★ | spełniony | 3, 4 |
| A3 ★ | spełniony | — |
| A4 ★ | spełniony | — |
| B1 ★ | niespełniony | 1, 2 |
| B2 | spełniony | — |
| B3 ★ | spełniony | — |
| B4 ★ | spełniony | — |
| B5 | spełniony | — |
| C1 ★ | niespełniony | 1 |
| C2 | spełniony | — |
| C3 | spełniony | 2 |
| D1 | spełniony | — |
| D2 | spełniony | 5 |
| D3 ★ | spełniony | 6 |

## Uwagi z poprzedniej rundy (runda 2+)
| Nr | Status | Komentarz |
| --- | --- | --- |
| — | nie dotyczy | Runda 1, brak poprzedniej recenzji. |

## Nowe uwagi
### 1. Prototyp CSS nie obala wariantów uznanych za ryzykowne – Blokująca
- Punkt checklisty: C1 ★, B1 ★
- Miejsce w planie: „Ryzyka” (wiersz o zestawie wariantów Tailwind 4.3) oraz T1, kryterium „Test na wygenerowanym CSS”.
- Problem: Kompilacja `tailwindcss@4.3.5` z `compile` na `src/app/tailwind.css` (ten sam `@theme` z `--breakpoint-desktop: 761px` i `--*: initial`) pokazuje, że klasy z planu są poprawne i dają takie reguły:

  - `group-hover/row:opacity-100` → `@media (hover: hover)` oraz `:is(:where(.group\/row):hover …)`
  - `group-focus-visible/row:opacity-100` → `:is(:where(.group\/row):focus-visible …)` — fokus musi być na wierszu z `group/row`, czyli na `[data-row-id]`, które `provider.tsx` fokusuje przy J/K
  - `group-hover/head:opacity-100` → `@media (hover: hover)` oraz `:where(.group\/head):hover`
  - `group-has-focus-visible/head:opacity-100` → `:is(:where(.group\/head):has(:focus-visible) …)` — to jest poprawny skrót Tailwinda 4.3, nie literówka
  - `max-desktop:opacity-100` → `@media (width < 761px)`, bez napisu `max-width`
  - `pointer-coarse:opacity-100` → `@media (pointer: coarse)`
  - `any-pointer-coarse:opacity-100` → `@media (any-pointer: coarse)` (plan słusznie tego zakazuje)

  `group-has-[:focus-visible]/head:` też się kompiluje, do `:has(:is(:focus-visible))`, i przechodzi ESLint (nawias jest we wariancie, a `eslint-rules/tailwind-tokens.mjs` ocenia tylko utility). Skrót z planu jest właściwy. `has-focus-visible:` dokłada `:has(:focus-visible)` do elementu z tą klasą; kwadrat leży wewnątrz przycisku, więc nie widzi fokusu przycisku. `group-focus-visible/head:` wymaga `:focus-visible` na wierszu nagłówka, a Tab stoi na przycisku. Reguły wariantów stoją w arkuszu po `.opacity-0`, więc `pointer-coarse` i `max-desktop` wygrywają przy tej samej specyficzności.

  Kryterium tego nie sprawdza. Zdanie „selektory odwołują się do `group/row` i `group/head`” spełnia samo `group-hover/*`. Martwe `group-focus-visible/row` albo `group-has-focus-visible/head` nie obalają testu. Nawias „`max-width` poniżej 761 px” nie występuje w CSS 4.3.5, więc asercja na ten napis pada przy poprawnej klasie `max-desktop:`. `tests/class-conflicts.test.ts` też tego nie złapie: regex `classLike` wymaga dwukropka zaraz po `[a-z-]+`, a `group-hover/row:opacity-100` ma `/` przed dwukropkiem, więc klasa wypada z testu „każda klasa istnieje”. Test konfliktów porównuje utility tylko przy tym samym wariancie, więc `opacity-0` i `group-hover/row:opacity-100` się nie gryzą — i nie wykrywa wariantu, który Tailwind odrzuca.
- Czego oczekuje się od poprawki: Zostaw nazwy klas z opisu T1. W kryterium napisz, że każda klasa osobno spełnia `build([klasa]) !== build([])` (wzorzec z `tests/ui-classes.test.ts`) i że w CSS są fragmenty z listy powyżej, w tym `:where(.group\/row):focus-visible` bez `:focus-within`, `:where(.group\/head):has(:focus-visible)` gdy obowiązuje wariant (a) z uwagi 2, oraz `@media (width < 761px)` zamiast `max-width`. `provider.tsx` zostaje: `focus({ preventScroll: true })` w handlerze klawisza trafia w `:focus-visible` wiersza; odbiór J/K to sprawdza.

### 2. Kryterium T1 nie rozstrzyga fokusu klawiatury w nagłówku – Blokująca
- Punkt checklisty: B1 ★, C3
- Miejsce w planie: T1 „Opis” (klasa `group-has-focus-visible/head:opacity-100` „według założenia”), „Kryterium ukończenia” (nagłówek wymaga tylko `group-hover/head:opacity-100`; lista odbioru nie ma Tab) oraz „Decyzje do akceptacji” / „Otwarte pytania”, pytanie 1.
- Problem: Decyzja (a)/(b) jest zapisana jasno i da się ją potwierdzić. Kryterium ukończenia jej nie wiąże. Opis T1 każe dodać klasę fokusu nagłówka, a kryterium klas i odbiór na ekranie sprawdzają tylko najechanie na nagłówek. Agent może spełnić kryterium bez klasy z propozycji (a). Po wyborze (b) opis nadal każe tę klasę dodać. W nagłówku list z `selectable: true` jedynym elementem w kolejności Tab jest przycisk „zaznacz wszystkie” (`HeaderCell` nie jest przyciskiem), więc `:has(:focus-visible)` na `group/head` w praktyce oznacza fokus tego przycisku.
- Czego oczekuje się od poprawki: Zostaw propozycję (a) i warianty (a)/(b). Dla (a) dopisz do kryterium trzy warunki: klasa `group-has-focus-visible/head:opacity-100` przy braku zaznaczenia, reguła `:where(.group\/head):has(:focus-visible)` w teście CSS oraz krok odbioru „Tab na »zaznacz wszystkie« przy braku zaznaczenia pokazuje kwadrat; zejście z fokusu i ze wskaźnika chowa go”. Jednym zdaniem napisz, że wybór (b) skreśla te trzy warunki, a odbiór sprawdza wtedy tylko obrys z `plainBase` przy przezroczystym kwadracie.

### 3. `checkBox` jest wspólne z filtrem i kategoriami osoby – Istotna
- Punkt checklisty: A2 ★
- Miejsce w planie: T1 „Opis” („funkcja `checkBox` dostaje parametr widoczności”) i lista plików.
- Problem: `checkBox(on)` jest też w `src/components/collection/toolbar.tsx` (opcje filtra) i `src/components/person-categories.tsx` (lista kategorii osoby). Brief obejmuje tylko tabelę kolekcji. Plan nie mówi, że nowy parametr jest opcjonalny i że brak argumentu zostawia dzisiejsze klasy, bez `opacity-0`. Obowiązkowy parametr wywala `pnpm typecheck` w tych plikach; „naprawa” typu przez podanie widoczności wiersza ukryłaby pola poza listą.
- Czego oczekuje się od poprawki: W opisie i kryterium T1 zapisz, że drugi argument jest opcjonalny, a wywołanie `checkBox(on)` bez niego zwraca obecny zestaw klas. `toolbar.tsx` i `person-categories.tsx` nie wchodzą do plików zadania i nie dostają `opacity-0`. Kryterium: te dwa pliki bez zmian względem `main`.

### 4. Pytanie o szkic dotyczy plików, których nie ma na gałęzi – Istotna
- Punkt checklisty: A2 ★
- Miejsce w planie: „Założenia” (akapit o szkicu w `table.tsx` i `docs/status/KRA-75.md`) oraz „Otwarte pytania”, pytanie 2.
- Problem: Gałąź `plan/kolumna-zaznaczania-na-listach` względem `origin/main` zawiera tylko pliki w `docs/plany/`. `docs/status/KRA-75.md` nie istnieje. `src/components/collection/table.tsx` jest taki jak na `main`: brak `opacity-0`, `group/head` i `group-focus-within`. Nie ma szkicu do czytania ani do odrzucenia. Prośba, żeby orkiestrator po zgodzie właściciela wyrzucił te pliki z gałęzi planowania, dotyczy stanu repozytorium, którego nie ma. Decyzja 1 (start z `origin/main`, stan w `docs/status/KRA-<nr>.md`) i tak tego nie wymaga.
- Czego oczekuje się od poprawki: Skreśl pytanie 2 i akapit założenia o szkicu. Zostaw zdanie, że wykonawca bierze `origin/main`, a do PR wchodzi `docs/status/KRA-<nr>.md` nowego zadania, nie `KRA-75.md`.

### 5. Zdanie o zrzutach pomija telefon i wskaźnik dotykowy – Drobna
- Punkt checklisty: D2
- Miejsce w planie: T1, kryterium, zdanie „Zrzuty, jasny i ciemny, są w PR”.
- Problem: Punkty odbioru powyżej tego zdania obejmują szerokość <761 px i emulację `pointer: coarse`. Samo zdanie o zrzutach wymienia tylko motyw. Szablon `.github/pull_request_template.md` wymaga zrzutów jasny, ciemny i telefon. Decyzja 3 wymaga obu warunków dotykowych.
- Czego oczekuje się od poprawki: Dopisz, że w PR są zrzuty motywu jasnego i ciemnego także przy szerokości <761 px oraz przy emulacji `pointer: coarse` na szerokości ≥761 px.

### 6. Odbiór wskazuje nieistniejący plik `launch.json` – Drobna
- Punkt checklisty: D3 ★
- Miejsce w planie: „Założenia”, zdanie o koncie do odbioru (`.claude/launch.json`, `pnpm dev`, port 3000).
- Problem: W repozytorium nie ma `.claude/launch.json`. `package.json` ma `"dev": "next dev"`, czyli port 3000. Decyzja 3 i brief mówią o logowaniu właściciela w panelu przeglądarki, bez tego pliku.
- Czego oczekuje się od poprawki: Zostaw `pnpm dev` na porcie 3000 i logowanie właściciela w panelu przeglądarki. Usuń `.claude/launch.json`.
