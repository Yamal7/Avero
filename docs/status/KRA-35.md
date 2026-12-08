Indeks: [docs/STATUS.md](../STATUS.md).

## M1.4 RW czynnika → ładunek (KRA-35)

**Zrobione.** Migracja `202612070008_rw_device_fgas.sql`: kolumna `stock_items.grade` (`fresh`/`reclaimed`), tabela `hvacr_fgas_journal`, helpery `hvacr_gwp_service_allowed` / `hvacr_assert_service_gwp`, RPC `apply_device_fgas_delta_from_document` (delta ładunku + dziennik + CO₂e/CRO), rozszerzenie `post_stock_document` (RW czynnik + urządzenie + pakiet HVACR), `correct_stock_document` (storno stanu, materiałów i ładunku). API `POST /api/v1/stock/documents/correct`, `save_stock_item` z `p_grade`. UI RW: podgląd skutków (magazyn, karta urządzenia, F-gaz/CRO, koszt), ostrzeżenie GWP; edycja pozycji — świeży/regenerowany.

**Świadome odstępstwa od makiety.**
- Odzysk czynnika z urządzenia (ujemna delta z operacji „odzysk”) — poza zakresem; RW z ważeniem zawsze **dodaje** ładunek (fill/topup/other).
- Podgląd CRO w oknie RW szacuje próg jak dla pompy ciepła (bez typu instalacji z karty) — dokładne CRO po zatwierdzeniu na karcie urządzenia.
- Koszt na zleceniu: materiał z `net_cents=0` jak dotychczas (brak ceny zakupu na pozycji magazynowej).
- UI korekty RW: RPC gotowe; osobny przycisk w historii ruchów nie jest w makiecie M1.4 — korekta przez API/testy.
