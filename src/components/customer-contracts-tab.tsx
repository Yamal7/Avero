import Link from 'next/link';
import { serviceContractStatuses, type ServiceContractRow } from '@hvac/api-client';
import { catalogMoney } from '@/lib/catalog/format';

export function CustomerContractsTab({ items, total }: { items: ServiceContractRow[]; total: number }) {
  if (!items.length) {
    return (
      <div>
        <h2 className="m-0 text-small font-medium text-primary">Umowy serwisowe</h2>
        <p className="mt-2 text-small text-secondary">Brak umów przypisanych do tego klienta.</p>
        <Link href="/dashboard/contracts/new" className="mt-3 inline-flex text-small text-accent hover:underline">
          Utwórz umowę →
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 text-small font-medium text-primary">Umowy serwisowe</h2>
        <span className="font-mono text-micro text-tertiary tabular-nums">{total}</span>
        <Link href="/dashboard/contracts/new" className="ml-auto text-micro text-secondary hover:text-primary hover:underline">
          Nowa umowa
        </Link>
      </div>
      <ul className="m-0 list-none space-y-2 p-0">
        {items.map((row) => (
          <li key={row.id}>
            <Link
              href={`/dashboard/contracts/${row.id}`}
              className="flex flex-col gap-1 rounded-md px-2 py-2 hover:bg-subtle focus-visible:outline-2 focus-visible:outline-accent sm:flex-row sm:flex-wrap sm:items-center sm:gap-3"
            >
              <span className="min-w-0 flex-auto">
                <span className="font-mono text-micro text-tertiary tabular-nums">{row.code}</span>
                <span className="mt-1 block font-medium text-primary">{row.title}</span>
                <span className="text-micro text-secondary">
                  {row.startsOn} → {row.endsOn} · {row.installationCount} instalacji
                </span>
              </span>
              <span className="text-micro text-secondary sm:ml-auto">{serviceContractStatuses[row.status]}</span>
              <span className="font-mono text-small tabular-nums text-primary sm:text-right">
                {catalogMoney(row.annualFeeCents)} / rok · SLA {row.reactionHours} h
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}