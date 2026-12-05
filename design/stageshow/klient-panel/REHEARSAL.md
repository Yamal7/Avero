# Rehearsal: Avero — aplikacja klienta, panel główny

Gold: `phone-touch`. Zostało: rozmiar sceny (400 × 480, compact 358), telefon przypięty od góry i ucięty u dołu, mechanika karta → ekran (`Expand`, ten sam element, klip i przesunięcie nagłówka), dotyk, pętla przez zamknięcie i reset ukryty pod klipem. Zmienione: cały ekran główny (najbliższa wizyta + lista urządzeń iOS zamiast stosu kart z grafiką), nagłówek szczegółów skrócony z 300 do 200 pt, treść szczegółów w słowach (fakty, uwaga, przebieg), przycisk potwierdzający na sobie (`Check` pending → on, `States`), technik jako wynik, brak tła pod telefonem (strona jest biała), ikony Phosphor fill (zestaw Avero), akcent marki #0F7B8A, fidelity `realistic` (nazwany produkt).

Beats: 1 ekran „Twój dom” (1,4 s) … 2 dotknięcie wizyty, karta otwiera się w ekran … 3 „Potwierdź termin” (oczekiwanie 0,8 s) … payoff: „Potwierdzono” + „Twój technik: Marek Wiśniewski”, krok przebiegu wypełnia się, trzyma 2,8 s … zamknięcie, karta wraca na miejsce. Pętla ok. 12,7 s.

Captured: szerokości 400 (wide) i 390 (compact 358); motyw jasny (jedyny w briefie); `--states`; reduced motion (poster: szczegóły po potwierdzeniu) w obu szerokościach; otwarcie, potwierdzenie i zamknięcie przy `--slow 4`; `jumps.mjs` na 26 s (dwie pętle); strona zbudowana (`strona/`) filmowana przez serwer statyczny w obu szerokościach.

Gate (ostatnie przebiegi, scena i zbudowana strona, wide i 390, pętla, `--states`, stille):
`rehearsal passed (necessary, not sufficient: references/verify.md and the fresh eye in review.md still stand)`

Film:
- `hard edge` (znacznik w przycisku cięty krawędzią otwierającego się slotu) → przycisk → szkło widoczne dopiero po przejściu krawędzi (opacity z opóźnieniem 0,26 s).
- `lands on a transform` (treść `Expand`, blok technika) → warstwa `will-change: transform` na treści.
- `loose stack` (etykieta nad wartością w faktach) → zduplikowana reguła `gap: 9px` usunięta, odstęp 2 pt.
- `kit override` tylko w zbudowanej stronie (cały CSS w jednym pliku, sprawdzian nie odróżniał zestawu od sceny) → CSS zestawu w osobnym pliku `kit/…css`, jak w podglądzie; reguł zestawu scena nie zmienia.
- Wszystkie przebiegi oznaczone „inconclusive” przez luki próbkowania (do ~80 ms) — ruch obejrzany dodatkowo przy `--slow 4`.

Review (dwa niezależne przeglądy):
1. Układ = gold z nowymi słowami → ekran przebudowany wokół rzeczy klienta (wizyta + urządzenia). Pozycja telefonu zostaje: to układ z tabeli `framing.md` dla telefonu w kolumnie 400 px (przypięty od góry, ucięty u dołu).
2. Puste dno w szczegółach, szare paski zamiast treści, karty z jednym słowem → realistic: fakty, uwaga, przebieg z datami, urządzenia z modelami; scena skrócona do 480.
3. Odcisk palca po dotknięciu i szara tarcza nad awatarem po zamknięciu → to palec (`cursor touch`) gasnący po oderwaniu, zachowanie zestawu jak w gold; zostawione.
4. Puste białe pole przy zamykaniu / przenikanie treści przy otwieraniu → tło szczegółów pełne od razu przy otwieraniu; przy zamykaniu najpierw znika treść, potem tło.
5. Tło pod telefonem na białej stronie → usunięte.
6. Pusty turkusowy nagłówek (40% ekranu) → 200 pt.
7. Fakty powtarzają listę / „Koszt: w umowie” → trzy fakty (czas, adres, gwarancja) + uwaga dla klienta.
8. Nakładanie faktów i technika przy potwierdzeniu → fakty znikają w 0,18 s, technik wchodzi od 0,1 s; każda etykieta przycisku ma własny kolor.
9. Skok przy lądowaniu karty → `jumps.mjs` na dwóch pętlach nie znalazł skoku; na kadrach co 30 ms karta ląduje płynnie.
10. Za mały tekst → etykiety 14 pt (wcześniej 13).

Assumptions: strona docelowa jest biała; marka firmy serwisowej = akcent #0F7B8A; klient zna swój adres i urządzenia; „Koszt” pominięty (klient nie widzi cen zakupu ani marży, a koszt w umowie niczego nie mówi).

Unresolved: trzeci przegląd po ostatnich poprawkach nie był uruchomiony. Zmiana koloru przycisku (turkus → jasna zieleń) trwa 200 ms i w jednej klatce oba napisy są blade — zgodnie z regułą o odległych barwach.

Not checked: motyw ciemny (brief go nie wymaga); dotyk na prawdziwym urządzeniu; inne przeglądarki niż Chrome 153 (headless); zachowanie strony w aplikacji Claude na iOS.
