'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useRef, useState } from 'react';
import {
  apiErrorSchema,
  decimalToHundredths,
  hundredthsToDecimal,
  serviceContractSaveSchema,
  serviceContractSavedSchema,
  type ServiceContractDetail,
  type ServiceContractSave,
} from '@hvac/api-client';
import { useOrganizationFetch } from '@/components/organization-context';
import { catalogMoney } from '@/lib/catalog/format';

export type ContractCustomerOption = { id: string; name: string };
export type ContractInstallationOption = {
  id: string;
  customerId: string;
  label: string;
};

async function persistContract(input: ServiceContractSave, organizationFetch: typeof fetch) {
  const parsed = serviceContractSaveSchema.safeParse(input);
  if (!parsed.success) throw new Error('Sprawdź klienta, okres, ryczałt, SLA i listę instalacji.');
  const response = await organizationFetch('/api/v1/service-contracts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(parsed.data),
    credentials: 'same-origin',
    cache: 'no-store',
    redirect: 'error',
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const parsedError = apiErrorSchema.safeParse(data);
    throw new Error(parsedError.success ? parsedError.data.error.message : 'Nie udało się zapisać umowy.');
  }
  if (!serviceContractSavedSchema.safeParse(data).success) {
    throw new Error('Nie udało się potwierdzić zapisu. Odśwież umowę przed ponowieniem.');
  }
}

export function ServiceContractForm({
  customers,
  installations,
  record,
}: {
  customers: ContractCustomerOption[];
  installations: ContractInstallationOption[];
  record?: ServiceContractDetail['contract'] & { installationIds: string[] };
}) {
  const organizationFetch = useOrganizationFetch();
  const router = useRouter();
  const requestId = useRef<string | null>(null);
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [customerId, setCustomerId] = useState(record?.customerId || customers[0]?.id || '');
  const [selected, setSelected] = useState<string[]>(record?.installationIds || []);
  const [fee, setFee] = useState(record ? hundredthsToDecimal(record.annualFeeCents) : '590.00');
  const [reactionHours, setReactionHours] = useState(String(record?.reactionHours ?? 4));
  const [intervalMonths, setIntervalMonths] = useState(String(record?.intervalMonths ?? 12));
  const locked = Boolean(record && record.status !== 'draft' && record.status !== 'active');

  const available = useMemo(
    () => installations.filter((item) => item.customerId === customerId),
    [installations, customerId],
  );

  let feeCents: number | null = null;
  try {
    feeCents = decimalToHundredths(fee);
  } catch {
    feeCents = null;
  }

  return (
    <form
      className="catalog-form"
      onSubmit={async (event) => {
        event.preventDefault();
        if (busy.current || locked) return;
        const data = new FormData(event.currentTarget);
        setError('');
        setSuccess('');
        try {
          requestId.current ??= crypto.randomUUID();
          const parsed = serviceContractSaveSchema.safeParse({
            id: record?.id || requestId.current,
            version: record?.version ?? null,
            customerId,
            title: String(data.get('title') || ''),
            startsOn: String(data.get('startsOn') || ''),
            endsOn: String(data.get('endsOn') || ''),
            annualFeeCents: decimalToHundredths(fee),
            reactionHours: Number(reactionHours),
            intervalMonths: Number(intervalMonths),
            scopeNote: String(data.get('scopeNote') || ''),
            installationIds: selected,
          });
          if (!parsed.success) {
            throw new Error('Uzupełnij tytuł, okres, ryczałt, czas reakcji i co najmniej jedną instalację klienta.');
          }
          busy.current = true;
          setPending(true);
          await persistContract(parsed.data, organizationFetch);
          if (!record) router.replace(`/dashboard/contracts/${parsed.data.id}?created=1`);
          else {
            setSuccess('Zmiany zapisano.');
            router.replace(`/dashboard/contracts/${record.id}?saved=1`);
            router.refresh();
          }
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Nie udało się zapisać umowy.');
        } finally {
          busy.current = false;
          setPending(false);
        }
      }}
    >
      <fieldset className="import-fieldset" disabled={pending || locked}>
        <section className="card">
          <h2>Klient i zakres</h2>
          <div className="fields">
            <label>
              Klient *
              <select
                required
                value={customerId}
                disabled={Boolean(record)}
                onChange={(event) => {
                  setCustomerId(event.target.value);
                  setSelected([]);
                }}
              >
                {!customerId && <option value="">Wybierz klienta</option>}
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Tytuł umowy *
              <input
                name="title"
                required
                maxLength={160}
                defaultValue={record?.title || 'Umowa serwisowa'}
                placeholder="Np. Pakiet przeglądów rocznych"
              />
            </label>
          </div>
          <fieldset className="import-fieldset">
            <legend>Objęte instalacje *</legend>
            {!available.length ? (
              <p className="muted">Brak aktywnych instalacji dla wybranego klienta.</p>
            ) : (
              <div className="fields">
                {available.map((item) => {
                  const checked = selected.includes(item.id);
                  return (
                    <label className="checkbox" key={item.id}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(event) => {
                          setSelected((current) =>
                            event.target.checked ? [...current, item.id] : current.filter((id) => id !== item.id),
                          );
                        }}
                      />
                      {item.label}
                    </label>
                  );
                })}
              </div>
            )}
          </fieldset>
        </section>

        <section className="card">
          <h2>Okres, ryczałt i SLA</h2>
          <p className="muted">Ryczałt roczny netto w PLN. Po aktywacji dla każdej instalacji powstanie plan przeglądów.</p>
          <div className="fields">
            <label>
              Obowiązuje od *
              <input name="startsOn" type="date" required defaultValue={record?.startsOn || '2026-01-01'} />
            </label>
            <label>
              Obowiązuje do *
              <input name="endsOn" type="date" required defaultValue={record?.endsOn || '2026-12-31'} />
            </label>
            <label>
              Ryczałt roczny netto *
              <input
                name="annualFee"
                inputMode="decimal"
                required
                maxLength={10}
                value={fee}
                onChange={(event) => setFee(event.target.value)}
                placeholder="590,00"
              />
            </label>
            <label>
              Czas reakcji (h) *
              <input
                name="reactionHours"
                inputMode="numeric"
                required
                min={1}
                max={168}
                value={reactionHours}
                onChange={(event) => setReactionHours(event.target.value)}
              />
            </label>
            <label>
              Cykl przeglądów (mies.) *
              <input
                name="intervalMonths"
                inputMode="numeric"
                required
                min={1}
                max={120}
                value={intervalMonths}
                onChange={(event) => setIntervalMonths(event.target.value)}
              />
            </label>
          </div>
          <div className="catalog-price-preview">
            <div>
              <span>Ryczałt netto</span>
              <strong>{feeCents === null ? '—' : catalogMoney(feeCents)}</strong>
            </div>
            <div>
              <span>Reakcja</span>
              <strong>{reactionHours || '—'} h</strong>
            </div>
            <div>
              <span>Cykl</span>
              <strong>{intervalMonths || '—'} mies.</strong>
            </div>
          </div>
          <label>
            Zakres świadczeń
            <textarea
              name="scopeNote"
              rows={4}
              maxLength={4000}
              defaultValue={record?.scopeNote || 'Przeglądy okresowe, priorytetowa reakcja awaryjna w ramach SLA.'}
              placeholder="Co obejmuje ryczałt, a co jest rozliczane osobno"
            />
          </label>
        </section>
      </fieldset>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className="success" role="status">
          {success}
        </p>
      )}
      <div className="button-group">
        {!locked && <button disabled={pending}>{pending ? 'Zapisywanie…' : record ? 'Zapisz zmiany' : 'Utwórz szkic'}</button>}
        <Link className="button secondary" href={record ? `/dashboard/contracts/${record.id}` : '/dashboard/contracts'}>
          Wróć
        </Link>
      </div>
    </form>
  );
}
