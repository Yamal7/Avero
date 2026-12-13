import { describe, expect, it } from 'vitest';
import { checkPrBody } from '../scripts/pr-body-check.mjs';

const ok = `Closes KRA-12\n\nZatwierdził: …\n\n## Kryteria odbioru\n\n| Kryterium | Dowód | Stan |\n|---|---|---|\n| test | tests/a.test.ts | spełnione |\n\n## Odstępstwa od makiet\n\nbrak\n`;

describe('opis PR', () => {
  it('przepuszcza kompletny opis i nagłówek odstępstw', () => {
    expect(checkPrBody({ title: 'KRA-12 M1.1', body: ok, head: 'kra-12' })).toEqual([]);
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
    const body = ok.replace('spełnione', 'niespełnione');
    expect(checkPrBody({ title: 'KRA-12', body, head: 'kra-12' }).join('\n')).toMatch(/do akceptacji/);
    expect(checkPrBody({ title: '[do akceptacji] KRA-12', body, head: 'kra-12' })).toEqual([]);
  });
  it('wymaga pola Zatwierdził', () => {
    const body = ok.replace('Zatwierdził: …\n\n', '');
    expect(checkPrBody({ title: 'KRA-12', body, head: 'kra-12' }).join('\n')).toMatch(/Zatwierdził/);
  });
  it('przyjmuje Part of tylko razem z sekcją Etap 2', () => {
    const baza = 'Zatwierdził: …\n\n## Kryteria odbioru\n\n| Kryterium | Dowód | Stan |\n|---|---|---|\n| test | tests/a.test.ts | spełnione |\n';
    const zSekcja = `Part of KRA-84\n\n${baza}\n## Etap 2 (D13)\n\nkroki po scaleniu\n`;
    expect(checkPrBody({ title: 'KRA-84', body: zSekcja, head: 'cursor/kra-84' })).toEqual([]);
    const bezSekcji = `Part of KRA-84\n\n${baza}`;
    expect(checkPrBody({ title: 'KRA-84', body: bezSekcji, head: 'cursor/kra-84' }).join('\n')).toMatch(/Etap 2 \(D13\)/);
  });
  it('Closes nadal wystarcza bez sekcji Etap 2', () => {
    expect(checkPrBody({ title: 'KRA-12 M1.1', body: ok, head: 'kra-12' })).toEqual([]);
  });
  it('pomija bota planu i Dependabota', () => {
    expect(checkPrBody({ title: 'Plan', body: '', head: 'bot/linear-plan-sync' })).toEqual([]);
    expect(checkPrBody({ title: 'Bump', body: '', head: 'dependabot/npm/x', actor: 'dependabot[bot]' })).toEqual([]);
  });
});
