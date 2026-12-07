'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  apiErrorSchema,
  serviceContractActivatedSchema,
  serviceContractCancelledSchema,
} from '@hvac/api-client';
import { useOrganizationFetch } from '@/components/organization-context';

export function ServiceContractActivate({ id, version }: { id: string; version: number }) {
  const organizationFetch = useOrganizationFetch();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  return (
    <form
      className="card"
      onSubmit={async (event) => {
        event.preventDefault();
        if (pending) return;
        setPending(true);
        setError('');
        setNotice('');
        try {
          const response = await organizationFetch(`/api/v1/service-contracts/${id}/activate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ version }),
            credentials: 'same-origin',
            cache: 'no-store',
            redirect: 'error',
          });
          const data = await response.json().catch(() => null);
          if (!response.ok) {
            const parsed = apiErrorSchema.safeParse(data);
            throw new Error(parsed.success ? parsed.data.error.message : 'Nie udało się aktywować umowy.');
          }
          const parsed = serviceContractActivatedSchema.safeParse(data);
          if (!parsed.success) throw new Error('Nie udało się potwierdzić aktywacji.');
          setNotice(
            parsed.data.plansCreated
              ? `Umowa aktywna. Utworzono ${parsed.data.plansCreated} planów przeglądów.`
              : 'Umowa jest już aktywna.',
          );
          router.refresh();
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Nie udało się aktywować umowy.');
        } finally {
          setPending(false);
        }
      }}
    >
      <h2>Aktywacja</h2>
      <p className="muted">
        Aktywacja uruchamia umowę i zakłada plany przeglądów dla objętych instalacji (termin startu = początek umowy).
      </p>
      <label className="checkbox">
        <input type="checkbox" required disabled={pending} />
        Potwierdzam aktywację umowy i utworzenie planów przeglądów.
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      <button disabled={pending}>{pending ? 'Aktywowanie…' : 'Aktywuj umowę'}</button>
    </form>
  );
}

export function ServiceContractCancel({ id, version, status }: { id: string; version: number; status: string }) {
  const organizationFetch = useOrganizationFetch();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  if (status === 'cancelled' || status === 'expired') return null;

  return (
    <form
      className="card"
      onSubmit={async (event) => {
        event.preventDefault();
        if (pending) return;
        setPending(true);
        setError('');
        try {
          const response = await organizationFetch(`/api/v1/service-contracts/${id}/cancel`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ version }),
            credentials: 'same-origin',
            cache: 'no-store',
            redirect: 'error',
          });
          const data = await response.json().catch(() => null);
          if (!response.ok) {
            const parsed = apiErrorSchema.safeParse(data);
            throw new Error(parsed.success ? parsed.data.error.message : 'Nie udało się anulować umowy.');
          }
          if (!serviceContractCancelledSchema.safeParse(data).success) {
            throw new Error('Nie udało się potwierdzić anulowania.');
          }
          router.refresh();
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Nie udało się anulować umowy.');
        } finally {
          setPending(false);
        }
      }}
    >
      <h2>Anulowanie</h2>
      <p className="muted">Anulowanie kończy umowę i wstrzymuje powiązane plany przeglądów. Historia planów zostaje.</p>
      <label className="checkbox">
        <input type="checkbox" required disabled={pending} />
        Potwierdzam anulowanie umowy.
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="secondary" disabled={pending}>
        {pending ? 'Anulowanie…' : 'Anuluj umowę'}
      </button>
    </form>
  );
}
