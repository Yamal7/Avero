import Link from 'next/link';
import { objectKindLabels, type CustomerLocationRow } from '@hvac/api-client';
import { Buildings, Cube, MapPin } from '@phosphor-icons/react/ssr';

export function CustomerObjectsTab({ items, total }: { items: CustomerLocationRow[]; total: number }) {
  if (!items.length) {
    return (
      <div className="flex flex-col items-start gap-2 py-4">
        <p className="m-0 text-small text-secondary">Ten klient nie ma jeszcze obiektów.</p>
        <p className="m-0 text-micro text-tertiary">Obiekt to lokalizacja z numerem OB-… — dodasz go w edycji klienta lub przy protokole uruchomienia.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 text-small font-medium text-primary">Obiekty klienta</h2>
        <span className="font-mono text-micro text-tertiary tabular-nums">{total}</span>
      </div>
      <ul className="m-0 list-none space-y-2 p-0">
        {items.map((row) => (
          <li key={row.id}>
            <Link
              href={`/dashboard/objects/${row.id}`}
              className="flex flex-wrap items-center gap-3 rounded-md px-2 py-2 hover:bg-subtle focus-visible:outline-2 focus-visible:outline-accent"
            >
              <span className="inline-flex w-20 shrink-0 font-mono text-micro text-tertiary tabular-nums">{row.code}</span>
              <span className="min-w-0 flex-auto">
                <span className="block truncate font-medium text-primary">{row.name}</span>
                <span className="mt-1 flex flex-wrap items-center gap-2 text-micro text-secondary">
                  <MapPin size={12} className="shrink-0 text-ic-red" aria-hidden />
                  <span className="truncate">
                    {row.address}, {row.postalCode ? `${row.postalCode} ` : ''}
                    {row.city}
                  </span>
                  <span aria-hidden>·</span>
                  <Buildings size={12} className="shrink-0 text-ic-indigo" aria-hidden />
                  <span>{objectKindLabels[row.kind]}</span>
                </span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-2 text-micro text-tertiary">
                <Cube size={12} aria-hidden />
                <span className="tabular-nums">{row.deviceCount}</span>
              </span>
              {row.archivedAt ? <span className="rounded-md bg-subtle px-2 py-1 text-micro text-tertiary">Archiwum</span> : null}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}