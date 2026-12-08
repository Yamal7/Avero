Indeks: [docs/STATUS.md](../STATUS.md).

## M0.5 Rejestr rozszerzeń (KRA-29)

**Co jest gdzie.**
- `src/lib/extensions/` — typy punktów, `resolveExtensions` (rdzeń bez importu pakietów), `catalog.ts` (jedyny loader pakietów), `server.ts` (RPC → rejestr).
- `src/packages/hvacr/` — manifest P:HVACR (typy, sekcje F-gaz, kolumny, reguły GWP/kontroli, szablony, widżety, słownik, uprawnienia).
- Migracja `202612060001_org_packages.sql`: `org_packages`, `hvacr_dictionary`, RPC; seed HVACR włączony dla Kranz HVACR.
- API: `GET /api/v1/packages`, `GET /api/v1/packages?view=extensions`, `PUT /api/v1/packages` (admin; wyłączenie wymaga `confirm: true`).
- Testy: `tests/extensions.test.ts`, `supabase/tests/051_org_packages.sql`.

**Odstępstwa.**
- Kategoria magazynu `refrigerant` i pola GWP/`grade` w `stock_items` zostają w schemacie rdzenia (pełne wyodrębnienie do tabel `hvacr_*` — M3.2). Egzekucja GWP > 2500 w SQL — zrobione w M1.4.
- Ekran Ustawienia → Moduły i pakiety (M3.2) nie jest zbudowany — zarządzanie przez API.
- „Busy” w makietach: w kodzie UI magazynu „samochód” / domyślna nazwa `Bus …` → „pojazd” / `Pojazd …`; widok kolekcji „W pojazdach”.

**Pytania do projektu.** Czy kategorię `refrigerant` w magazynie przenosić do pakietu (osobna migracja danych), czy zostawić w rdzeniu jako „pozycja z partią/jednostką”, a HVACR dokłada tylko reguły i etykiety?
