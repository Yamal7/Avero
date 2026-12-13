import { describe, expect, it } from 'vitest';
import { labelsFor } from '../rdzen/skrypty/agent-labels.mjs';
import { summarize } from '../scripts/agent-metrics.mjs';

describe('etykiety agenta', () => {
  it('z gałęzi cursor i z sekcji Agent, nie z reszty opisu', () => {
    const labels = labelsFor({
      head: 'cursor/przyklad',
      body: 'Kiedyś pisał to Claude.\n\n## Agent\n\nNarzędzie / model: Cursor / Grok 4.7\n',
    });
    expect(labels).toContain('agent:cursor');
    expect(labels).toContain('model:grok');
    expect(labels).not.toContain('agent:claude');
  });
  it('pomija bota planu', () => {
    expect(labelsFor({ head: 'bot/linear-plan-sync', body: '## Agent\nmodel: Opus' })).toEqual([]);
  });
  it('poznaje haiku w sekcji Agent', () => {
    expect(labelsFor({ head: 'kra-1-claude', body: '## Agent\n\nNarzędzie / model: haiku\n' })).toContain('model:haiku');
  });
});

describe('metryki', () => {
  it('liczy plan-sync, kryteria i medianę w oknie 7 dni', () => {
    const now = new Date('2026-12-07T00:00:00Z');
    const text = summarize([
      { createdAt: '2026-12-06T00:00:00Z', headRefName: 'kra-1', body: '## Kryteria odbioru\n', additions: 100 },
      { createdAt: '2026-12-06T00:00:00Z', headRefName: 'kra-2', body: 'bez tabeli', additions: 300 },
      { createdAt: '2026-12-06T00:00:00Z', headRefName: 'bot/linear-plan-sync', body: '', additions: 5 },
      { createdAt: '2026-11-01T00:00:00Z', headRefName: 'kra-stary', body: '', additions: 9999 },
    ], { now });
    expect(text).toMatch(/Plan-sync \(gałąź bot\/\): 1/);
    expect(text).toMatch(/Z tabelą kryteriów: 1 z 2/);
    expect(text).toMatch(/Mediana dodanych linii \(poza bot\/\): 100/);
  });
});
