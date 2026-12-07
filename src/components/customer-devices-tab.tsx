import Link from 'next/link';
import {
  customerDeviceDirectoryQuerySchema,
  deviceOperationalStatuses,
  type CustomerDeviceDirectory,
} from '@hvac/api-client';
import { Circle, Diamond, Square } from '@phosphor-icons/react/ssr';

const statusIcon = {
  ok: { Icon: Circle, label: deviceOperationalStatuses.ok, className: 'text-success' },
  fault: { Icon: Diamond, label: deviceOperationalStatuses.fault, className: 'text-danger' },
  off: { Icon: Square, label: deviceOperationalStatuses.off, className: 'text-tertiary' },
} as const;

export function CustomerDevicesTab({
  customerId,
  data,
  query,
}: {
  customerId: string;
  data: CustomerDeviceDirectory;
  query: { search?: string; status?: string; type?: string; page?: string };
}) {
  const parsed = customerDeviceDirectoryQuerySchema.safeParse({
    search: query.search,
    status: query.status,
    type: query.type,
    page: query.page,
  });
  const filters = parsed.success ? parsed.data : customerDeviceDirectoryQuerySchema.parse({});
  const href = (changes: Partial<typeof filters>) => {
    const next = { ...filters, ...changes, page: changes.page ?? 1 };
    const params = new URLSearchParams({ tab: 'devices', page: String(next.page) });
    if (next.search) params.set('search', next.search);
    if (next.status !== 'all') params.set('status', next.status);
    if (next.type) params.set('type', next.type);
    return `/dashboard/customers/${customerId}?${params}`;
  };

  const itemsByGroup = new Map<string, typeof data.items>();
  for (const item of data.items) {
    const list = itemsByGroup.get(item.group) ?? [];
    list.push(item);
    itemsByGroup.set(item.group, list);
  }
  const groups = data.groups.filter((g) => itemsByGroup.has(g.key));

  return (
    <div className="flex flex-col gap-4">
      <div>
        <div className="flex flex-wrap items-end gap-3">
          <form action={`/dashboard/customers/${customerId}`} className="flex min-w-48 flex-auto flex-wrap items-center gap-2">
            <input type="hidden" name="tab" value="devices" />
            <label className="sr-only" htmlFor="customer-device-search">
              Szukaj urządzeń
            </label>
            <input
              id="customer-device-search"
              name="search"
              defaultValue={filters.search}
              maxLength={200}
              placeholder="Nr, model, numer seryjny…"
              className="h-8 min-w-48 flex-auto rounded-md bg-raised px-3 text-small text-primary focus-visible:outline-2 focus-visible:outline-accent"
            />
            <input type="hidden" name="status" value={filters.status} />
            <input type="hidden" name="type" value={filters.type} />
            <button type="submit" className="h-8 rounded-md bg-subtle px-3 text-small font-medium text-primary hover:text-accent">
              Szukaj
            </button>
          </form>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Stan urządzenia">
            {(['all', 'ok', 'fault', 'off'] as const).map((value) => (
              <Link
                key={value}
                href={href({ status: value, page: 1 })}
                aria-current={filters.status === value ? 'true' : undefined}
                className={`h-8 inline-flex items-center rounded-md px-3 text-micro ${filters.status === value ? 'bg-subtle font-medium text-primary' : 'text-secondary hover:bg-subtle'}`}
              >
                {value === 'all' ? 'Wszystkie' : deviceOperationalStatuses[value]}
              </Link>
            ))}
          </div>
        </div>
        {data.types.length > 1 ? (
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Typ instalacji">
            <Link
              href={href({ type: '', page: 1 })}
              aria-current={!filters.type ? 'true' : undefined}
              className={`h-7 inline-flex items-center rounded-md px-2 text-micro ${!filters.type ? 'bg-subtle text-primary' : 'text-secondary hover:bg-subtle'}`}
            >
              Wszystkie typy
            </Link>
            {data.types.map((row) => (
              <Link
                key={row.type}
                href={href({ type: row.type, page: 1 })}
                aria-current={filters.type === row.type ? 'true' : undefined}
                className={`h-7 inline-flex items-center gap-1 rounded-md px-2 text-micro tabular-nums ${filters.type === row.type ? 'bg-subtle text-primary' : 'text-secondary hover:bg-subtle'}`}
              >
                <span>{row.type}</span>
                <span className="text-tertiary">{row.count}</span>
              </Link>
            ))}
          </div>
        ) : null}
      </div>

      {!parsed.success ? (
        <p role="status" className="m-0 text-micro text-secondary">
          Przywrócono domyślne filtry — parametry adresu były nieprawidłowe.
        </p>
      ) : null}

      <p className="m-0 text-micro text-tertiary">
        {data.total} urządzeń · lista wg obiektów. Karta urządzenia (pełna strona) — moduł M1.3.
      </p>

      {!data.items.length ? (
        <p className="m-0 text-small text-secondary">Brak urządzeń w tym widoku.</p>
      ) : (
        <div className="flex flex-col gap-6">
          {groups.map((group) => {
            const rows = itemsByGroup.get(group.key) ?? [];
            const location = rows[0];
            return (
              <section key={group.key} className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2 px-2">
                  <Link href={`/dashboard/objects/${group.key}`} className="font-mono text-micro text-tertiary tabular-nums hover:underline">
                    {location?.locationCode}
                  </Link>
                  <h3 className="m-0 text-small font-medium text-primary">
                    <Link href={`/dashboard/objects/${group.key}`} className="hover:underline">
                      {location?.locationName}
                    </Link>
                  </h3>
                  <span className="text-micro text-tertiary">{location?.locationCity}</span>
                  <span className="ml-auto font-mono text-micro text-tertiary tabular-nums">{group.count}</span>
                </div>
                <ul className="m-0 list-none space-y-1 p-0">
                  {rows.map((item) => {
                    const meta = statusIcon[item.status];
                    const Icon = meta.Icon;
                    return (
                      <li key={item.id}>
                        <Link
                          href={`/dashboard/installations/${item.installationId}/documents`}
                          title={`${item.manufacturer} ${item.model} · ${item.installationType}`}
                          className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-subtle focus-visible:outline-2 focus-visible:outline-accent"
                        >
                          <span className="w-20 shrink-0 truncate font-mono text-micro text-tertiary tabular-nums">{item.number}</span>
                          <span className="min-w-0 flex-auto">
                            <span className="block truncate font-medium text-primary">
                              {item.manufacturer}
                              {item.model ? ` ${item.model}` : ''}
                            </span>
                            <span className="block truncate text-micro text-secondary">
                              {item.installationType}
                              {item.serialNumber ? ` · SN ${item.serialNumber}` : ''}
                            </span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-micro text-secondary" title={meta.label}>
                            <Icon size={12} weight="fill" className={meta.className} aria-hidden />
                            <span>{meta.label}</span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      {data.total > filters.page * 40 ? (
        <nav className="flex justify-end" aria-label="Strony urządzeń">
          <Link href={href({ page: filters.page + 1 })} className="text-small text-secondary hover:text-primary">
            Następna strona →
          </Link>
        </nav>
      ) : filters.page > 1 ? (
        <nav className="flex justify-between" aria-label="Strony urządzeń">
          <Link href={href({ page: filters.page - 1 })} className="text-small text-secondary hover:text-primary">
            ← Poprzednia
          </Link>
        </nav>
      ) : null}
    </div>
  );
}