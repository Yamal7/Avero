# Katalog etapów

Etapy, ścieżki zadań i słowniki rdzenia workflow. Tekst jest neutralny: role zamiast imion, parametry adaptera zamiast nazw i poleceń projektu.

| Etap | Kto | Co musi powstać | Kiedy obowiązkowy |
| --- | --- | --- | --- |
| `implementacja` | wykonawca (agent kodujący w sesji albo w jobie CI) | commity na gałęzi zadania, testy razem z kodem | zadanie zmienia kod, skrypt albo workflow |
| `testy` | wykonawca + CI | zielone polecenie `polecenia_weryfikacji.szybka` z adaptera (`polecenia_weryfikacji.pelna` przy zmianach bazy danych) i wymagane kontrole CI projektu; dla workflowów: etap 1 reguły D13 | po `implementacja` |
| `recenzja-kodu` | recenzent w sesji; od T27 także recenzja CI | raport recenzji w PR | po `testy` |
| `recenzja-designu` | zrzuty interfejsu (jasny, ciemny) oceniane przez właściciela; model-recenzent dopiero po pilotażu (E3.8) | zrzuty dołączone do PR | zadanie zmienia UI (etap opcjonalny dla projektów bez UI) |
| `odbior` | subagent odbioru albo krok odbioru agenta | werdykt w opisie PR | **każdy PR agenta**, także dokumentacyjny |
| `dokumentacja` | wykonawca | zmiana tylko plików tekstowych procedur/konfiguracji agentów; zielone CI | zadanie bez kodu |
| `konfiguracja-reczna` | właściciel | krok w panelu usługi (repozytorium, tracker zadań, hosting, narzędzie agentów); dowód w komentarzu zadania; bez PR | zadanie wymaga uprawnień właściciela lub sekretów |
| `operacja-orkiestratora` | orkiestrator przez API (tracker, repozytorium), bez zmiany kodu | dowód w komentarzu zadania | zmiana danych w narzędziach |
| `pilotaz` | orkiestrator + role + właściciel | przejście procesu na realnej funkcji z dziennikiem | zadania pilotażu |
| `przeglad-wlasciciela` | właściciel | scalenie PR albo decyzja bramy; w zadaniu z polem „Etap 2 (D13)” zamknięcie zadania dopiero po komentarzu z linkiem do przebiegu etapu 2 | każde zadanie z PR i każda brama faz |

Reguła ścieżek: każde zadanie z PR agenta kończy się `… → odbior → przeglad-wlasciciela`; zadanie z UI ma `recenzja-designu` przed `odbior`.

Reguła D13 (workflowy uruchamiane tylko z gałęzi domyślnej). Dotyczy zadań, których kryterium wymaga przebiegu, jaki GitHub uruchamia wyłącznie z pliku workflowu na gałęzi domyślnej albo z commitu po scaleniu (`workflow_dispatch` i `schedule` nowego pliku, zdarzenia `issues`, `schedule`, tag zakładany po scaleniu, zmiana konfiguracji czytanej z gałęzi domyślnej). Takie zadanie ma pole „Etap 2 (D13)” i kryterium w dwóch częściach:
- **Etap 1 — przed scaleniem:** testy jednostkowe logiki, walidacja workflowu (`actionlint`; od T13 w kontroli „Rdzeń”), zielone CI; nowa ścieżka za zmienną repozytorium wyłączoną domyślnie (brak zmiennej = wyłączona). PR odwołuje się do zadania bez zamykania (`Part of <klucz>-<nr>`) i ma sekcję „## Etap 2 (D13)” z opisem przebiegu do wykonania.
- **Etap 2 — po scaleniu:** właściciel włącza zmienną (jeśli zadanie jej używa), orkiestrator uruchamia przebieg na żywo z gałęzi domyślnej i wkleja link do przebiegu (i do wyniku: PR, komentarza, commita) w komentarzu zadania w trackerze. Zadanie zamyka się dopiero po tym komentarzu. Porażka: właściciel wyłącza zmienną, poprawka idzie kolejnym PR w tym samym zadaniu.

Słownik wykonawców. Pole „Wykonawca” ma postać `- Wykonawca: <etykieta>` albo `- Wykonawca: <etykieta> · wspólnie z: <etykieta>[, <etykieta>]`, gdzie każda etykieta jest zapisana jako kod i pochodzi z tabeli:

| Etykieta | Kto wykonuje | Etykieta w trackerze |
| --- | --- | --- |
| `agent:claude` | agent Claude Code (sesja w Actions) | `agent:claude` |
| `agent:cursor` | agent Cursor (job Cursor CLI w Actions albo agent uruchomiony przez orkiestratora) | `agent:cursor` |
| `wykonawca:wlasciciel` | właściciel (kroki ręczne, decyzje bram) | `wykonawca:wlasciciel` |
| `wykonawca:orkiestrator` | orkiestrator (operacje przez API, prowadzenie pilotażu) | `wykonawca:orkiestrator` |

Mapowanie: wykonawca główny → dokładnie jedna etykieta w trackerze; „wspólnie z” → linia „Współwykonawcy: …” w opisie zadania, bez etykiety. Wartość spoza słownika, brak pola, druga etykieta główna albo tekst poza tym formatem → parser E8 (T24) zgłasza błąd z numerem zadania i nie tworzy żadnego zadania. Pole „Etap 2 (D13)” ma postać `- Etap 2 (D13): <przebieg na żywo>; zmienna: <NAZWA_ZMIENNEJ | brak>` i mapuje się na etykietę `etap-2-main`.

Słownik trudności. Pole „Trudność” zadania jest opcjonalne i ma postać `- Trudność: <niska | średnia | wysoka>`; brak pola = `średnia`; każda inna wartość → błąd parsera E8 (T24). Mapuje się na dokładnie jedną etykietę `trudność:<wartość>`. Trudność wybiera planista według reguły: `wysoka` — zmiana wspólnej architektury, uprawnień i danych wrażliwych, reguł zablokowanych w projekcie albo zadanie, które już raz wróciło po trzeciej rundzie poprawek; `niska` — zmiana jednego pliku tekstowego lub drobna poprawka bez wpływu na zachowanie; reszta `średnia`. Model dla roli i trudności wskazuje tabela w adapterze (`role_modele`).
