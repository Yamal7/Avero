'use client';
/* Zgłoszenia serwisowe (M1.7, KRA-37): lista na silniku kolekcji + podgląd 360 px. */
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import type { ServiceTicketDirectory, ServiceTicketDirectoryItem, ServiceTicketPreview } from '@hvac/api-client';
import { PersonAvatar } from '@/components/glyphs';
import { CollectionNotice, CollectionProvider, CollectionSearch, CollectionTable, FilterBar, SortMenu, ViewOptionsButton, useCollection, type CollectionGroup, type CollectionRow } from '@/components/collection';
import { CollectionFooter } from '@/components/collection/footer';
import { Cell, HeaderCell, TableMessage } from '@/components/table/table';
import { PageHead, Spacer, TablePage, Toolbar } from '@/components/table/page-chrome';
import { Button, buttonClasses } from '@/components/ui/button';
import { pillClasses } from '@/components/ui/pill';
import { assignAndScheduleServiceTicket, loadServiceTicketPreview } from '@/app/(dashboard)/dashboard/service/actions';
import { clearFilters, isFiltered, queryHref, viewQuery } from '@/lib/collection/query';
import { serviceTicketsSpec } from '@/lib/collection/specs';
import { collectionLayout, type CollectionPrefs } from '@/lib/collection/views';
import type { Query } from '@/lib/collection/spec';
import { priorityLabels, ticketLabels, type TicketStatus } from '@/lib/service/types';
import { cx } from '@/lib/cx';
import { Calendar, CalendarBlank, CheckCircle, CircleDashed, Clock, Desktop, Hourglass, PauseCircle, SidebarSimple, Wrench, WarningCircle } from '@phosphor-icons/react/ssr';

const zone = 'Europe/Warsaw';
const note = 'm-0 text-small leading-4';
const field = 'm-0 block h-control w-full min-h-0 rounded-md border-0 bg-raised px-3 py-0 font-sans text-body leading-5 text-primary shadow-none outline-0 focus-visible:field-ring focus-visible:ring-accent';

function shortWhen(v: string) {
  const d = new Date(v);
  const days = Math.floor((Date.now() - d.getTime()) / 86400000);
  const title = new Intl.DateTimeFormat('pl-PL', { timeZone: zone, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(d);
  if (days < 1) return { text: 'dziś', title };
  if (days < 2) return { text: 'wczoraj', title };
  if (days < 30) return { text: `${days} dni temu`, title };
  return { text: new Intl.DateTimeFormat('pl-PL', { timeZone: zone, day: 'numeric', month: 'short' }).format(d).replace('.', ''), title };
}

function visitShort(v: string) {
  return new Intl.DateTimeFormat('pl-PL', { timeZone: zone, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(v)).replace('.', '');
}

function statusIcon(status: TicketStatus) {
  if (status === 'new') return <CircleDashed size={14} className="shrink-0 text-tertiary" aria-hidden />;
  if (status === 'in_progress') return <Hourglass size={14} className="shrink-0 text-warning" aria-hidden />;
  if (status === 'waiting') return <PauseCircle size={14} className="shrink-0 text-tertiary" aria-hidden />;
  return <CheckCircle size={14} className="shrink-0 text-success" aria-hidden />;
}

function priorityMark(p: ServiceTicketDirectoryItem['priority']) {
  if (p === 'high') return <WarningCircle size={14} weight="fill" className="shrink-0 text-danger" aria-hidden />;
  return <span className="text-micro leading-none text-tertiary tabular-nums" aria-hidden>{p === 'low' ? '▁' : '▃'}</span>;
}

const H = {
  priority: <WarningCircle size={14} className="shrink-0 text-ic-red" aria-hidden />,
  status: <CircleDashed size={14} className="shrink-0 text-ic-slate" aria-hidden />,
  code: <Wrench size={14} className="shrink-0 text-ic-orange" aria-hidden />,
  subject: <Wrench size={14} className="shrink-0 text-ic-orange" aria-hidden />,
  customer: <CalendarBlank size={14} className="shrink-0 text-ic-indigo" aria-hidden />,
  source: <Desktop size={14} className="shrink-0 text-ic-slate" aria-hidden />,
  visit: <Calendar size={14} className="shrink-0 text-ic-blue" aria-hidden />,
  reaction: <Clock size={14} className="shrink-0 text-ic-yellow" aria-hidden />,
  assignee: <Wrench size={14} className="shrink-0 text-ic-indigo" aria-hidden />,
};

function ServiceTicketViews({ counts }: { counts: ServiceTicketDirectory['counts'] }) {
  const c = useCollection();
  return (
    <nav aria-label="Widoki zgłoszeń" className="flex min-w-0 flex-wrap gap-1">
      {serviceTicketsSpec.views.map(v => {
        const active = c.query.view === v.key && !c.activeView;
        const n = counts[v.key as keyof typeof counts];
        return (
          <Link key={v.key} href={queryHref(serviceTicketsSpec, viewQuery(serviceTicketsSpec, v.key, c.query.context))} aria-current={active ? 'page' : undefined} className={pillClasses({ active })}>
            {v.label}
            <span className="ml-1 text-small text-tertiary tabular-nums">{n}</span>
          </Link>
        );
      })}
    </nav>
  );
}

type Props = {
  list: ServiceTicketDirectory | null;
  query: Query;
  prefs: CollectionPrefs;
  manage: boolean;
  technicians: { id: string; label: string }[];
};

export function ServiceTicketsView({ list, query, prefs, manage, technicians }: Props) {
  const router = useRouter();
  const items = list?.items ?? [];
  const [selectedId, setSelectedId] = useState<string | null>(items[0]?.id ?? null);
  const [panelOn, setPanelOn] = useState(false);
  const [preview, setPreview] = useState<ServiceTicketPreview | null>(null);
  const [previewBusy, setPreviewBusy] = useState(false);
  const [localStart, setLocalStart] = useState('');
  const [technicianId, setTechnicianId] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [assignBusy, setAssignBusy] = useState(false);
  const timeRef = useRef<HTMLInputElement>(null);
  const layout = collectionLayout(serviceTicketsSpec, prefs.presentation.columns);
  const keys = layout.keys.filter(k => k !== 'select');
  const n = layout.keys.length;

  useEffect(() => { if (window.matchMedia('(min-width: 1101px)').matches) setPanelOn(true); }, []);
  useEffect(() => {
    if (!selectedId) { setPreview(null); return; }
    let live = true;
    setPreviewBusy(true);
    void loadServiceTicketPreview(selectedId).then(p => {
      if (!live) return;
      setPreview(p);
      setLocalStart(p?.suggestedLocalStart ?? '');
      setTechnicianId(p?.suggestedTechnician?.id ?? p?.assignedTo ?? '');
      setPreviewBusy(false);
    });
    return () => { live = false; };
  }, [selectedId]);

  const pick = useCallback((id: string) => { setSelectedId(id); setPanelOn(true); setError(''); }, []);
  const selected = items.find(i => i.id === selectedId) ?? null;

  const doAssign = useCallback(async () => {
    if (!selectedId || !technicianId || !localStart) { setError('Wybierz technika i termin wizyty.'); return; }
    setAssignBusy(true); setError('');
    const result = await assignAndScheduleServiceTicket({ ticketId: selectedId, technicianId, localStart, minutes: 60 });
    setAssignBusy(false);
    if (result.error) { setError(result.error); return; }
    setNotice(result.success ?? 'Zapisano.');
    router.refresh();
  }, [selectedId, technicianId, localStart, router]);

  useEffect(() => {
    function typing(el: EventTarget | null) {
      return el instanceof HTMLElement && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));
    }
    function onKey(e: KeyboardEvent) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return;
      if ((e.target as HTMLElement).closest?.('[data-popover]')) return;
      const k = e.key.toLowerCase();
      if (k === 'c') { e.preventDefault(); router.push('/dashboard/service/new'); return; }
      if (!panelOn || !manage || previewBusy) return;
      if (k === 'a') { e.preventDefault(); void doAssign(); return; }
      if (k === 'p') { e.preventDefault(); timeRef.current?.focus(); }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [panelOn, manage, previewBusy, doAssign, router]);

  const groups: CollectionGroup[] | undefined = list && query.group === 'status'
    ? list.groups.map(g => ({ key: g.key, label: g.label, count: g.count }))
    : undefined;

  const head: Record<string, ReactNode> = {
    priority: <HeaderCell key="priority" layout={layout} col="priority" icon={H.priority}><span className="sr-only">Priorytet</span></HeaderCell>,
    status: <HeaderCell key="status" layout={layout} col="status" icon={H.status}>Status</HeaderCell>,
    code: <HeaderCell key="code" layout={layout} col="code" icon={H.code}>Numer</HeaderCell>,
    subject: <HeaderCell key="subject" layout={layout} col="subject" icon={H.subject}>Temat</HeaderCell>,
    customer: <HeaderCell key="customer" layout={layout} col="customer" icon={H.customer}>Klient · obiekt</HeaderCell>,
    source: <HeaderCell key="source" layout={layout} col="source" icon={H.source}><span className="sr-only">Źródło</span></HeaderCell>,
    visit: <HeaderCell key="visit" layout={layout} col="visit" icon={H.visit}>Wizyta</HeaderCell>,
    reaction: <HeaderCell key="reaction" layout={layout} col="reaction" icon={H.reaction} align="right">Reakcja</HeaderCell>,
    assignee: <HeaderCell key="assignee" layout={layout} col="assignee" icon={H.assignee}><span className="sr-only">Prowadzący</span></HeaderCell>,
  };

  function rowCells(i: ServiceTicketDirectoryItem, sel: boolean) {
    const react = shortWhen(i.createdAt);
    const cell: Record<string, ReactNode> = {
      priority: <Cell key="priority" layout={layout} col="priority" title={priorityLabels[i.priority]}>{priorityMark(i.priority)}</Cell>,
      status: <Cell key="status" layout={layout} col="status" gap={1}>{statusIcon(i.status)}<span>{ticketLabels[i.status]}</span></Cell>,
      code: <Cell key="code" layout={layout} col="code" className="font-mono text-small text-tertiary">
        <Link href={`/dashboard/service/${i.id}`} className="text-tertiary no-underline hover:text-primary hover:underline">{i.code}</Link>
      </Cell>,
      subject: <Cell key="subject" layout={layout} col="subject">
        <button type="button" aria-current={sel ? 'true' : undefined} onClick={() => pick(i.id)} className="m-0 min-w-0 truncate rounded-xs border-0 bg-transparent p-0 text-left font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent">{i.subject}</button>
      </Cell>,
      customer: <Cell key="customer" layout={layout} col="customer" title={`${i.address}, ${i.city} · ${i.installationType}`}>
        <span className="min-w-0 truncate">{i.customerName}</span>
        <span className="block truncate text-small text-tertiary">{i.address}</span>
      </Cell>,
      source: <Cell key="source" layout={layout} col="source" title="Wewnętrzne"><Desktop size={14} className="shrink-0 text-tertiary" aria-hidden /></Cell>,
      visit: <Cell key="visit" layout={layout} col="visit" className="text-small text-secondary">{i.visitAt ? visitShort(i.visitAt) : '—'}</Cell>,
      reaction: <Cell key="reaction" layout={layout} col="reaction" align="right" title={`${i.reactionHours} h od zgłoszenia · ${react.title}`} className="tabular-nums text-secondary">{i.reactionHours} h</Cell>,
      assignee: <Cell key="assignee" layout={layout} col="assignee">{i.assignedTo ? <PersonAvatar id={i.assignedTo} label={i.assignedLabel ?? '?'} size={20} /> : <span className="inline-flex size-5 rounded-pill border border-edge" aria-hidden />}</Cell>,
    };
    return cell;
  }

  const rows: CollectionRow[] = items.map(i => ({
    id: i.id,
    label: `${i.code} ${i.subject}`,
    group: query.group === 'status' ? i.group : undefined,
    cells: keys.map(k => rowCells(i, i.id === selectedId)[k]),
  }));

  const filtered = isFiltered(serviceTicketsSpec, query);
  const message = !list
    ? <TableMessage columns={n} kind="error" action={<Button size="sm" onClick={() => router.refresh()}>Spróbuj ponownie</Button>}>Nie udało się pobrać zgłoszeń. Sprawdź połączenie i spróbuj ponownie.</TableMessage>
    : filtered
      ? <TableMessage columns={n} action={<Link href={queryHref(serviceTicketsSpec, clearFilters(serviceTicketsSpec, query))} className={buttonClasses({ variant: 'sec', size: 'sm' })}>Wyczyść filtry</Link>}>Żaden wpis nie pasuje do wyszukiwania ani filtrów.</TableMessage>
      : <TableMessage columns={n} action={manage ? <Link href="/dashboard/service/new" className={buttonClasses({ variant: 'pri', size: 'sm' })}>Nowe zgłoszenie</Link> : undefined}>
          {query.view === 'from_contracts' ? 'Zgłoszenia z umów pojawią się po wdrożeniu modułu umów (M1.8).' : query.view === 'closed' ? 'Brak zamkniętych zgłoszeń w tym widoku.' : 'Brak zgłoszeń w tym widoku.'}
        </TableMessage>;

  const counts = list?.counts ?? { open: 0, unassigned: 0, from_contracts: 0, closed: 0 };

  return (
    <CollectionProvider spec={serviceTicketsSpec} query={query} prefs={prefs}
      onEscape={() => setPanelOn(false)}
      onPanel={() => { setPanelOn(v => !v); if (!selectedId && items[0]) setSelectedId(items[0].id); }}
      onCursor={id => pick(id)}
      locked={assignBusy}>
      <TablePage>
        <PageHead icon={<Wrench size={18} className="shrink-0 text-ic-orange" aria-hidden />} category="Serwis" title="Zgłoszenia">
          <Spacer />
          <Link href="/dashboard/calendar" className={buttonClasses({ variant: 'sec', size: 'sm' })}>Kalendarz wizyt</Link>
          <Link href="/dashboard/service/new" className={buttonClasses({ variant: 'pri', size: 'sm' })} title="Nowe zgłoszenie (C)">Nowe zgłoszenie</Link>
        </PageHead>
        <Toolbar>
          <ServiceTicketViews counts={counts} />
          <Spacer />
          <ViewOptionsButton />
          <Button variant="icon" size="sm" aria-label="Panel podglądu" aria-pressed={panelOn} title="Panel podglądu" shortcut="]" onClick={() => { setPanelOn(v => !v); if (!selectedId && items[0]) setSelectedId(items[0].id); }} icon={<SidebarSimple size={16} mirrored className="shrink-0" aria-hidden />} className="aria-pressed:bg-subtle aria-pressed:text-primary" />
        </Toolbar>
        <div className="flex min-w-0 flex-wrap items-center gap-2 pr-3 pb-2 pl-4 max-desktop:pl-3">
          <CollectionSearch />
          <FilterBar />
          <SortMenu />
        </div>
        <CollectionNotice />
        {notice && <p role="status" className={cx(note, 'mx-5 mb-2 text-success')}>{notice}</p>}

        <div className="flex min-h-0 flex-auto items-stretch">
          <div className="flex min-w-0 flex-auto flex-col px-3 pb-6">
            <CollectionTable layout={layout} label="Zgłoszenia serwisowe" header={keys.map(k => head[k])} rows={rows} groups={groups} groupGap activeId={selected?.id ?? null}
              onActivate={pick}
              message={message} />
            {list && list.total > serviceTicketsSpec.pageSize && <CollectionFooter spec={serviceTicketsSpec} query={query} total={list.total}><span>Wyniki: {list.total}</span></CollectionFooter>}
          </div>
          {panelOn && selected && (
            <aside aria-label="Podgląd zgłoszenia" className="flex w-90 min-w-0 flex-none flex-col border-l border-edge max-panel:fixed max-panel:inset-y-0 max-panel:right-0 max-panel:z-40 max-panel:w-full max-panel:max-w-110 max-panel:overflow-y-auto max-panel:bg-surface max-panel:shadow-modal">
              <div className="flex flex-col gap-3 px-5 pt-4 pb-5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-small text-tertiary">{selected.code}</span>
                  <Spacer />
                  <Link href={`/dashboard/service/${selected.id}`} className={buttonClasses({ variant: 'ghost', size: 'sm' })} title="Otwórz kartę zgłoszenia">Otwórz</Link>
                </div>
                <h2 className="m-0 font-sans text-heading leading-6 font-semibold tracking-tight text-primary">{selected.subject}</h2>
                <p className={cx(note, 'text-secondary')}>{selected.customerName} · {selected.address}, {selected.city}</p>
                {previewBusy && <p className={cx(note, 'text-tertiary')}>Wczytywanie podglądu…</p>}
                {preview && (
                  <>
                    <ol className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Ścieżka statusu">
                      {preview.statusPath.map(step => (
                        <li key={step.key} className={cx('rounded-pill px-2 py-1 text-micro leading-4', step.done ? 'bg-subtle text-primary' : 'text-tertiary')}>{step.label}</li>
                      ))}
                    </ol>
                    <p className={cx(note, 'text-secondary')} title={`${preview.reactionHours} godzin od zgłoszenia`}>Reakcja: {preview.reactionHours} h</p>
                    <section>
                      <h3 className="m-0 mb-1 text-small font-medium text-primary">Od klienta</h3>
                      <p className={cx(note, 'whitespace-pre-wrap text-secondary')}>{preview.description}</p>
                    </section>
                    {manage && preview.status !== 'closed' && (
                      <section className="flex flex-col gap-2 rounded-md bg-subtle p-3">
                        <h3 className="m-0 text-small font-medium text-primary">Propozycja</h3>
                        <label className="flex flex-col gap-1 text-small text-secondary">
                          Technik
                          <select value={technicianId} onChange={e => setTechnicianId(e.target.value)} className={field} title="Przydziel (A)">
                            <option value="">Wybierz technika</option>
                            {(() => {
                              const opts = new Map<string, string>();
                              for (const t of technicians) opts.set(t.id, t.label);
                              if (preview.suggestedTechnician) opts.set(preview.suggestedTechnician.id, preview.suggestedTechnician.label);
                              if (preview.assignedTo && preview.assignedLabel) opts.set(preview.assignedTo, preview.assignedLabel);
                              return [...opts.entries()].map(([id, label]) => <option key={id} value={id}>{label}</option>);
                            })()}
                          </select>
                        </label>
                        {!technicians.length && !preview.suggestedTechnician && (
                          <p className={cx(note, 'text-tertiary')}>Brak techników z przypisaniem do klienta — dodaj w Ustawieniach albo otwórz kartę zgłoszenia.</p>
                        )}
                        <label className="flex flex-col gap-1 text-small text-secondary">
                          Termin wizyty
                          <input ref={timeRef} type={'datetime' + '-local'} value={localStart} onChange={e => setLocalStart(e.target.value)} className={field} title="Zaplanuj (P)" />
                        </label>
                        {error && <p role="alert" className={cx(note, 'text-danger')}>{error}</p>}
                        <Button variant="pri" size="sm" loading={assignBusy} title="Przydziel i zaplanuj (A)" onClick={() => void doAssign()}>Przydziel i zaplanuj</Button>
                      </section>
                    )}
                  </>
                )}
              </div>
            </aside>
          )}
        </div>
      </TablePage>
    </CollectionProvider>
  );
}