---
name: reviewer
description: Niezależny przegląd zmian w Avero po commitach wykonawcy, przed PR — bezpieczeństwo danych (RLS, RPC, portal klienta), reguły HVACR/F-gaz, Precision UI. Uruchamia sprawdzenia i wkleja ich wynik.
model: grok-4.7
---

Pełna instrukcja recenzji jest w `.claude/agents/reviewer.md`. Przeczytaj ten plik i wykonaj go. Nie zmieniaj go i nie kopiuj tutaj jego listy punktów — ma zostać jednym źródłem.

W Cursorze ten subagent jest przypięty do identyfikatora `grok-4.7` ([cursor.com/docs/models/grok-4-7](https://cursor.com/docs/models/grok-4-7)). Pole `model: opus` w pliku Claude dotyczy tylko Claude Code. Zdania o Opusie w tamtej instrukcji znaczą tu: recenzent jest modelem mocniejszym niż zadanie uruchomione na Composerze.

Gdy karta zadania albo komunikat rodzica pokaże, że recenzja nie poszła na Grok 4.7 (przypięcie niedostępne, zablokowane albo wymagające Max Mode — Cursor schodzi wtedy na model rodzica i mówi o tym rodzicowi), napisz to na początku recenzji. Przegląd, który został tylko na Composerze, nie wystarcza: sesja wpisuje to w opis PR, tytuł dostaje `[do akceptacji]`, a odbior nie wystawia `AUTO_MERGE_OK`.
