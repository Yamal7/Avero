import { expect, it } from 'vitest';
import {
  serviceContractCode,
  serviceContractQuerySchema,
  serviceContractSaveSchema,
} from '@hvac/api-client';

const id = 'a0000000-0000-4000-8000-000000000001';
const base = {
  id,
  version: null,
  customerId: id,
  title: 'Pakiet przeglądów',
  startsOn: '2026-01-01',
  endsOn: '2026-12-31',
  annualFeeCents: 59000,
  reactionHours: 4,
  intervalMonths: 12,
  scopeNote: 'Przeglądy okresowe',
  installationIds: [id],
};

it('accepts a valid draft payload and rejects broken periods or empty coverage', () => {
  expect(serviceContractSaveSchema.safeParse(base).success).toBe(true);
  for (const input of [
    { ...base, title: ' ' },
    { ...base, endsOn: '2025-12-31' },
    { ...base, reactionHours: 0 },
    { ...base, intervalMonths: 121 },
    { ...base, annualFeeCents: -1 },
    { ...base, installationIds: [] },
    { ...base, installationIds: [id, id] },
    { ...base, version: -1 },
  ]) {
    expect(serviceContractSaveSchema.safeParse(input).success).toBe(false);
  }
});

it('formats UM codes from year and counter', () => {
  expect(serviceContractCode(31, '2026-03-01')).toBe('UM-2026-031');
  expect(serviceContractCode(1, '2027-01-15')).toBe('UM-2027-001');
});

it('validates list filters without extra fields', () => {
  expect(serviceContractQuerySchema.parse({})).toMatchObject({ status: 'open', page: 1, search: '' });
  expect(serviceContractQuerySchema.safeParse({ page: '0' }).success).toBe(false);
  expect(serviceContractQuerySchema.safeParse({ status: 'unknown' }).success).toBe(false);
  expect(serviceContractQuerySchema.safeParse({ customerId: 'forged' }).success).toBe(false);
  expect(serviceContractQuerySchema.parse({ customerId: id }).customerId).toBe(id);
});
