Closes KRA-

Zatwierdził: …

Przy tytule `[do akceptacji]` wpisz osobę, która zgadza się na scalenie. Gdy PR czeka na Managera Projektu, pole może zostać `…`.

## Kryteria odbioru (z Linear „Gotowe, gdy”)

| Kryterium | Dowód (test / plik:linia / zrzut) | Stan |
|---|---|---|
|  |  | spełnione |

W komórce Stan wpisz `spełnione`, `niespełnione` albo `częściowo`. Dwa ostatnie wymagają tytułu `[do akceptacji]`. Auto-merge włącza wyłącznie workflow „Linear → plan”; pozostałe PR scala Manager Projektu (`AGENTS.md`). Świadome odstępstwo nie zastępuje spełnionego kryterium.

## Weryfikacja lokalna

- [ ] `pnpm verify` przeszedł lokalnie (lint, typy, Vitest, db:reset, db:lint, db:test)
- [ ] UI: zrzuty jasny, ciemny i telefon — albo nie dotyczy

## Migracje i uprawnienia

- Nowe migracje:
- [ ] Zmienia RLS, granty, właściciela funkcji albo widok portalu → tytuł `[do akceptacji]`, bez auto-merge

## Odstępstwa od makiet i pytania do projektu

## Agent

Narzędzie / model: … · sesja: … · wynik reviewer / odbior: …
