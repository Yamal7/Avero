<!-- plik generowany z `rdzen/szablony/pull_request_template.md`, nie edytuj -->
Closes KRA-

Zatwierdził: …

Przy tytule `[do akceptacji]` wpisz osobę, która zgadza się na scalenie. Gdy PR czeka na osobę scalającą według `AGENTS.md`, pole może zostać `…`.

## Kryteria odbioru (z zadania „Gotowe, gdy”)

| Kryterium | Dowód (test / plik:linia / zrzut) | Stan |
|---|---|---|
|  |  | spełnione |

W komórce Stan wpisz `spełnione`, `niespełnione` albo `częściowo`. Dwa ostatnie wymagają tytułu `[do akceptacji]`. Auto-merge włącza wyłącznie workflow synchronizacji planu; pozostałe PR scala osoba wskazana w `AGENTS.md`. Świadome odstępstwo nie zastępuje spełnionego kryterium.

## Weryfikacja lokalna

- [ ] `pnpm verify` przeszło lokalnie
- [ ] UI: zrzuty jasny, ciemny i telefon — albo nie dotyczy

## Migracje i uprawnienia

- Nowe migracje:
- [ ] Zmienia RLS, granty, właściciela funkcji albo widok portalu → tytuł `[do akceptacji]`, bez auto-merge

## Odstępstwa od makiet i pytania do projektu

## Agent

Narzędzie / model: … · sesja: … · wynik reviewer / odbior: …
