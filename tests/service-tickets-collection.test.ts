import { describe, expect, it } from 'vitest';
import { serviceTicketDirectoryParamsSchema, serviceTicketDirectorySchema, serviceTicketPreviewSchema } from '@hvac/api-client';
import { parseQuery, queryHref } from '@/lib/collection/query';
import { serviceTicketsSpec } from '@/lib/collection/specs';
import { collectionLayout } from '@/lib/collection/views';

describe('zgłoszenia — kolekcja', () => {
  it('parsuje zapytanie widoku otwartych z grupowaniem po statusie', () => {
    const q = parseQuery(serviceTicketsSpec, new URLSearchParams([['view', 'open'], ['sort', 'reaction'], ['group', 'status'], ['priority', 'high'], ['priority', 'normal']]));
    expect(q.view).toBe('open');
    expect(q.group).toBe('status');
    expect(q.filters.priority).toEqual(expect.arrayContaining(['high', 'normal']));
    const params = serviceTicketDirectoryParamsSchema.parse({
      p_search: q.q, p_view: q.view, p_page: q.page, p_sort: q.sort, p_group: q.group, p_priorities: q.filters.priority ?? [],
    });
    expect(params.p_view).toBe('open');
    expect(params.p_priorities).toContain('high');
  });

  it('waliduje odpowiedź katalogu i podglądu', () => {
    const list = serviceTicketDirectorySchema.parse({
      total: 1,
      counts: { open: 1, unassigned: 1, from_contracts: 0, closed: 0 },
      groups: [{ key: 'new', label: 'Nowe', count: 1 }],
      items: [{
        id: 'f4000000-0000-4000-8000-000000000001', number: 1, code: 'ZG-0001', subject: 'Test', status: 'new', priority: 'normal',
        createdAt: '2026-11-01T08:00:00Z', customerId: 'c4000000-0000-4000-8000-000000000001', customerName: 'Klient',
        address: 'Adres', city: 'Miasto', objectName: 'Adres', installationType: 'split', assignedTo: null, assignedLabel: null,
        visitAt: null, visitId: null, reactionHours: 4, hasContract: false, source: 'internal', group: 'new',
      }],
    });
    expect(list.items).toHaveLength(1);
    const item = list.items[0]!;
    expect(serviceTicketPreviewSchema.safeParse({
      id: item.id, number: item.number, code: item.code, subject: item.subject, description: 'Opis',
      status: item.status, priority: item.priority, createdAt: item.createdAt, customerId: item.customerId,
      customerName: item.customerName, address: item.address, city: item.city, objectName: item.objectName,
      installationType: item.installationType, assignedTo: item.assignedTo, assignedLabel: item.assignedLabel,
      reactionHours: item.reactionHours, hasContract: false, source: 'internal', statusLabel: 'Nowe',
      statusPath: [{ key: 'received', label: 'Przyjęte', done: true }],
      suggestedTechnician: { id: 'a4000000-0000-4000-8000-000000000002', label: 'tech@test' },
      suggestedLocalStart: '2026-11-04T09:00', visit: null, protocolPublished: false,
    }).success).toBe(true);
  });

  it('buduje układ kolumn i adres paginacji', () => {
    expect(() => collectionLayout(serviceTicketsSpec, null)).not.toThrow();
    const href = queryHref(serviceTicketsSpec, parseQuery(serviceTicketsSpec, { view: 'unassigned', page: '2' }));
    expect(href).toContain('view=unassigned');
    expect(href).toContain('page=2');
  });
});