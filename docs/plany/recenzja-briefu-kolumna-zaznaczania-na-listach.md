# Recenzja briefu: Kolumna zaznaczania na listach

Data: 2026-12-13 · Etap: E2 · Zadanie: [KRA-119](https://linear.app/kranz/issue/KRA-119/brief-kolumna-zaznaczania-na-listach-jak-w-linear)

Punkty „Do zakwestionowania” o sprawdzeniu na ekranie i o odkrywalności są słuszne i zostają przy obecnych decyzjach: logowanie właściciela w panelu przeglądarki oraz ocena pola „zaznacz wszystkie” po wdrożeniu. Punkt o kliknięciu w przezroczyste pole jest słuszny; przezroczystość zostaje (uwaga 2). Punkt o zamknięciu KRA-75 jest słuszny, a rozstrzygnięcie jest niepełne (uwaga 1). Punkt o laptopie z ekranem dotykowym jest słuszny i wymaga pytania 3.

## Uwagi

### 1. Gałąź `kra-75-…` zamyka zadanie, które ma zostać otwarte – Blokująca

- Punkt briefu: „[Ustalone] Praca idzie na gałęzi `kra-75-kolumna-zaznaczania` z aktualnego `origin/main`, a opis zmiany w `docs/status/KRA-75.md`.” oraz „PR nie zamyka KRA-75, tylko się do niego odwołuje.”
- Problem: Bramka opisu PR (`scripts/pr-body-check.mjs`) przepuszcza zmianę produktu tylko z frazą `Closes KRA-<nr>`. Wyjątek `Part of KRA-<nr>` działa wyłącznie razem z sekcją „## Etap 2 (D13)”. D13 dotyczy workflowu uruchamianego z `main`, a widoczność kolumny tego warunku nie spełnia. Szablon `.github/pull_request_template.md` zaczyna się od `Closes KRA-`. Gałąź `kra-75-…` i plik `docs/status/KRA-75.md` podają wykonawcy numer 75, więc domyślna ścieżka zamyka KRA-75. E8 procesu planowania tworzy zadanie potomne briefu KRA-119, z własnym numerem. KRA-75 ma zostać otwarte (etykieta „kod → projekt”, makiety i trzy inne punkty). Pliku `docs/status/KRA-75.md` w repozytorium nie ma; jeden plik stanu na zadanie zebrałby ten wycinek razem z punktami, które zostają w toku.
- Alternatywa: Brief zostawia numer gałęzi i pliku stanu zadaniu potomnemu z E8. PR ma `Closes KRA-<nr potomka>`, gałąź `kra-<nr>-kolumna-zaznaczania`, stan w `docs/status/KRA-<nr>.md`. W opisie jest zdanie, że zmiana wykonuje punkt 1 KRA-75, bez frazy `Closes KRA-75`.
- Koszt i kompromis: Odpada ustalona z góry nazwa `kra-75-kolumna-zaznaczania`. PR przechodzi bramkę opisu, a KRA-75 zostaje otwarte. Ścieżka `Part of` plus D13 jest tu niewłaściwym mechanizmem.
- Źródło: `scripts/pr-body-check.mjs`, `docs/procedury/proces-planowania.md` (E8), `docs/procedury/proces-realizacji.md` (reguła D13).

### 2. „Kursor J/K” i „zaznaczenie” wskazują w kodzie inny stan niż w briefie – Istotna

- Punkt briefu: „Pole jest widoczne po najechaniu na wiersz i zawsze, gdy coś jest zaznaczone.” „Pole jest widoczne także przy kursorze J/K i przy fokusie klawiatury.” Kryteria: pole „pokazuje się po najechaniu, przy kursorze J/K i przy fokusie”; przy choć jednym zaznaczonym wierszu pola widać we wszystkich wierszach i w nagłówku.
- Problem: J/K w `provider.tsx` ustawia `selection.cursor` i woła `focus()` na wierszu `[data-row-id]`. Ten sam kursor ustawia klik myszą (`onFocus` na wierszu) i zostaje, gdy fokus przejdzie na pasek. Przycisk pola ma `tabIndex={-1}`, więc fokus klawiatury jest na wierszu. Prop `selected` wiersza jest prawdziwy także dla wiersza otwartego w panelu (`activeId`), obok `selection.selected`. Plan oparty o `data-selected` albo o każdy niepusty `cursor` zostawi kwadrat po kliknięciu myszą i przy otwartej karcie. Plan oparty wyłącznie o `:hover` schowa pole przy J/K. Najechanie dotyczy pola tego wiersza. `HeaderRow` nie ma klasy `group`. Przycisk składa się z `plainBase`, które ma już `transition-colors` i `disabled:opacity-50`; druga klasa `opacity-*` na tym samym elemencie to inny wariant, więc test konfliktów klas jej nie wyłapie, a na pustej liście (przycisk nagłówka ma `disabled`) arkusz może podnieść „ukryte” pole do 50%. `transition-opacity` obok `transition-colors` ustawia tę samą właściwość `transition-property` i tego testu już nie przechodzi — odrzucenie animacji jest trafne.
- Alternatywa: Trzy warunki, każdy wystarcza. Najechanie na dany wiersz (`Row` ma już `group/row`). `:focus-visible` tego wiersza (J/K i fokus klawiatury). `selection.selected.length > 0` — wtedy pola wszystkich wierszy i pole nagłówka. Pole „zaznacz wszystkie” widać także po najechaniu na wiersz nagłówka. Przezroczystość na wewnętrznym kwadracie (`checkBox`), przycisk zostaje przy `plainBase`. Pojawienie się bez `transition-opacity`.
- Koszt i kompromis: Po przeniesieniu fokusu na pasek X nadal zaznacza wiersz kursora, a pole może być wtedy niewidoczne. To ten sam rząd wielkości co przyjęte ryzyko kliknięcia w przezroczyste pole. Na myszy najechanie poprzedza klik. `opacity: 0` zostawia przycisk w drzewie dostępności; `visibility: hidden` by go z niego wyjęło. Po kliknięciu myszą i zejściu wskaźnika pole znika.
- Źródło: `src/components/collection/table.tsx`, `src/components/collection/provider.tsx`, `src/components/collection/classes.ts`, `src/components/table/table.tsx`, `tests/class-conflicts.test.ts`.

### 3. „Ekran dotykowy” da się zaimplementować dwoma różnymi zapytaniami – Istotna

- Punkt briefu: „Na ekranach dotykowych pole jest widoczne zawsze, także na tablecie szerszym niż 761 px.” Kryterium: „Poniżej 761 px i na ekranie dotykowym pola widać zawsze.” Punkt o laptopie: sprawdzane jest główne urządzenie wskazujące; na laptopie z gładzikiem pole pojawia się po najechaniu i nikt tego nie sprawdził.
- Problem: Sam próg 761 px (`--breakpoint-desktop`, wariant `max-desktop:`) zostawia tablet w poziomie przy ukrytym polu. `any-pointer: coarse` obejmuje laptop z gładzikiem i dodatkowym dotykiem i pokazuje pola zawsze, wbrew temu punktowi. W Tailwindzie 4.3 wariant `hover:` to `@media (hover: hover) { &:hover }`, więc na urządzeniu bez najechania samo `hover:` pola nie odsłania. Wbudowany wariant głównego grubego wskaźnika to `pointer-coarse:` (`@media (pointer: coarse)`). Wariantu `hover-none` w zestawie domyślnym nie ma. Sześć list z `selectable: true` w `src/lib/collection/specs.ts` zgadza się z briefem (Firmy, Osoby, Magazyn, Obiekty, Przeglądy, Zgłoszenia). Zadania tego pola nie mają.
- Alternatywa: Pola zawsze widoczne przy `max-desktop:` oraz przy `pointer-coarse:`. Na wskaźniku dokładnym z najechaniem obowiązują warunki z uwagi 2, także gdy laptop ma dodatkowy ekran dotykowy. Odbiór: sześć list, motyw jasny i ciemny, szerokość poniżej 761 px i emulacja `pointer: coarse`. Logowanie właściciela zostaje.
- Koszt i kompromis: iPad z klawiaturą, której system nada główny wskaźnik dokładny, zachowa się jak laptop z gładzikiem. Odkrywalność pola „zaznacz wszystkie” zostaje odłożona na po wdrożeniu. Prawdziwego laptopa z dotykiem i gładzikiem to zadanie nie obejmuje.
- Źródło: [Hover, focus, and other states](https://tailwindcss.com/docs/hover-focus-and-other-states) (warianty `hover`, `pointer-coarse`, `any-pointer-coarse`; w projekcie `tailwindcss` ^4.3.5). [MDN: pointer](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/pointer), [MDN: hover](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/hover).

### 4. Kryteria sukcesu są węższe niż bramka repozytorium – Drobna

- Punkt briefu: „`pnpm lint`, `pnpm typecheck` i `pnpm test` przechodzą.”
- Problem: Adapter wymaga `pnpm verify:fast` w trakcie pracy i `pnpm verify` przed pushem. Kryteria skopiowane do zadania potomnego mogą uznać pracę za gotową bez tej bramki.
- Alternatywa: W kryterium ukończenia zadania wpisać `pnpm verify:fast` i `pnpm verify` z `docs/adapter-rdzenia.json`. Migracji ta zmiana nie obejmuje. Zachowanie list i tak sprawdza się na ekranie.
- Koszt i kompromis: Dłuższy przebieg lokalnego Supabase przed pushem. Zakres funkcji bez zmian.
- Źródło: `docs/adapter-rdzenia.json`, klucz `polecenia_weryfikacji`.

## Pytania do decyzji użytkownika

1. Jaki numer zadania niesie gałąź, plik stanu i `Closes` w PR implementacji?
   - Propozycja: Numer zadania potomnego utworzonego w E8 z rodzica KRA-119. PR ma `Closes KRA-<nr potomka>`, gałąź `kra-<nr>-kolumna-zaznaczania`, stan w `docs/status/KRA-<nr>.md`. W opisie jest zdanie o punkcie 1 KRA-75, bez frazy `Closes KRA-75`. KRA-75 zostaje otwarte.
   - Inne opcje: Zostawić implementację na KRA-75 i przejść bramkę przez `Part of KRA-75` plus sekcję „## Etap 2 (D13)”.

2. Kiedy na komputerze z myszą widać pole wiersza i pole „zaznacz wszystkie”?
   - Propozycja: Pole wiersza widać po najechaniu na ten wiersz oraz przy `:focus-visible` tego wiersza (J/K i fokus klawiatury). Gdy `selection.selected` zawiera choć jeden wiersz, pola widać we wszystkich wierszach i w nagłówku. Pole „zaznacz wszystkie” widać też po najechaniu na wiersz nagłówka. Po kliknięciu myszą i zejściu wskaźnika pole znika.
   - Inne opcje: Trzymać pole na wierszu `selection.cursor` aż do Esc albo ruchu J/K.

3. Które zapytanie CSS pokazuje pola zawsze?
   - Propozycja: `max-desktop:` (poniżej 761 px) oraz `pointer-coarse:` (główny wskaźnik gruby). Odbiór: sześć list, motyw jasny i ciemny, szerokość poniżej 761 px i emulacja `pointer: coarse`.
   - Inne opcje: `any-pointer-coarse:` — pola zawsze widoczne na każdym urządzeniu z dotykiem, łącznie z laptopem z gładzikiem.

Werdykt: przed planowaniem (E4) potrzebne są odpowiedzi na pytania 1–3. Uwaga 1 blokuje plan wpisany na gałąź `kra-75-kolumna-zaznaczania`.
