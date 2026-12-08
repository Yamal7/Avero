Indeks: [docs/STATUS.md](../STATUS.md).

## M1.2 Karta firmy (KRA-64)

**Zrobione.** Migracja `202612070003_customer_devices.sql` (`devices.status`, `customer_location_list`, `customer_device_directory`, `customer_contract_expiring`, `list_service_contracts` z `p_customer`; test `054_customer_devices.sql`). API: `packages/api-client/src/customer-devices.ts`, testy Vitest `tests/customer-devices.test.ts`. UI: zakładki na `customers/[id]/page.tsx`, komponenty `customer-objects-tab`, `customer-devices-tab`, `customer-contracts-tab`.

**Świadome odstępstwa od makiety.**
- Zakładka **Historia F-gaz** — nadal poza zakresem (lista na karcie firmy w osobnym kroku).
- Kolumna „Nr” na liście urządzeń: UR-n po backfillu numeracji; starsze wpisy bez numeru zachowują skrót z modelu/SN.
- Zakładka **Umowy** i alert o wygasającej umowie tylko dla biura (`can_manage_crm`); technik widzi Obiekty/Urządzenia/Zlecenia bez kwot umowy.
- Dodatkowe zakładki CRM (Zgłoszenia, Oferty, Zadania, Notatki, Osoby) zostają po zakładkach planu — edycja lokalizacji/instalacji/urządzeń z dawnej zakładki „Obiekty i urządzenia” przeniesiona na kartę obiektu OB-… i protokoły (bez formularzy na tej karcie).
- Filtry F-gaz na liście urządzeń klienta — M1.3b lub dokończenie listy urządzeń.
