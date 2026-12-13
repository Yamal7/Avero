# Recenzja planu: Kolumna zaznaczania na listach – runda 2

Status: GOTOWY DO AKCEPTACJI

## Checklista
| Punkt | Wynik | Uwaga |
| --- | --- | --- |
| A1 ★ | spełniony | — |
| A2 ★ | spełniony | — |
| A3 ★ | spełniony | — |
| A4 ★ | spełniony | — |
| B1 ★ | spełniony | — |
| B2 | spełniony | — |
| B3 ★ | spełniony | — |
| B4 ★ | spełniony | — |
| B5 | spełniony | — |
| C1 ★ | spełniony | — |
| C2 | spełniony | — |
| C3 | spełniony | — |
| D1 | spełniony | — |
| D2 | spełniony | — |
| D3 ★ | spełniony | — |

## Uwagi z poprzedniej rundy (runda 2+)
| Nr | Status | Komentarz |
| --- | --- | --- |
| 1 | Rozwiązana | Kryterium T1 wymaga, żeby każda klasa z listy osobno spełniała `build([klasa]) !== build([])`, oraz fragmentów CSS: `@media (hover: hover)` przy `:where(.group\/row):hover` i `:where(.group\/head):hover`, `:where(.group\/row):focus-visible` bez `:focus-within`, `:where(.group\/head):has(:focus-visible)`, `@media (width < 761px)` (bez `max-width`) i `@media (pointer: coarse)` bez `any-pointer`. Założenie opisuje luki `tests/class-conflicts.test.ts`. Wiersz ryzyka i pre-mortem 1 mówią to samo. `provider.tsx` jest poza zmianą; fokus J/K zostaje na `[data-row-id]` z `group/row`. |
| 2 | Rozwiązana | Wariant (a) jest propozycją, (b) zostaje. Przy (a) kryterium ma trzy warunki: klasę `group-has-focus-visible/head:opacity-100` przy braku zaznaczenia, regułę `:where(.group\/head):has(:focus-visible)` i odbiór Tab na „zaznacz wszystkie”. Osobne zdanie mówi, że (b) skreśla te trzy warunki, a odbiór sprawdza wtedy tylko obrys z `plainBase`. Opis kroku 2 dodaje klasę fokusu nagłówka tylko przy (a). Założenie zgadza się z kodem: przycisk nagłówka nie ma `tabIndex={-1}`, przyciski wierszy mają, `HeaderCell` nie jest przyciskiem. |
| 3 | Rozwiązana | Drugi argument `checkBox` jest opcjonalny. `checkBox(true)` i `checkBox(false)` bez niego mają zwrócić klasy z `main`, bez `opacity-0`. `toolbar.tsx` i `person-categories.tsx` są poza listą plików; kryterium wymaga pustego `git diff origin/main` dla obu. To samo jest w założeniu, ryzyku, pre-mortem 4, odbiorze i „Poza zakresem”. Oba pliki dziś wołają `checkBox(on)`. |
| 4 | Rozwiązana | Pytania o szkic nie ma. Założenie: start z `origin/main`, stan w `docs/status/KRA-<nr>.md`, nie w `docs/status/KRA-75.md`. |
| 5 | Rozwiązana | Zrzuty jasny i ciemny są w trzech warunkach: szerokość ≥761 px z myszą, szerokość <761 px oraz emulacja `pointer: coarse` na ≥761 px. |
| 6 | Rozwiązana | W planie nie ma `.claude/launch.json`. Odbiór to `pnpm dev` (`next dev`, port 3000) i logowanie właściciela w panelu przeglądarki. `"dev": "next dev"` jest w `package.json`. |

## Nowe uwagi
Brak.
