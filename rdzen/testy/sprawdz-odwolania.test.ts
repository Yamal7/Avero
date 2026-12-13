import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { sprawdz, sprawdzTresc } from '../skrypty/sprawdz-odwolania.mjs';

const root = join(import.meta.dirname, '../..');

describe('odwołania workflowów', () => {
  it('na repozytorium kończy się kodem 0 i pomija workflowy, których jeszcze nie ma', () => {
    const wynik = sprawdz(root);
    expect(wynik.kod).toBe(0);
    expect(wynik.braki).toEqual([]);
    expect(wynik.ostrzezenia.join('\n')).not.toMatch(/rdzen\.yml/);
    expect(wynik.ostrzezenia.join('\n')).toMatch(/planowanie\.yml/);
  });

  it('pada na node rdzen/skrypty/brak.mjs', () => {
    const wynik = sprawdzTresc('run: node rdzen/skrypty/brak.mjs\n', root);
    expect(wynik.kod).toBe(1);
    expect(wynik.braki).toContain('rdzen/skrypty/brak.mjs');
  });
});
