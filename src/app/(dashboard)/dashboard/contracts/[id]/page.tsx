import Link from 'next/link';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { serviceContractDetailSchema, serviceContractStatuses } from '@hvac/api-client';
import { ListHeader } from '@/components/list-layout';
import { ServiceContractActivate, ServiceContractCancel } from '@/components/service-contract-actions';
import { ServiceContractForm, type ContractCustomerOption, type ContractInstallationOption } from '@/components/service-contract-form';
import { catalogMoney } from '@/lib/catalog/format';
import { requireStaff } from '@/lib/auth';

export default async function ContractDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string; saved?: string }>;
}) {
  const id = z.string().uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const notices = await searchParams;
  const { db } = await requireStaff();
  const detailResult = await db.rpc('get_service_contract', { p_id: id.data });
  if (detailResult.error) {
    if (detailResult.error.code === '42501') notFound();
    throw new Error('Nie udało się pobrać umowy.');
  }
  const detail = serviceContractDetailSchema.parse({ ...detailResult.data, apiVersion: '1' });
  const contract = detail.contract;

  const [customersResult, installationsResult] = await Promise.all([
    db.from('customers').select('id,name').eq('id', contract.customerId).limit(1),
    db
      .from('installations')
      .select('id,type,status,locations!inner(customer_id,address,city,customers!inner(name,archived_at))')
      .eq('locations.customer_id', contract.customerId)
      .limit(200),
  ]);
  if (customersResult.error || installationsResult.error) throw new Error('Nie udało się pobrać danych formularza.');

  const customers: ContractCustomerOption[] = customersResult.data;
  const installations: ContractInstallationOption[] = (installationsResult.data as unknown as {
    id: string;
    type: string;
    locations: { customer_id: string; address: string; city: string; customers: { name: string; archived_at: string | null } };
  }[]).map((row) => ({
    id: row.id,
    customerId: row.locations.customer_id,
    label: `${row.locations.customers.name} · ${row.locations.address}, ${row.locations.city} · ${row.type}`,
  }));

  return (
    <main className="list-page">
      <ListHeader category="Umowy serwisowe" title={`${contract.code} · ${contract.title}`}>
        <Link className="button secondary" href="/dashboard/contracts">
          Lista umów
        </Link>
      </ListHeader>
      {notices.created && (
        <p className="success" role="status">
          Utworzono szkic umowy. Sprawdź dane i aktywuj, żeby powstały plany przeglądów.
        </p>
      )}
      {notices.saved && (
        <p className="success" role="status">
          Zapisano zmiany w umowie.
        </p>
      )}

      <section className="card">
        <div className="section-heading">
          <div>
            <h2>Podsumowanie</h2>
            <p className="muted">
              {serviceContractStatuses[contract.status]} · {contract.customerName} · reakcja {contract.reactionHours} h
            </p>
          </div>
          <strong>{catalogMoney(contract.annualFeeCents)} netto / rok</strong>
        </div>
        <dl className="portal-facts">
          <div>
            <dt>Okres</dt>
            <dd>
              {contract.startsOn} — {contract.endsOn}
              {contract.status === 'active' && <><br />Pozostało {contract.daysRemaining} dni</>}
            </dd>
          </div>
          <div>
            <dt>Cykl przeglądów</dt>
            <dd>co {contract.intervalMonths} mies.</dd>
          </div>
          <div>
            <dt>Zakres</dt>
            <dd className="preserve-lines">{contract.scopeNote || 'Brak opisu zakresu.'}</dd>
          </div>
        </dl>
      </section>

      <section className="card">
        <h2>Objęte instalacje</h2>
        <ul>
          {detail.installations.map((item) => (
            <li key={item.id}>
              {item.type} · {item.address}, {item.city}
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2>Plany przeglądów z umowy</h2>
        {detail.plans.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Plan</th>
                  <th>Termin</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {detail.plans.map((plan) => (
                  <tr key={plan.id}>
                    <td>
                      <Link href={`/dashboard/maintenance?installation=${plan.installationId}`}>{plan.title}</Link>
                    </td>
                    <td>{plan.nextDueOn}</td>
                    <td>{plan.active ? 'Aktywny' : 'Wstrzymany'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted">Plany pojawią się po aktywacji umowy.</p>
        )}
      </section>

      {contract.status === 'draft' && <ServiceContractActivate id={contract.id} version={contract.version} />}
      <ServiceContractCancel id={contract.id} version={contract.version} status={contract.status} />

      {(contract.status === 'draft' || contract.status === 'active') && (
        <>
          <ListHeader category="Edycja" title="Dane umowy" />
          <ServiceContractForm
            customers={customers}
            installations={installations}
            record={{ ...contract, installationIds: detail.installations.map((item) => item.id) }}
          />
        </>
      )}
    </main>
  );
}
