import { describe, expect, it } from 'vitest';
import { loadAdapter } from '../skrypty/adapter.mjs';
import { checkPrBody } from '../skrypty/pr-body-check.mjs';

const klucz = loadAdapter().zespol_linear.klucz;

function opis(odwolanie: string, stan = 'spełnione') {
  return `${odwolanie}\n\nZatwierdził: …\n\n## Kryteria odbioru\n\n| Kryterium | Dowód | Stan |\n|---|---|---|\n| test | tests/a.test.ts | ${stan} |\n`;
}

describe('opis PR', () => {
  it('przepuszcza kompletny opis z kluczem z adaptera', () => {
    expect(checkPrBody({ title: `${klucz}-12`, body: opis(`Closes ${klucz}-12`), head: 'cursor/x' })).toEqual([]);
  });
  it('wymaga Closes albo jawnego „poza zadaniem”', () => {
    expect(checkPrBody({ title: 'Coś', body: '## Kryteria odbioru\n| a | b | spełnione |', head: 'cursor/x' }).join('\n')).toMatch(/Closes/);
    expect(checkPrBody({
      title: 'Infra',
      body: '## Poza zadaniem Linear\n\nZatwierdził: …\n\n## Kryteria odbioru\n| a | b | spełnione |',
      head: 'cursor/x',
    })).toEqual([]);
  });
  it('niespełnione kryterium wymaga tytułu do akceptacji', () => {
    const body = opis(`Closes ${klucz}-12`, 'niespełnione');
    expect(checkPrBody({ title: `${klucz}-12`, body, head: 'cursor/x' }).join('\n')).toMatch(/do akceptacji/);
    expect(checkPrBody({ title: `[do akceptacji] ${klucz}-12`, body, head: 'cursor/x' })).toEqual([]);
  });
  it('wymaga pola Zatwierdził', () => {
    const body = opis(`Closes ${klucz}-12`).replace('Zatwierdził: …\n\n', '');
    expect(checkPrBody({ title: `${klucz}-12`, body, head: 'cursor/x' }).join('\n')).toMatch(/Zatwierdził/);
  });
  it('przyjmuje Part of tylko razem z sekcją Etap 2', () => {
    const baza = 'Zatwierdził: …\n\n## Kryteria odbioru\n\n| Kryterium | Dowód | Stan |\n|---|---|---|\n| test | tests/a.test.ts | spełnione |\n';
    const zSekcja = `Part of ${klucz}-84\n\n${baza}\n## Etap 2 (D13)\n\nkroki po scaleniu\n`;
    expect(checkPrBody({ title: `${klucz}-84`, body: zSekcja, head: 'cursor/x' })).toEqual([]);
    const bezSekcji = `Part of ${klucz}-84\n\n${baza}`;
    expect(checkPrBody({ title: `${klucz}-84`, body: bezSekcji, head: 'cursor/x' }).join('\n')).toMatch(/Etap 2 \(D13\)/);
  });
  it('Closes nadal wystarcza bez sekcji Etap 2', () => {
    expect(checkPrBody({ title: `${klucz}-12`, body: opis(`Closes ${klucz}-12`), head: 'cursor/x' })).toEqual([]);
  });
  it('klucz testowy przyjmuje Closes ABC-1 i odrzuca brak odwołania', () => {
    const baza = 'Zatwierdził: …\n\n## Kryteria odbioru\n\n| Kryterium | Dowód | Stan |\n|---|---|---|\n| test | tests/a.test.ts | spełnione |\n';
    expect(checkPrBody({ title: 'ABC-1', body: `Closes ABC-1\n\n${baza}`, teamKey: 'ABC' })).toEqual([]);
    expect(checkPrBody({ title: 'ABC-1', body: baza, teamKey: 'ABC' }).join('\n')).toMatch(/Closes ABC/);
    expect(checkPrBody({ title: 'ABC-1', body: `Closes ${klucz}-1\n\n${baza}`, teamKey: 'ABC' }).join('\n')).toMatch(/Closes ABC/);
  });
  it('pomija bota planu i Dependabota', () => {
    expect(checkPrBody({ title: 'Plan', body: '', head: 'bot/linear-plan-sync' })).toEqual([]);
    expect(checkPrBody({ title: 'Bump', body: '', head: 'dependabot/npm/x', actor: 'dependabot[bot]' })).toEqual([]);
  });
});
