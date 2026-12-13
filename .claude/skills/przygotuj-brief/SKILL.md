---
name: "przygotuj-brief"
description: "Zamyka czat eksploracyjny i spisuje brief według szablonu workflow AI. Używaj, gdy użytkownik mówi „przygotuj brief”, „podsumuj do planu” albo kończy omawianie pomysłu."
---
<!-- plik generowany z `rdzen/skille/przygotuj-brief/SKILL.md`, nie edytuj -->

# Przygotuj brief

Brief to destylat rozmowy, a nie plan. Jest jedynym wsadem dla recenzji briefu i dla planisty, którzy nie widzą czatu. Wszystko, czego nie ma w briefie, dla nich nie istnieje.

## Zasady

1. **Tylko to, co padło w rozmowie.** Nie uzupełniaj luk własnymi pomysłami. Luka to otwarte pytanie.
2. **Oznacz źródło każdej decyzji:**
   - `[Ustalone]` – użytkownik to powiedział lub wprost potwierdził,
   - `[Propozycja AI]` – wyszło od modelu i nie zostało wprost zatwierdzone („brzmi dobrze” do całości nie zatwierdza każdego szczegółu),
   - `[Świadoma decyzja]` – użytkownik wybrał to mimo omówionych alternatyw; recenzja zgłasza tu tylko poważne ryzyka.
3. **Nie przytakuj.** Jeśli w rozmowie zgodziłeś się na coś, co uważasz za słabe, napisz to teraz w sekcji „Do zakwestionowania”. Lepiej teraz niż po wdrożeniu.
4. **Odrzucone opcje wpisz zawsze**, z krótkim powodem. Inaczej wrócą w planie.
5. **Bez ocen.** Nie pisz, że brief lub pomysł jest dobry.
6. Pisz zwięźle: zdania poniżej 25 słów, konkrety zamiast przymiotników.
7. **Każde pytanie z propozycją odpowiedzi.** Gdy pytasz użytkownika (w rozmowie, w sekcji „Otwarte pytania” lub przy przeglądzie briefu), zawsze dopisz konkretną propozycję odpowiedzi i krótki powód, żeby mógł ją po prostu potwierdzić („OK” / „potwierdzam”) albo podać własną. Propozycja staje się `[Ustalone]` dopiero po potwierdzeniu.

## Szablon

Wszystkie 9 nagłówków poniżej są obowiązkowe dla kontroli formalnej procesu planowania (E1). Jeśli jakaś sekcja naprawdę nie dotyczyła rozmowy, zostaw nagłówek i wpisz „brak”.

```markdown
# Brief: <nazwa>

Data: <RRRR-MM-DD> · Projekt: <nazwa lub „nowy”> · Typ: <projekt | funkcja | zmiana>

## Cel
Jedno–trzy zdania: co ma powstać, dla kogo i jaki problem rozwiązuje.

## Użytkownicy i kontekst użycia
Kto, gdzie, na jakim urządzeniu, w jakich warunkach.

## Zakres
- W zakresie: …
- Poza zakresem: …

## Decyzje
- [Ustalone] … – dlaczego
- [Propozycja AI] … – dlaczego
- [Świadoma decyzja] … – dlaczego, jakie alternatywy odrzucono

## Ograniczenia
Czas, budżet, technologia, narzędzia, zgodność z istniejącym systemem.

## Kryteria sukcesu
Sprawdzalne: po czym poznamy, że cel jest osiągnięty.

## Odrzucone opcje
- … – powód

## Do zakwestionowania
3–7 punktów, w których model widzi ryzyko albo zna sprawdzone lepsze rozwiązanie. Dla każdego: co budzi wątpliwość, dlaczego, jaka alternatywa.

## Otwarte pytania
- <pytanie> · Propozycja: <proponowana odpowiedź> (dlaczego: <krótko>)
```

## Kroki

1. Przejrzyj całą rozmowę, także jej początek. Wypisz decyzje, ograniczenia i odrzucone opcje.
2. Sprawdź, czy któraś wcześniejsza decyzja nie została później zmieniona. Obowiązuje ostatnia wersja.
3. Wypełnij wszystkie 9 sekcji szablonu (w pustych wpisz „brak”).
4. Pokaż brief użytkownikowi i poproś o poprawki lub potwierdzenie. Wskaż wprost punkty `[Propozycja AI]` oraz otwarte pytania z Twoimi propozycjami odpowiedzi, żeby użytkownik mógł potwierdzić je w całości albo zmienić wybrane punkty.
5. Po potwierdzeniu zapisz brief tam, gdzie wskazuje adapter projektu: dokument lub zadanie w Linear z etykietą `brief` albo plik `docs/plany/brief-<nazwa>.md` w repozytorium. Gdy nie masz dostępu do miejsca docelowego, podaj gotowy blok markdown do wklejenia.
6. Napisz jednym zdaniem, co uruchomi się dalej: recenzja briefu, potem planowanie.
