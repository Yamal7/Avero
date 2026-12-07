import Link from 'next/link';
import { serviceContractListSchema, serviceContractQuerySchema, serviceContractStatuses } from '@hvac/api-client';
import { requireStaff } from '@/lib/auth';
import { ListHeader, ListSearch, ListTabs, ListTable } from '@/components/list-layout';
import { RecordActions } from '@/components/record-actions';
import { Icon } from '@/components/icon';
import { catalogMoney } from '@/lib/catalog/format';

export default async function ContractsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string; page?: string }>;
}) {
  const raw = await searchParams;
  const parsed = serviceContractQuerySchema.safeParse(raw);
  const input = parsed.success ? parsed.data : serviceContractQuerySchema.parse({});
  const { db } = await requireStaff();
  const result = await db.rpc('list_service_contracts', {
    p_search: input.search,
    p_status: input.status,
    p_page: input.page,
    p_customer: input.customerId ?? null,
  });
  if (result.error) throw new Error('Nie udało się pobrać umów serwisowych.');
  const list = serviceContractListSchema.parse({ ...result.data, apiVersion: '1', page: input.page, pageSize: 25 });
  const href = (changes: Partial<typeof input>) =>
    `/dashboard/contracts?${new URLSearchParams({ ...input, ...changes, page: String(changes.page ?? 1) })}`;

  return (
    <main className="list-page">
      <ListHeader category="Klienci" title="Umowy serwisowe">
        <Link className="button" href="/dashboard/contracts/new">
          <Icon name="plus" size={19} />
          Nowa umowa
        </Link>
      </ListHeader>
      <div className="list-toolbar">
        <ListSearch
          action="/dashboard/contracts"
          name="search"
          value={input.search}
          placeholder="Szukaj numeru, klienta lub tytułu"
          hidden={{ status: input.status }}
        />
        <ListTabs
          label="Status umów"
          items={Object.entries({
            open: 'Otwarte',
            draft: 'Szkice',
            active: 'Aktywne',
            expired: 'Wygasłe',
            cancelled: 'Anulowane',
            all: 'Wszystkie',
          }).map(([value, label]) => ({
            label,
            href: href({ status: value as typeof input.status }),
            active: input.status === value,
          }))}
        />
      </div>
      {!parsed.success && (
        <p role="status" className="muted">
          Przywrócono domyślne filtry — parametry adresu były nieprawidłowe.
        </p>
      )}
      <p className="muted">
        Szkice: {list.summary.draft} · Aktywne: {list.summary.active} · Wygasłe: {list.summary.expired} · Anulowane:{' '}
        {list.summary.cancelled}
      </p>
      <ListTable label="Lista umów serwisowych">
        <thead>
          <tr>
            <th>Umowa</th>
            <th>Klient</th>
            <th>Okres</th>
            <th>Ryczałt</th>
            <th>SLA</th>
            <th>
              <span className="sr-only">Działania</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {list.items.map((item) => (
            <tr key={item.id}>
              <td>
                <Link className="list-record-title" href={`/dashboard/contracts/${item.id}`}>
                  {item.code} · {item.title}
                </Link>
                <span className="list-record-subtitle">
                  {serviceContractStatuses[item.status]} · {item.installationCount} instalacji · cykl {item.intervalMonths} mies.
                </span>
              </td>
              <td>{item.customerName}</td>
              <td>
                {item.startsOn}
                <span className="list-record-subtitle">do {item.endsOn}</span>
              </td>
              <td className="catalog-price">
                <strong>{catalogMoney(item.annualFeeCents)}</strong>
                <span className="list-record-subtitle">netto / rok</span>
              </td>
              <td>{item.reactionHours} h</td>
              <td className="list-actions">
                <RecordActions label={item.code}>
                  <Link href={`/dashboard/contracts/${item.id}`}>
                    Otwórz umowę
                    <Icon name="arrow" size={18} />
                  </Link>
                </RecordActions>
              </td>
            </tr>
          ))}
        </tbody>
      </ListTable>
      {!list.items.length && (
        <div className="list-empty">
          <Icon name="contract" size={32} />
          <h2>Brak umów w tym widoku</h2>
          <p>
            {input.search || input.status !== 'open'
              ? 'Zmień filtr lub wyszukiwanie.'
              : 'Dodaj szkic umowy z ryczałtem, SLA i listą instalacji, potem aktywuj — powstaną plany przeglądów.'}
          </p>
          {input.status === 'open' && !input.search && <Link href="/dashboard/contracts/new">Utwórz pierwszą umowę →</Link>}
        </div>
      )}
      <div className="list-footer">
        <span className="muted">
          Wyniki: {list.total} · dzień odniesienia {list.today}
        </span>
        <div className="pagination">
          {input.page > 1 && <Link href={href({ page: input.page - 1 })}>← Poprzednia</Link>}
          <span>Strona {input.page}</span>
          {input.page * 25 < list.total && <Link href={href({ page: input.page + 1 })}>Następna →</Link>}
        </div>
      </div>
    </main>
  );
}
