Indeks: [docs/STATUS.md](../STATUS.md).

## M1.3 Karta urządzenia (KRA-34)

**Zrobione.** Migracje `202612070004_hvacr_device_fgas.sql`, `202612070005_hvacr_device_fgas_guard_next_due.sql`, `202612070007_hvacr_fgas_trigger_grants.sql` (+ `202612070006_service_contract_code_search_path.sql` przy okazji): `devices.device_number` + UR-n (licznik `device`), `hvacr_device_fgas` z RLS, helpery SQL (`hvacr_t_co2e`, `hvacr_leak_interval_months`, `hvacr_cro_eval`, czynniki naturalne R290/R600a/R744/R717), `device_detail`, `apply_device_fgas_from_document`, wyzwalacz blokujący UPDATE pól zablokowanych (w tym `next_due`) poza dokumentem. Test pgTAP `055_device_fgas.sql`. TS `src/lib/hvacr/fgas.ts` + Vitest `tests/fgas-thresholds.test.ts`. API `packages/api-client/src/device-detail.ts`. UI `/dashboard/devices/[id]`: rdzeń `DeviceDetailView` przyjmuje slot `fgasSection`; kompozycja w `page.tsx` ładuje `HvacrDeviceFgasSection` z pakietu gdy `extensionsForOrg` / `hvacr.device.fgas`. Linki z zakładki Urządzenia klienta i karty obiektu.

**Świadome odstępstwa od makiety.**
- Zakładka **Historia F-gaz** na karcie firmy, filtry „Tylko z obowiązkiem F-gaz” / czynnik na liście — odłożone (nie blokują scalenia).
- Pełny dziennik operacji F-gaz i wpisy CRO ze statusem — odłożone (tylko kapsułka CRO i kontrola szczelności).
- Parametry pracy (przed/po naprawie z normą), historia serwisu z dokumentami, zdjęcia, układ zasilania — sekcja informacyjna / M1.5.
- RW → ładunek na żywo — zrobione w M1.4.
- Kolumna t CO₂e na liście obiektów nadal „—” (kolumna pakietu `hvacr.objects.tco2e` bez danych agregatu).
