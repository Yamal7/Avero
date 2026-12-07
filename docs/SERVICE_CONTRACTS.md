# Umowy serwisowe

Skupiony wycinek M1.8 / KRA-41. Źródło produktowe: Notion » [Model biznesowy v1.0](https://app.notion.com/p/26b16ca4e0f580cd8bbdd18ee6087925) (abonament serwisowy → cykliczne przeglądy, SLA) oraz makieta `docs/design/screens/11-przeglady-umowy.md`.

## Zakres tej wersji

- Lista i karta umowy (`/dashboard/contracts`), szkic → aktywacja → anulowanie.
- Numer `UM-RRRR-NNN`, klient, okres, ryczałt roczny netto, czas reakcji (1–168 h), cykl przeglądów, zakres, objęte instalacje.
- Aktywacja tworzy aktywne plany przeglądów powiązane z umową (`maintenance_plans.contract_id`).
- Anulowanie wstrzymuje te plany.

Poza zakresem (zostaje w pełnym M1.8): F-gaz / CO₂e, SMS „poproś o termin”, planowanie trasy, wybór terminu przez klienta, waloryzacja / aneks, rentowność umowy.

## Obsługa

1. **Umowy** w menu Klienci → **Nowa umowa**.
2. Wybierz klienta, instalacje, okres, ryczałt (np. 590 zł jak w scenariuszu projektowym), SLA i cykl.
3. Zapisz szkic, sprawdź podsumowanie, **Aktywuj umowę**.
4. Otwórz **Przeglądy** — powinny pojawić się plany z tytułem `Przegląd umowy · …`.

Dostęp: administrator i biuro (`can_manage_crm`). Technik i portal nie zarządzają umowami.

## API

- `GET/POST /api/v1/service-contracts`
- `GET /api/v1/service-contracts/:id`
- `POST /api/v1/service-contracts/:id/activate` body `{ version }`
- `POST /api/v1/service-contracts/:id/cancel` body `{ version }`

Schematy Zod: `packages/api-client/src/service-contracts.ts`.

Migracje: `202612070001_service_contracts.sql`, `202612070002_service_contracts_list_shape.sql`.

## Weryfikacja

```sh
pnpm vitest run tests/service-contracts.test.ts
pnpm exec supabase db reset   # lokalnie; stosuje migracje
pnpm db:test                  # w tym 050_service_contracts.sql
pnpm typecheck && pnpm lint
pnpm dev --port 3100
```

W UI: utwórz szkic → aktywuj → sprawdź plany w Przeglądach → anuluj → plany wstrzymane.
