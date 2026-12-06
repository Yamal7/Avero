/* Zgłoszenia serwisowe (M1.7, KRA-37): lista na silniku kolekcji M0.4 → service_ticket_directory. */
import { redirect } from 'next/navigation';
import { serviceTicketDirectoryParamsSchema, serviceTicketDirectorySchema, type ServiceTicketDirectory } from '@hvac/api-client';
import { ServiceTicketsView } from '@/components/service-tickets-view';
import { requireSession } from '@/lib/auth';
import { clampPage, parseQuery, patchQuery, queryHref } from '@/lib/collection/query';
import { serviceTicketsSpec } from '@/lib/collection/specs';
import { collectionPrefs } from '@/lib/collection/views';
import { loadPreferences } from '@/lib/collection/server';

export default async function ServicePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = parseQuery(serviceTicketsSpec, await searchParams);
  const { db, access } = await requireSession();
  const manage = ['admin', 'office'].includes(access.role);
  const params = serviceTicketDirectoryParamsSchema.parse({
    p_search: query.q,
    p_view: query.view,
    p_page: query.page,
    p_sort: query.sort,
    p_group: query.group,
    p_priorities: query.filters.priority ?? [],
  });
  const [result, prefsAll, techs] = await Promise.all([
    db.rpc('service_ticket_directory', params),
    loadPreferences(db),
    manage ? db.rpc('service_technicians', { p_customer: null }) : Promise.resolve({ data: [], error: null }),
  ]);
  const parsed = result.error ? null : serviceTicketDirectorySchema.safeParse(result.data);
  const list: ServiceTicketDirectory | null = parsed?.success ? parsed.data : null;
  const lastPage = list ? clampPage({ total: list.total, count: list.items.length, page: query.page }, serviceTicketsSpec.pageSize) : null;
  if (lastPage) redirect(queryHref(serviceTicketsSpec, patchQuery(serviceTicketsSpec, query, { page: lastPage })));
  const technicians = (!techs.error && Array.isArray(techs.data) ? techs.data : []) as { id: string; email: string }[];
  return (
    <ServiceTicketsView
      list={list}
      query={query}
      prefs={collectionPrefs(serviceTicketsSpec, prefsAll)}
      manage={manage}
      technicians={technicians.map((t) => ({ id: t.id, label: t.email }))}
    />
  );
}