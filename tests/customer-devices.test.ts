import { expect, it } from 'vitest';
import {
  customerDeviceDirectoryQuerySchema,
  customerDeviceDirectorySchema,
  customerLocationListSchema,
  deviceOperationalStatuses,
} from '@hvac/api-client';

const sampleItem = {
  id: 'a0000000-0000-4000-8000-000000000001',
  number: 'FTXA25',
  manufacturer: 'Daikin',
  model: 'FTXA25',
  serialNumber: 'SN-1',
  status: 'ok' as const,
  installationId: 'b0000000-0000-4000-8000-000000000001',
  installationType: 'Klimatyzacja',
  locationId: 'c0000000-0000-4000-8000-000000000001',
  locationCode: 'OB-0001',
  locationName: 'Hotel',
  locationCity: 'Gdańsk',
  group: 'c0000000-0000-4000-8000-000000000001',
};

it('parses grouped customer device directory payloads', () => {
  expect(
    customerDeviceDirectorySchema.parse({
      total: 1,
      groups: [{ key: sampleItem.locationId, label: 'OB-0001 · Hotel', count: 1 }],
      items: [sampleItem],
      types: [{ type: 'Klimatyzacja', count: 1 }],
    }).items[0].status,
  ).toBe('ok');
  expect(deviceOperationalStatuses.fault).toBe('Awaria');
});

it('validates directory filters and location list shape', () => {
  expect(customerDeviceDirectoryQuerySchema.parse({ search: 'SN', status: 'fault', type: 'Pompa', page: '2' })).toEqual({
    search: 'SN',
    status: 'fault',
    type: 'Pompa',
    page: 2,
  });
  expect(customerDeviceDirectoryQuerySchema.safeParse({ status: 'broken' }).success).toBe(false);
  expect(
    customerLocationListSchema.parse({
      total: 1,
      items: [
        {
          id: sampleItem.locationId,
          number: 1,
          code: 'OB-0001',
          name: 'Hotel',
          kind: 'hotel',
          address: 'Ulica 1',
          city: 'Gdańsk',
          postalCode: '80-001',
          installationCount: 2,
          deviceCount: 3,
          archivedAt: null,
        },
      ],
    }).total,
  ).toBe(1);
});