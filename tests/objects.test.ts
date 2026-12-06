import { describe, expect, it } from 'vitest';
import {
  objectDirectoryParamsSchema,
  objectDirectorySchema,
  objectDetailSchema,
  objectKindLabels,
} from '@hvac/api-client';
import { objectsSpec } from '@/lib/collection/specs';
import { objectDirectorySorts, objectDirectoryGroups, objectDirectoryViews, objectKinds } from '@hvac/api-client';

describe('M1.1 objects collection', () => {
  it('keeps spec values aligned with RPC enums', () => {
    expect(objectsSpec.sorts.map((s) => s.value).sort()).toEqual([...objectDirectorySorts].sort());
    expect(objectsSpec.groups.map((g) => g.value).sort()).toEqual([...objectDirectoryGroups].sort());
    expect(objectsSpec.views.map((v) => v.key).sort()).toEqual([...objectDirectoryViews].sort());
    const kinds = objectsSpec.filters.find((f) => f.key === 'kind');
    expect(kinds && kinds.kind === 'multi' && kinds.options?.map((o) => o.value).sort()).toEqual([...objectKinds].sort());
  });

  it('parses directory and detail payloads', () => {
    const item = {
      id: '11111111-1111-4111-8111-111111111111',
      number: 230,
      code: 'OB-0230',
      name: 'Hotel Oliwski · kuchnia',
      kind: 'hotel' as const,
      address: 'Opacka 12',
      city: 'Gdańsk',
      postalCode: '80-338',
      customerId: '22222222-2222-4222-8222-222222222222',
      customerName: 'Hotel Oliwski',
      deviceCount: 5,
      installationCount: 2,
      openTickets: 1,
      archivedAt: null,
      tCo2e: null,
      group: null,
    };
    expect(objectDirectorySchema.parse({ total: 1, groups: [], items: [item] }).items[0]?.code).toBe('OB-0230');
    expect(objectDirectoryParamsSchema.parse({
      p_search: '', p_view: 'all', p_page: 1, p_sort: 'name', p_group: 'none', p_kinds: [],
    }).p_view).toBe('all');
    expect(objectDetailSchema.parse({
      id: item.id,
      number: item.number,
      code: item.code,
      name: item.name,
      kind: item.kind,
      address: item.address,
      city: item.city,
      postalCode: item.postalCode,
      customerId: item.customerId,
      customerName: item.customerName,
      archivedAt: item.archivedAt,
      tCo2e: item.tCo2e,
      accessNotes: 'Zaplecze od Opackiej',
      installations: [],
      openTickets: [],
    }).kind).toBe('hotel');
    expect(objectKindLabels.hotel).toBe('Hotel');
  });
});
