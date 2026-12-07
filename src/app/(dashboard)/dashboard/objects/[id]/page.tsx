/* M1.1 Karta obiektu OB-… */
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { objectDetailSchema, objectKindLabels } from '@hvac/api-client';
import { requireSession } from '@/lib/auth';
import { buttonClasses } from '@/components/ui/button';
import { Buildings, MapPin, Cube, WarningCircle } from '@phosphor-icons/react/ssr';

export default async function ObjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db } = await requireSession();
  const detail = await db.rpc('object_detail', { p_id: id });
  if (detail.error?.code === '42501' || detail.error?.code === 'P0001') notFound();
  if (detail.error) throw new Error('Nie udało się pobrać obiektu.');
  const object = objectDetailSchema.parse(detail.data);
  const maps = `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${object.address}, ${object.city}`)}`;

  return (
    <main className="mx-auto flex w-full max-w-180 flex-col gap-4 p-4">
      <nav className="flex flex-wrap items-center gap-2 text-small text-secondary">
        <Link href="/dashboard/objects" className="hover:text-primary hover:underline">Obiekty</Link>
        <span aria-hidden className="text-tertiary">/</span>
        <span className="font-mono tabular-nums text-tertiary">{object.code}</span>
      </nav>

      <header className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-auto">
          <p className="m-0 font-mono text-micro text-tertiary tabular-nums">{object.code}</p>
          <h1 className="m-0 text-title font-semibold text-primary">{object.name}</h1>
          <p className="m-0 mt-1 flex flex-wrap items-center gap-2 text-small text-secondary">
            <MapPin size={14} className="shrink-0 text-ic-red" aria-hidden />
            <span>{object.address}, {object.postalCode ? `${object.postalCode} ` : ''}{object.city}</span>
            <span aria-hidden>·</span>
            <Buildings size={14} className="shrink-0 text-ic-indigo" aria-hidden />
            <Link href={`/dashboard/customers/${object.customerId}`} className="hover:underline">{object.customerName}</Link>
            <span aria-hidden>·</span>
            <span>{objectKindLabels[object.kind]}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a className={buttonClasses({ size: 'sm' })} href={maps} target="_blank" rel="noreferrer">Nawiguj</a>
          <Link className={buttonClasses({ size: 'sm', variant: 'pri' })} href={`/dashboard/service?customer=${object.customerId}`}>Nowe zgłoszenie</Link>
        </div>
      </header>

      <div className="flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-1 rounded-md bg-subtle px-2 py-1 text-micro text-secondary">
          <Cube size={12} aria-hidden />
          {object.installations.reduce((n, i) => n + i.devices.length, 0)} urządzeń
        </span>
        <span className="inline-flex items-center gap-1 rounded-md bg-subtle px-2 py-1 text-micro text-secondary" title="Ładunek F-gaz — M1.3 / pakiet HVACR">
          t CO₂e —
        </span>
        {object.openTickets.length > 0 && (
          <span className="inline-flex items-center gap-1 rounded-md bg-subtle px-2 py-1 text-micro text-warning">
            <WarningCircle size={12} aria-hidden />
            {object.openTickets.length} otwarte
          </span>
        )}
        {object.archivedAt && <span className="rounded-md bg-subtle px-2 py-1 text-micro text-tertiary">Archiwum</span>}
      </div>

      {object.accessNotes ? (
        <section className="rounded-lg border border-edge bg-surface p-3">
          <h2 className="m-0 text-small font-medium text-primary">Dostęp</h2>
          <p className="m-0 mt-1 whitespace-pre-wrap text-small text-secondary">{object.accessNotes}</p>
        </section>
      ) : null}

      <section className="flex flex-col gap-3">
        <h2 className="m-0 text-small font-medium text-primary">Instalacje i urządzenia</h2>
        {!object.installations.length ? (
          <p className="m-0 text-small text-secondary">Brak instalacji. Dodaj je na karcie klienta albo przyjmij protokół uruchomienia.</p>
        ) : object.installations.map((inst) => (
          <article key={inst.id} className="rounded-lg border border-edge bg-surface p-3">
            <div className="flex flex-wrap items-center gap-2">
              <Cube size={16} className="shrink-0 text-ic-teal" aria-hidden />
              <h3 className="m-0 text-small font-medium text-primary">{inst.type}</h3>
              <span className="text-micro text-tertiary">{inst.status}</span>
              {inst.installedOn && <span className="text-micro text-tertiary">montaż {inst.installedOn}</span>}
              <Link href={`/dashboard/installations/${inst.id}/documents`} className="ml-auto text-micro text-secondary hover:underline">Dokumenty</Link>
            </div>
            <ul className="m-0 mt-2 list-none space-y-1 p-0">
              {inst.devices.map((d) => (
                <li key={d.id} className="flex flex-wrap gap-2 text-small text-secondary">
                  <Link href={`/dashboard/devices/${d.id}`} className="font-medium text-primary hover:underline">
                    {d.manufacturer}{d.model ? ` ${d.model}` : ''}
                  </Link>
                  <span className="text-tertiary">SN {d.serialNumber || '—'}</span>
                  {d.warrantyUntil && <span className="text-tertiary">gwarancja do {d.warrantyUntil}</span>}
                </li>
              ))}
              {!inst.devices.length && <li className="text-small text-tertiary">Brak urządzeń</li>}
            </ul>
          </article>
        ))}
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="m-0 text-small font-medium text-primary">Otwarte zgłoszenia</h2>
        {!object.openTickets.length ? (
          <p className="m-0 text-small text-secondary">Brak otwartych zgłoszeń na tym obiekcie.</p>
        ) : (
          <ul className="m-0 list-none space-y-1 p-0">
            {object.openTickets.map((t) => (
              <li key={t.id}>
                <Link href={`/dashboard/service/${t.id}`} className="flex flex-wrap gap-2 text-small hover:underline">
                  <span className="font-mono text-tertiary tabular-nums">{t.code}</span>
                  <span className="text-primary">{t.subject}</span>
                  <span className="text-tertiary">{t.status}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
