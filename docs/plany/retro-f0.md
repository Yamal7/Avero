# Retrospektywa F0 i brama F0 → F1

Zadanie: [KRA-87](https://linear.app/kranz/issue/KRA-87/t9-retro-f0-i-brama-f0-f1) (T9). Źródła: [`pilot-f0-dziennik.md`](pilot-f0-dziennik.md) (T7: E1–E8, T8: PR #102), [`proces-planowania.md`](../procedury/proces-planowania.md), [`proces-realizacji.md`](../procedury/proces-realizacji.md), [`adapter-rdzenia.json`](../adapter-rdzenia.json). Pilot: brief [KRA-119](https://linear.app/kranz/issue/KRA-119/brief-kolumna-zaznaczania-na-listach-jak-w-linear), zadanie [KRA-121](https://linear.app/kranz/issue/KRA-121/t1-widocznosc-pola-zaznaczania-we-wspolnej-tabeli-list), PR #102.

## (a) Etapy i kroki → zmieniony w F0?

| Etap / krok | Zmieniony w F0? | Dlaczego |
| --- | --- | --- |
| E1 Sprawdzenie briefu | tak | Brief może zawierać roboczą sekcję „Agent notes” (lokalna praca na innej gałęzi) — dodano obsługę przed E1/E2 (poprawka 3). |
| E2 Recenzja briefu | nie | 1 runda, 4 uwagi (1 blokująca), wynik zapisany zgodnie z procedurą. |
| E3 Decyzje człowieka | nie | Bramę potwierdzono w czacie (tryb ręczny F0); procedura bez zmian. |
| E4 Aktualizacja briefu | nie | Decyzje zapisane obok wcześniejszego brzmienia, bez odstępstw. |
| E5 Planowanie | tak | Planista wykrył niezatwierdzony lokalny szkic (`table.tsx`, `docs/status/KRA-75.md`), którego nie było na gałęzi — dodano wykrywanie i wykluczanie szkiców przed E5 (poprawka 3). |
| E6 Pętla recenzji planu | nie | Runda 1 `DO POPRAWY`, runda 2 `GOTOWY DO AKCEPTACJI` 15/15; limit 3 niewykorzystany. |
| E7 Raport do akceptacji | nie | K2 i etykieta `plan-do-akceptacji` bez odstępstw. |
| E8 Tworzenie zadań | nie | PR planowania scalony, zadanie potomne KRA-121 utworzone zgodnie z procedurą. |
| Etykiety bram (T6) | tak | Zastrzeżenie z T6 o zdejmowaniu/nakładaniu etykiety i etykiecie przypiętej przy tworzeniu (poprawka 1). |
| R1 Wybór zadań | nie | Jedno zadanie, brak zależności. |
| R2 Dyspozycja | nie | `agent:claude`, sonnet, przebieg z Issue #101. |
| R3 Pętla w sesji | nie | Wewnętrzna recenzja bez uwag krytycznych, werdykt `odbior` `DO_AKCEPTACJI`. |
| R4 Bramki PR | tak | Nieaktualna uwaga, że bramka opisu nie obsługuje `Part of` (poprawka 4). |
| R5 Raport do właściciela | nie | Bez odstępstw. |
| R6 Scalenie | tak | Issue użyte do zlecenia pracy agentowi nie zamyka się samo — zasada `Closes #<nr>` (poprawka 2). |

## (b) Poprawki procedur w tym PR

1. **Etykieta bramy (T6):** przestawiana raz; nie cofa się jej i nie nakłada tej samej ponownie od razu; nie przypina się jej przy tworzeniu zadania (`proces-planowania.md` §3, `proces-realizacji.md` R1/R6).
2. **GitHub Issue zlecający pracę agentowi:** w opisie PR obok `Closes KRA-…` także `Closes #<nr_issue>`; w przeciwnym razie zamknięcie w R6 (`proces-realizacji.md` R3 pkt 6, R6).
3. **Szkice lokalne i notatki robocze:** wykrywanie i wykluczanie niezatwierdzonych szkiców lokalnych przed E5; oczyszczanie „Agent notes” w briefie przed E1/E2 (`proces-planowania.md` E1, E5).
4. **R4 w `proces-realizacji.md`:** usunięta nieaktualna uwaga o braku obsługi `Part of` — T6 dodał ją do bramki opisu.
5. **Podział zdarzeń właściciela** na „decyzja/brama” i „obsługa pilota” w dzienniku i metrykach (`proces-planowania.md` E-dziennik/§8, `proces-realizacji.md` Wyjście i raport).

## (c) Metryki pilota F0

| Metryka | Wartość |
| --- | --- |
| Rundy planowania | **2/3** — E2: 1 runda, 4 uwagi (1 blokująca); E6: runda 1 `DO POPRAWY` (2 blokujące, 2 istotne, 2 drobne), runda 2 `GOTOWY DO AKCEPTACJI` 15/15 |
| Eskalacje (`plan-eskalacja`) | **0** |
| PR bez poprawek Pascala | **1/1 (100%)** — PR #102: 0 commitów Pascala, 0 recenzji z żądaniem zmian, 1 próba CI (7/7 zielone), `pnpm verify:fast` 977/977 |
| Czas Pascala — decyzje/bramy | **ok. 25 min** (wybór pilota, E3, E7, odbiór na ekranie i scalenie PR #102), bez czasu pisania briefu |
| Czas Pascala — obsługa pilota | **ok. 10–15 min** (2 lokalne uruchomienia planisty w E5, zdjęcie statusu szkicu z PR #99) |

Zastrzeżenie (założenie 11): próba jest jednoelementowa; próg 70% liczy się z pierwszych 10 PR. Czasy są szacunkiem wg założenia 10, nie pomiarem z `IssueHistory`.

## (d) Próg czasu Pascala na funkcję (E3.7)

**30 minut** (bez czasu pisania briefu; obsługa pilota liczona osobno). Uzasadnienie: F0 zajęła ok. 25 min na decyzje i bramy, a próg 30 min daje margines ok. 20% na funkcję nieco bardziej złożoną (więcej rund recenzji, więcej bram) bez rozluźniania celu. Zatwierdzone przez właściciela w czacie 2026-12-13; **do potwierdzenia komentarzem Pascala w KRA-87**.

## (e) Wynik T6 (KRA-84)

**Pozytywny.** Prototyp odróżnia `wlasciciel` od `inny`, brak blokady startu F1. Zastrzeżenie: Linear w `IssueHistory` scala/kasuje szybkie zdjęcie i natychmiastowe ponowne nałożenie tej samej etykiety oraz nie tworzy wpisu dodania dla etykiety przypiętej już przy tworzeniu zadania. Stąd poprawka 1.

## (f) Zadania F1 do zmiany briefem zmiany

**T21 / T26** oraz powiązane kroki orkiestracji F1/F2. Wniosek właściciela z dziennika: pętlę orkiestracji (zapisy plików, licznik rund, wywołania) prowadzi skrypt w GitHub Actions bez zużywania puli Grok/Cursor, a przy błędzie limitu / 429 `cursor-cli` workflow automatycznie przełącza recenzenta na świeżą sesję `claude-code` tylko do odczytu, z adnotacją w raporcie.

## (g) Korekta metody P2

W F0 (tryb ręczny, orkiestrator na koncie właściciela) źródłem zdarzeń Pascala jest dziennik pilota z podziałem na „decyzja/brama” vs „obsługa pilota”, a nie autor komentarzy w Linear. Od F1, po wdrożeniu aplikacji z osobnym aktorem `actor=app`, pomiar wraca do `IssueHistory` w Linear.

## Brama F0 → F1 i P3

Decyzja właściciela w czacie: **„start F1”**. Kryterium KRA-87 wymaga komentarza Pascala „start F1” w zadaniu T9, więc decyzja jest **do potwierdzenia komentarzem Pascala w KRA-87** (wraz z progiem 30 min). Wybór funkcji pilotażowej F1 (P3) nastąpi po wdrożeniu fundamentów F1 (T10–T12).
