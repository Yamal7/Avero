import { ListHeader } from '@/components/list-layout';
import { ServiceContractForm, type ContractCustomerOption, type ContractInstallationOption } from '@/components/service-contract-form';
import { requireStaff } from '@/lib/auth';

export default async function NewContractPage() {
  const { db } = await requireStaff();
  const [customersResult, installationsResult] = await Promise.all([
    db.from('customers').select('id,name').is('archived_at', null).order('name').limit(200),
    db
      .from('installations')
      .select('id,type,status,locations!inner(customer_id,address,city,customers!inner(name,archived_at))')
      .neq('status', 'archived')
      .limit(500),
  ]);
  if (customersResult.error) throw new Error('Nie udało się pobrać klientów.');
  if (installationsResult.error) throw new Error('Nie udało się pobrać instalacji.');

  const customers: ContractCustomerOption[] = customersResult.data;
  const installations: ContractInstallationOption[] = (installationsResult.data as unknown as {
    id: string;
    type: string;
    locations: { customer_id: string; address: string; city: string; customers: { name: string; archived_at: string | null } };
  }[])
    .filter((row) => !row.locations.customers.archived_at)
    .map((row) => ({
      id: row.id,
      customerId: row.locations.customer_id,
      label: `${row.locations.customers.name} · ${row.locations.address}, ${row.locations.city} · ${row.type}`,
    }));

  return (
    <main className="list-page">
      <ListHeader category="Umowy serwisowe" title="Nowa umowa" />
      <ServiceContractForm customers={customers} installations={installations} />
    </main>
  );
}
