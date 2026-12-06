/* M1.1 Obiekty (KRA-48): lista na silniku kolekcji. Kolumna t CO₂e ukryta domyślnie (pakiet HVACR / M1.3). */
import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import {
  objectDirectoryParamsSchema,
  objectDirectorySchema,
  objectKindLabels,
  type ObjectDirectoryItem,
} from '@hvac/api-client';
import {
  CollectionNotice,
  CollectionProvider,
  CollectionSearch,
  CollectionTable,
  CollectionViews,
  FilterBar,
  SortMenu,
  ViewOptionsButton,
  type CollectionGroup,
  type CollectionRow,
} from '@/components/collection';
import { CollectionFooter } from '@/components/collection/footer';
import { Cell, HeaderCell, TableMessage } from '@/components/table/table';
import { PageHead, Spacer, TablePage, Toolbar } from '@/components/table/page-chrome';
import { buttonClasses } from '@/components/ui/button';
import { clampPage, clearFilters, isFiltered, parseQuery, patchQuery, queryHref } from '@/lib/collection/query';
import { objectsSpec } from '@/lib/collection/specs';
import { collectionLayout, collectionPrefs } from '@/lib/collection/views';
import { loadPreferences } from '@/lib/collection/server';
import { requireSession } from '@/lib/auth';
import { Buildings, MapPin, Cube, WarningCircle } from '@phosphor-icons/react/ssr';

const H = {
  pin: <MapPin size={14} className="shrink-0 text-ic-red" aria-hidden />,
  customer: <Buildings size={14} className="shrink-0 text-ic-indigo" aria-hidden />,
  cube: <Cube size={14} className="shrink-0 text-ic-teal" aria-hidden />,
  warn: <WarningCircle size={14} className="shrink-0 text-ic-orange" aria-hidden />,
};

export default async function ObjectsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const query = parseQuery(objectsSpec, raw);
  const { db } = await requireSession();
  const params = objectDirectoryParamsSchema.parse({
    p_search: query.q,
    p_view: query.view === 'archived' ? 'archived' : 'all',
    p_page: query.page,
    p_sort: query.sort,
    p_group: query.group,
    p_kinds: query.filters.kind ?? [],
  });
  const [dir, prefsAll] = await Promise.all([
    db.rpc('object_directory', params),
    loadPreferences(db),
  ]);
  if (dir.error) throw new Error('Nie udało się pobrać obiektów.');
  const data = objectDirectorySchema.parse(dir.data);
  const lastPage = clampPage(
    { total: data.total, count: data.items.length, page: query.page },
    objectsSpec.pageSize,
  );
  if (lastPage) redirect(queryHref(objectsSpec, patchQuery(objectsSpec, query, { page: lastPage })));

  const prefs = collectionPrefs(objectsSpec, prefsAll);
  const layout = collectionLayout(objectsSpec, prefs.presentation.columns);
  const keys = layout.keys.filter((k) => k !== 'select');
  const n = layout.keys.length;
  const filtered = isFiltered(objectsSpec, query);

  const head: Record<string, ReactNode> = {
    name: <HeaderCell key="name" layout={layout} col="name" icon={H.pin}>Obiekt</HeaderCell>,
    customer: <HeaderCell key="customer" layout={layout} col="customer" icon={H.customer}>Klient</HeaderCell>,
    kind: <HeaderCell key="kind" layout={layout} col="kind">Rodzaj</HeaderCell>,
    devices: <HeaderCell key="devices" layout={layout} col="devices" icon={H.cube} align="right">Urządzenia</HeaderCell>,
    tCo2e: <HeaderCell key="tCo2e" layout={layout} col="tCo2e" icon={H.cube} align="right">t CO₂e</HeaderCell>,
    open: <HeaderCell key="open" layout={layout} col="open" icon={H.warn} align="right">Sprawy</HeaderCell>,
    city: <HeaderCell key="city" layout={layout} col="city">Miasto</HeaderCell>,
  };

  const rows: CollectionRow[] = data.items.map((item) => ({
    id: item.id,
    label: item.name,
    group: item.group ?? undefined,
    cells: keys.map((k) => cell(k, item, layout)),
  }));

  const groups: CollectionGroup[] | undefined =
    query.group === 'none'
      ? undefined
      : data.groups.map((g) => ({
          key: g.key,
          label: g.label
            ? (objectKindLabels[g.label as keyof typeof objectKindLabels] ?? g.label)
            : g.key,
          count: g.count,
        }));

  const message = !data.items.length ? (
    <TableMessage
      columns={n}
      action={
        filtered ? (
          <Link
            href={queryHref(objectsSpec, clearFilters(objectsSpec, query))}
            className={buttonClasses({ variant: 'sec', size: 'sm' })}
          >
            Wyczyść filtry
          </Link>
        ) : undefined
      }
    >
      {filtered
        ? 'Brak obiektów dla tych filtrów.'
        : query.view === 'archived'
          ? 'Brak zarchiwizowanych obiektów.'
          : 'Brak obiektów. Dodaj lokalizację na karcie klienta — pojawi się tu jako obiekt OB-…'}
    </TableMessage>
  ) : undefined;

  return (
    <CollectionProvider spec={objectsSpec} query={query} prefs={prefs}>
      <TablePage>
        <PageHead
          icon={<Buildings size={16} className="shrink-0" aria-hidden />}
          category="Klienci"
          title="Obiekty"
        >
          <Spacer />
          <Link href="/dashboard/customers" className={buttonClasses({ size: 'sm' })}>
            Firmy i osoby
          </Link>
        </PageHead>
        <Toolbar>
          <CollectionViews label="Obiekty" />
          <Spacer />
          <ViewOptionsButton />
        </Toolbar>
        <div className="flex min-w-0 flex-wrap items-center gap-2 pr-3 pb-2 pl-4 max-desktop:pl-3">
          <CollectionSearch />
          <FilterBar />
          <SortMenu />
        </div>
        <CollectionNotice />
        <div className="flex min-w-0 flex-auto flex-col px-3 pb-6">
          <CollectionTable
            layout={layout}
            label="Lista obiektów"
            header={keys.map((k) => head[k])}
            rows={rows}
            groups={groups}
            message={message}
            lines
          />
        </div>
        <CollectionFooter spec={objectsSpec} query={query} total={data.total}>
          <span>{filtered ? 'Pasujące obiekty' : 'Obiekty'}: {data.total}</span>
        </CollectionFooter>
      </TablePage>
    </CollectionProvider>
  );
}

function cell(
  key: string,
  item: ObjectDirectoryItem,
  layout: ReturnType<typeof collectionLayout>,
): ReactNode {
  if (key === 'name') {
    return (
      <Cell key={key} layout={layout} col={key}>
        <Link
          href={`/dashboard/objects/${item.id}`}
          className="min-w-0 truncate rounded-xs font-medium text-primary no-underline hover:underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
        >
          <span className="mr-2 font-mono text-micro text-tertiary tabular-nums">{item.code}</span>
          {item.name}
        </Link>
        <span className="block truncate text-micro text-tertiary">{item.address}</span>
      </Cell>
    );
  }
  if (key === 'customer') {
    return (
      <Cell key={key} layout={layout} col={key}>
        <Link
          href={`/dashboard/customers/${item.customerId}`}
          className="truncate text-secondary no-underline hover:underline"
        >
          {item.customerName}
        </Link>
      </Cell>
    );
  }
  if (key === 'kind') {
    return <Cell key={key} layout={layout} col={key} className="text-secondary">{objectKindLabels[item.kind]}</Cell>;
  }
  if (key === 'devices') {
    return (
      <Cell key={key} layout={layout} col={key} align="right" className="tabular-nums text-secondary">
        {item.deviceCount}
      </Cell>
    );
  }
  if (key === 'tCo2e') {
    return (
      <Cell key={key} layout={layout} col={key} align="right" className="text-tertiary" title="F-gaz — M1.3">
        —
      </Cell>
    );
  }
  if (key === 'open') {
    return (
      <Cell key={key} layout={layout} col={key} align="right" className="tabular-nums">
        {item.openTickets > 0 ? <span className="text-warning">{item.openTickets}</span> : <span className="text-tertiary">—</span>}
      </Cell>
    );
  }
  if (key === 'city') {
    return <Cell key={key} layout={layout} col={key} className="text-secondary">{item.city}</Cell>;
  }
  return <Cell key={key} layout={layout} col={key}>—</Cell>;
}
