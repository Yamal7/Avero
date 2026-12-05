# Aplikacja klienta — panel główny (kierunek C, stageshow)

Propozycja z 4 gru 2026, **do decyzji właściciela** (nie wdrażać przed zatwierdzeniem; aplikacja klienta jest odłożona — `docs/design/screens/26-aplikacje-telefon.md`).

Animowana makieta zbudowana według instrukcji stageshow (github.com/benjitaylor/skills, katalog `stageshow`, licencja MIT). Zestaw `kit/` i skrypty kontrolne nie są tu skopiowane; scena działa w ich podglądzie jako `examples/avero-klient/`.

## Co pokazuje

Ekran „Twój dom” klienta firmy serwisowej (marka firmy, white-label, akcent `#0F7B8A`):

1. Na górze **najbliższa wizyta** jako jedna duża karta (przegląd pompy ciepła, data i okno godzin).
2. Pod nią **urządzenia klienta** w liście iOS: pompa ciepła, klimatyzacja, rekuperacja, kocioł, zasobnik c.w.u. (nazwa + model).
3. Dotknięcie wizyty otwiera ją jako ten sam obiekt: czas, koszt, adres, urządzenie, gwarancja, ostatni przegląd, przycisk **Potwierdź termin**, przebieg sprawy.
4. Potwierdzenie zmienia przycisk na **Potwierdzono** (zielony znacznik) i pokazuje **technika**, który przyjedzie; krok „Potwierdzenie terminu” w przebiegu wypełnia się chwilę później.
5. Zamknięcie składa ekran z powrotem w kartę (pętla ok. 12 s).

Klient nie widzi marży, cen zakupu ani zdjęć wewnętrznych — na ekranie tylko „Koszt: w umowie”.

## Pliki

Kod sceny leży w ukrytym katalogu `.zrodlo/`, bo TypeScript aplikacji pomija katalogi z kropką — bez tego CI sprawdzałby makietę jak kod aplikacji (brak zestawu `kit/` i Vite w zależnościach Avero).

- `.zrodlo/index.tsx`, `.zrodlo/klient.css` — scena (React, kit stageshow, ikony Phosphor fill). W podglądzie stageshow: `examples/avero-klient/`.
- `.zrodlo/strona/` — strona pokazowa zbudowana Vite (przycisk „Odtwórz od początku”).
- `kadry/01-start.png` — kadr otwarcia; `kadry/02-poster-potwierdzono.png` — kadr główny (poster, ograniczony ruch).
- `REHEARSAL.md` — raport z prób (bramki, przeglądy, czego nie sprawdzono).
