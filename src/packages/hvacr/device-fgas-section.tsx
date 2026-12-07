import { Lock, ShieldCheck, Drop } from '@phosphor-icons/react/ssr';
import type { DeviceFgas } from '@hvac/api-client';
import { formatLeakCheckLabel } from '@/lib/hvacr/fgas';

const lockedField =
  'm-0 flex h-control items-center justify-between gap-2 rounded-md bg-raised px-3 text-body text-primary';

function LockedValue({
  label,
  value,
  title,
}: {
  label: string;
  value: string;
  title?: string;
}) {
  return (
    <div>
      <span className="sr-only">{label}</span>
      <p className={lockedField} title={title ?? 'Zmienia wyłącznie dokument (RW, protokół)'}>
        <span className="inline-flex items-center gap-2 text-secondary">
          <Drop size={14} className="shrink-0 text-ic-teal" aria-hidden />
          <span className="text-small text-tertiary">{label}</span>
        </span>
        <span className="inline-flex items-center gap-1 font-medium tabular-nums">
          {value}
          <Lock size={12} className="shrink-0 text-tertiary" aria-hidden />
        </span>
      </p>
    </div>
  );
}

export function HvacrDeviceFgasSection({ fgas }: { fgas: DeviceFgas }) {
  const hasCharge = fgas.chargeKg > 0 && fgas.gwp > 0;
  const leakLabel = formatLeakCheckLabel(fgas.intervalMonths);

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-edge bg-surface p-4" aria-labelledby="device-fgas-heading">
      <header className="flex flex-wrap items-center gap-2">
        <h2 id="device-fgas-heading" className="m-0 text-small font-medium text-primary">
          Czynnik i F-gaz
        </h2>
        <span
          className={`inline-flex items-center gap-1 rounded-pill px-2 py-0 text-micro ${
            fgas.croApplicable ? 'bg-subtle text-warning' : 'bg-subtle text-secondary'
          }`}
          title={fgas.croReason}
        >
          <ShieldCheck size={12} aria-hidden />
          {fgas.croApplicable ? 'CRO: wymagane' : 'CRO: nie dotyczy'}
        </span>
        <span
          className="inline-flex items-center gap-1 rounded-pill bg-subtle px-2 py-0 text-micro text-secondary"
          title={leakLabel}
        >
          {leakLabel}
        </span>
      </header>

      {!hasCharge ? (
        <p className="m-0 text-small text-secondary">
          Brak zarejestrowanego ładunku. Dane trafią z protokołu lub wydania RW czynnika (M1.4).
        </p>
      ) : null}

      <div className="grid gap-2 desktop:grid-cols-2">
        <LockedValue
          label="Czynnik"
          value={fgas.refrigerant || '—'}
        />
        <LockedValue
          label="Ładunek"
          value={hasCharge ? `${fgas.chargeKg.toLocaleString('pl-PL')} kg` : '—'}
        />
        <LockedValue label="GWP" value={fgas.gwp > 0 ? String(fgas.gwp) : '—'} />
        <LockedValue
          label="t CO₂e"
          value={hasCharge ? fgas.tCo2e.toLocaleString('pl-PL', { maximumFractionDigits: 3 }) : '—'}
          title="Obliczone: ładunek × GWP / 1000"
        />
        <LockedValue
          label="Częstotliwość kontroli"
          value={fgas.intervalMonths != null ? `co ${fgas.intervalMonths} mies.` : 'nie dotyczy'}
        />
        <p className={lockedField}>
          <span className="text-small text-tertiary">System wykrywania wycieków</span>
          <span className="inline-flex items-center gap-1 font-medium">
            {fgas.leakDetection ? 'tak' : 'nie'}
            <Lock size={12} className="shrink-0 text-tertiary" aria-hidden />
          </span>
        </p>
      </div>

      {fgas.croReason ? (
        <p className="m-0 text-micro text-tertiary">{fgas.croReason}</p>
      ) : null}
      {fgas.nextDue ? (
        <p className="m-0 text-micro text-secondary">
          Termin kolejnej kontroli:{' '}
          <time dateTime={fgas.nextDue} className="tabular-nums">
            {fgas.nextDue}
          </time>
        </p>
      ) : null}
    </section>
  );
}