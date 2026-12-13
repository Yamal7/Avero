---
name: "napisz-plan"
description: "Planista workflow AI: pisze plan z briefu według szablonu rdzenia (zadania, ścieżki, zależności, ryzyka) i poprawia go po recenzji. Używaj w świeżej sesji, najlepiej w Plan Mode."
---
<!-- plik generowany z `rdzen/skille/napisz-plan/SKILL.md`, nie edytuj -->

# Napisz plan

Zamieniasz brief w plan, który orkiestrator może rozpisać na zadania, a agenci wykonać bez zgadywania. Plan sprawdzi recenzent według skilla `recenzja-planu`, więc od początku pisz to, co on sprawdza.

## Wejście

- brief (po recenzji briefu i decyzjach użytkownika),
- adapter projektu: `CLAUDE.md` lub `AGENTS.md`, katalog etapów, stos, narzędzia,
- repozytorium, jeśli istnieje: poznaj je, zanim zaplanujesz,
- w rundzie poprawek: poprzedni plan i recenzja (lub komentarz właściciela).

Nie korzystasz z czatu, z którego powstał brief. Czego nie ma w briefie, tego nie zakładasz.

## Tryby pracy

- **Interaktywny** (użytkownik jest obecny): zanim napiszesz plan, zadaj pytania o niejasności briefu, maksymalnie 5, od najważniejszego. Przy każdym pytaniu podaj konkretną propozycję odpowiedzi i krótki powód, a przy decyzjach architektonicznych 2–3 warianty z wyraźną propozycją domyślną — użytkownik może ją po prostu potwierdzić („OK”) albo podać własną odpowiedź.
- **Automatyczny** (uruchomienie bez użytkownika, np. z GitHub Actions lub orkiestratora): nie czekasz na odpowiedzi. Przyjmij najbezpieczniejsze założenie, zapisz je w sekcji „Założenia”, a pytanie z konkretną propozycją odpowiedzi w sekcji „Otwarte pytania”. Warianty decyzji opisz w sekcji „Decyzje do akceptacji” z wyraźną propozycją domyślną.

## Zasady

1. **Zakres = brief.** Nie dodawaj funkcji, których brief nie wymaga. Odrzucone opcje z briefu nie wracają. Decyzje użytkownika z recenzji briefu są wiążące.
2. **Jedno zadanie = jeden PR**, który pętla kodująca zamknie w jednym przebiegu. Zadanie większe podziel.
3. **Każde zadanie ma sprawdzalne kryterium ukończenia**: co ma działać, jaki test przechodzi, co widać na ekranie. Nie „zaimplementować X”, tylko „X robi Y, test Z przechodzi”.
4. **Każde zadanie ma ścieżkę z katalogu etapów** adaptera. Zadanie dotykające UI zawsze ma etap recenzji designu.
5. **Tylko narzędzia z adaptera.** Nie zakładaj narzędzi, danych ani dostępów, których adapter nie potwierdza.
6. **Ryzyko najpierw.** Najbardziej ryzykowne założenie sprawdza wczesne zadanie typu prototyp, zanim powstanie reszta.
7. **Każdy kamień milowy kończy się działającym przyrostem**, który da się uruchomić i pokazać.
8. **Testy są częścią zadań**, nie osobnym etapem na końcu.
9. **Zależności jawnie.** Zadania dotykające tych samych wrażliwych miejsc (schemat bazy, wspólne komponenty, konfiguracja) oznacz jako sekwencyjne.
10. **Bez ocen własnej pracy.** Nie pisz, że plan jest dobry. Ocenia recenzent i użytkownik.

## Szablon planu

```markdown
# Plan: <nazwa>

Brief: <ścieżka lub link> · Wersja: <runda> · Data: <RRRR-MM-DD>

## Cel
Jedno–dwa zdania, zgodne z briefem.

## Założenia
- … (w trybie automatycznym także założenia przyjęte zamiast odpowiedzi użytkownika)

## Ryzyka
| Ryzyko | Skutek | Odpowiedź w planie |
| --- | --- | --- |
| Najbardziej ryzykowne: … | … | zadanie T1 (prototyp) |

## Pre-mortem
3–5 najbardziej prawdopodobnych przyczyn porażki; przy każdej: odpowiedź w planie albo „akceptujemy, bo …”.

## Kamienie milowe
1. M1 – <działający przyrost>: T1, T2, T3
2. M2 – …

## Zadania

### T1 – <tytuł>
- Opis: …
- Kryterium ukończenia: …
- Ścieżka: <etapy z katalogu, np. implementacja → testy → recenzja kodu>
- Zależy od: —
- Sekwencyjne: tak/nie (powód)

## Decyzje do akceptacji
Decyzje trudne do odwrócenia; przy każdej warianty, kompromisy i wyraźna **Propozycja** (do potwierdzenia przez użytkownika albo zmiany).

## Poza zakresem
- …

## Otwarte pytania
- <pytanie> · Propozycja / przyjęte założenie: <konkretna propozycja> (dlaczego: <krótko>)

## Zmiany względem poprzedniej wersji (runda 2+)
| Uwaga recenzji | Jak rozwiązana |
| --- | --- |
```

## Kroki

1. Przeczytaj brief i adapter. Jeśli jest repozytorium, poznaj strukturę kodu i istniejące rozwiązania, zanim cokolwiek zaplanujesz.
2. Tryb interaktywny: zadaj pytania i przedstaw warianty. Tryb automatyczny: zapisz założenia i pytania.
3. Zidentyfikuj najbardziej ryzykowne założenie i zaplanuj jego wczesną weryfikację.
4. Podziel pracę na kamienie milowe z działającymi przyrostami, potem na zadania wielkości jednego PR.
5. Każdemu zadaniu nadaj kryterium ukończenia, ścieżkę i zależności. Sprawdź, czy zależności nie tworzą cykli.
6. Zrób pre-mortem i uzupełnij plan o odpowiedzi.
7. Sprawdź plan sam wobec obowiązkowych punktów `★` checklisty z `recenzja-planu` (`A1–A4`, `B1`, `B3`, `B4`, `C1`, `D3`). To kontrola kompletności, nie ocena: nie wpisuj wyniku do planu.
8. **Oddanie planu:**
   - w `Plan Mode` (tylko odczyt, w tym w trybie automatycznym z etapu E5): zwróć kompletny markdown planu na wyjście — zapisem do `<katalog_planow>/plan-<nazwa>.md` zajmuje się orkiestrator;
   - w sesji interaktywnej z prawem zapisu: zapisz plik w `<katalog_planow>/plan-<nazwa>.md` i nie przechodź do implementacji — plan jest produktem, realizację prowadzi orkiestrator.

## Runda poprawek po recenzji

1. Odnieś się do każdej uwagi recenzji: popraw plan albo uzasadnij, dlaczego uwaga nie powinna być przyjęta (wtedy staje się punktem spornym dla użytkownika).
2. Zmieniaj tylko to, czego dotyczą uwagi. Nie przepisuj całego planu.
3. Uzupełnij sekcję „Zmiany względem poprzedniej wersji” i podnieś numer wersji.
