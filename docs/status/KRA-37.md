Indeks: [docs/STATUS.md](../STATUS.md).

## M1.7 Zgłoszenia (KRA-37)

**Zrobione.** Migracja `202612060003_service_tickets_collection.sql` (RPC `service_ticket_directory`, `service_ticket_preview`, `assign_and_schedule_service_ticket`; test `053_service_tickets_collection.sql`). API: schematy w `packages/api-client/src/collections.ts`, konfiguracja `serviceTicketsSpec`, ekran `src/components/service-tickets-view.tsx` + `page.tsx` / `loading.tsx`, akcje serwerowe w `service/actions.ts`. Karta `/dashboard/service/[id]` i tworzenie `/dashboard/service/new` bez zmian.

**Świadome odstępstwa od makiety.**
- Widok „Z umów” i pole `hasContract` są puste do M1.8 (umowy / SLA z umowy).
- „Reakcja” to pełne godziny od utworzenia zgłoszenia (bez odliczania SLA umowy).
- Źródło zgłoszenia w tabeli: stała ikona „wewnętrzne” (`source: internal`) — kanały e-mail / portal / Skrzynka poza zakresem.
- Moduł Skrzynka (M3.6) nie jest częścią tego modułu.
- `objectName` w RPC: `locations.name` z fallbackiem na adres (po M1.1).
- `service_ticket_preview` wymaga personelu (`staff_users`); klient portalu dostaje `42501` (test pgTAP).
