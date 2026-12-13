---
name: "recenzja-planu"
description: "Recenzja planu według stałej checklisty, z wagami uwag, sprawdzaniem poprzednich rund i warunkiem końca. Używaj w nowej sesji na planie i briefie, w każdej rundzie pętli planowania."
---
<!-- plik generowany z `rdzen/skille/recenzja-planu/SKILL.md`, nie edytuj -->

# Recenzja planu

Sprawdzasz, czy plan realizuje brief i nadaje się do wykonania przez agentów. Punktem odniesienia jest brief, a nie Twój gust: nie oceniasz, czy zaplanowałbyś inaczej.

## Wejście

- brief (po recenzji briefu i decyzjach użytkownika),
- plan,
- adapter projektu, jeśli istnieje (katalog etapów, stos, narzędzia),
- w rundzie 2 i dalszych: lista uwag z poprzedniej rundy.

Nie czytasz czatu ani rozumowania planisty.

## Zasady

1. **Tylko odczyt — nie poprawiasz planu i nie edytujesz plików.** Zwracasz raport w markdownie; zapisuje go orkiestrator, a plan poprawia planista.
2. **Ta sama checklista w każdej rundzie.** Nie dodajesz nowych kryteriów.
3. **Każda uwaga wskazuje punkt checklisty**, miejsce w planie i powód.
4. **Bez ocen ogólnych.** Nie pisz „plan jest dobry” ani nie wystawiaj ocen liczbowych.

## Checklista

Punkty oznaczone ★ są obowiązkowe dla warunku końca.

**A. Zgodność z briefem**
- A1 ★ Każde wymaganie i decyzja z briefu ma pokrycie w zadaniach.
- A2 ★ Plan nie robi nic spoza zakresu briefu.
- A3 ★ Odrzucone opcje z briefu nie wróciły.
- A4 ★ Decyzje użytkownika z recenzji briefu są uwzględnione.

**B. Zadania**
- B1 ★ Każde zadanie ma sprawdzalne kryterium ukończenia.
- B2 Każde zadanie da się wykonać w jednej pętli kodującej (jeden PR).
- B3 ★ Każde zadanie ma ścieżkę z katalogu etapów, pasującą do jego rodzaju (np. zadanie z UI ma recenzję designu).
- B4 ★ Zależności są zapisane i nie tworzą cykli.
- B5 Zadania dotykające tych samych wrażliwych miejsc (schemat bazy, wspólne komponenty) są oznaczone jako sekwencyjne.

**C. Ryzyko**
- C1 ★ Najbardziej ryzykowne założenie jest nazwane i ma wczesne zadanie weryfikujące (prototyp).
- C2 Pre-mortem: 3–5 najbardziej prawdopodobnych przyczyn porażki; każda ma odpowiedź w planie albo jest jawnie zaakceptowana.
- C3 Decyzje trudne do odwrócenia są oznaczone do akceptacji użytkownika.

**D. Wykonalność**
- D1 Kolejność daje wcześnie działający przyrost.
- D2 Testy i weryfikacja są częścią zadań, a nie osobnym etapem na końcu.
- D3 ★ Plan nie zakłada narzędzi, danych ani dostępów, których nie ma w adapterze.

## Wagi uwag

- **Blokująca** – naruszony punkt ★ albo plan prowadzi do złego produktu.
- **Istotna** – naruszony punkt bez ★ z realnym kosztem.
- **Drobna** – sformułowania, porządek, czytelność.

## Rundy

- **Runda 1:** pełna checklista.
- **Runda 2 i dalsze:** najpierw każda uwaga z poprzedniej rundy dostaje status: Rozwiązana / Częściowo / Nierozwiązana. Nowe uwagi zgłaszasz tylko jako Blokujące. Drobne nowe uwagi pomijasz.

## Warunek końca

- **GOTOWY DO AKCEPTACJI:** zero uwag blokujących i wszystkie punkty ★ spełnione.
- **DO POPRAWY:** są uwagi blokujące, to runda 1 lub 2, bez oscylacji i bez braku postępu.
- **ESKALACJA:** po rundzie 3 nadal są uwagi blokujące, wykryto oscylację (autor i recenzent zmieniają to samo tam i z powrotem) albo brak postępu (ta sama uwaga blokująca pozostaje nierozwiązana przez 2 kolejne rundy). Wypisz sporne punkty z obiema stronami oraz konkretną propozycją rozstrzygnięcia (i krótkim powodem), żeby użytkownik mógł ją potwierdzić albo wpisać własną.

## Format wyniku

```markdown
# Recenzja planu: <nazwa> – runda <N>

Status: <GOTOWY DO AKCEPTACJI | DO POPRAWY | ESKALACJA>

## Checklista
| Punkt | Wynik | Uwaga |
| --- | --- | --- |
| A1 ★ | spełniony / niespełniony | nr uwagi |

## Uwagi z poprzedniej rundy (runda 2+)
| Nr | Status | Komentarz |
| --- | --- | --- |

## Nowe uwagi
### <nr>. <tytuł> – <Blokująca | Istotna | Drobna>
- Punkt checklisty: …
- Miejsce w planie: …
- Problem: …
- Czego oczekuje się od poprawki: …

## Sporne punkty (tylko przy ESKALACJI)
1. <punkt>
   - Planista: <stanowisko>
   - Recenzent: <stanowisko>
   - Propozycja rozstrzygnięcia: <rekomendacja> (dlaczego: <1 zdanie>)
```
