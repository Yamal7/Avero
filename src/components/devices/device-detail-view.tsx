import Link from 'next/link';
import { Circle, Diamond, Square, MapPin, Buildings, Cube } from '@phosphor-icons/react/ssr';
import {
  deviceOperationalStatuses,
  type DeviceDetail,
} from '@hvac/api-client';
import { HvacrDeviceFgasSection } from '@/packages/hvacr/device-fgas-section';
import { buttonClasses } from '@/components/ui/button';

const statusIcon = {
  ok: { Icon: Circle, className: 'text-success' },
  fault: { Icon: Diamond, className: 'text-danger' },
  off: { Icon: Square, className: 'text-tertiary' },
} as const;

export function DeviceDetailView({
  device,
  showFgasSection,
}: {
  device: DeviceDetail;
  showFgasSection: boolean;
}) {
  const meta = statusIcon[device.status];
  const Icon = meta.Icon;

  return (
    <main className="mx-auto flex w-full max-w-180 flex-col gap-4 p-4">
      <nav className="flex flex-wrap items-center gap-2 text-small text-secondary">
        <Link href={`/dashboard/customers/${device.customer.id}`} className="hover:text-primary hover:underline">
          {device.customer.name}
        </Link>
        <span aria-hidden className="text-tertiary">/</span>
        <Link href={`/dashboard/objects/${device.location.id}`} className="hover:text-primary hover:underline">
          {device.location.code}
        </Link>
        <span aria-hidden className="text-tertiary">/</span>
        <span className="font-mono tabular-nums text-tertiary">{device.code ?? 'Urządzenie'}</span>
      </nav>

      <header className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-auto">
          {device.code ? (
            <p className="m-0 font-mono text-micro text-tertiary tabular-nums">{device.code}</p>
          ) : null}
          <h1 className="m-0 text-title font-semibold text-primary">
            {device.manufacturer}
            {device.model ? ` ${device.model}` : ''}
          </h1>
          <p className="m-0 mt-1 flex flex-wrap items-center gap-2 text-small text-secondary">
            <span className="inline-flex items-center gap-1" title={device.statusLabel}>
              <Icon size={14} weight="fill" className={meta.className} aria-hidden />
              {device.statusLabel}
            </span>
            <span aria-hidden>·</span>
            <span>SN {device.serialNumber || '—'}</span>
            <span aria-hidden>·</span>
            <Cube size={14} className="shrink-0 text-ic-teal" aria-hidden />
            <span>{device.installation.type}</span>
          </p>
          <p className="m-0 mt-1 flex flex-wrap items-center gap-2 text-small text-secondary">
            <MapPin size={14} className="shrink-0 text-ic-red" aria-hidden />
            <Link href={`/dashboard/objects/${device.location.id}`} className="hover:underline">
              {device.location.name}, {device.location.city}
            </Link>
            <span aria-hidden>·</span>
            <Buildings size={14} className="shrink-0 text-ic-indigo" aria-hidden />
            <Link href={`/dashboard/customers/${device.customer.id}`} className="hover:underline">
              {device.customer.name}
            </Link>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            className={buttonClasses({ size: 'sm' })}
            href={`/dashboard/installations/${device.installation.id}/documents`}
          >
            Dokumenty instalacji
          </Link>
          <Link
            className={buttonClasses({ size: 'sm', variant: 'pri' })}
            href={`/dashboard/service?customer=${device.customer.id}`}
          >
            Nowe zgłoszenie
          </Link>
        </div>
      </header>

      <div className="flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-1 rounded-md bg-subtle px-2 py-1 text-micro text-secondary">
          {deviceOperationalStatuses[device.status]}
        </span>
        {device.warrantyUntil ? (
          <span className="rounded-md bg-subtle px-2 py-1 text-micro text-secondary">
            Gwarancja do {device.warrantyUntil}
          </span>
        ) : null}
        {device.installedOn ? (
          <span className="rounded-md bg-subtle px-2 py-1 text-micro text-tertiary">
            Montaż urządzenia {device.installedOn}
          </span>
        ) : null}
      </div>

      {showFgasSection && device.fgas ? <HvacrDeviceFgasSection fgas={device.fgas} /> : null}

      <section className="rounded-lg border border-edge bg-surface p-4">
        <h2 className="m-0 text-small font-medium text-primary">Parametry pracy i historia</h2>
        <p className="m-0 mt-2 text-small text-secondary">
          Porównanie z normą z ostatnich wizyt oraz pełna historia serwisu z dokumentami — w kolejnym kroku (M1.5 / M1.6).
        </p>
      </section>
    </main>
  );
}