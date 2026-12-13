import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadAdapter } from '../skrypty/adapter.mjs';
import { dolaczKomentarz, podstaw, porownaj, zapisz } from '../skrypty/rozloz.mjs';

const root = join(import.meta.dirname, '../..');

describe('rozłożenie kopii', () => {
  it('zostawia nagłówek YAML z name na początku skilla', () => {
    const tresc = dolaczKomentarz('---\nname: "napisz-plan"\n---\n\n# Tytuł\n', 'rdzen/skille/napisz-plan/SKILL.md');
    expect(tresc.startsWith('---\nname: "napisz-plan"\n---\n')).toBe(true);
    expect(tresc.indexOf('name:')).toBeLessThan(tresc.indexOf('plik generowany'));
  });

  it('podstawia klucz zespołu i polecenia', () => {
    const mapa = {
      zespol_klucz: 'zespol_linear.klucz',
      polecenie_szybkie: 'polecenia_weryfikacji.szybka',
      polecenie_pelne: 'polecenia_weryfikacji.pelna',
    };
    const adapter = {
      zespol_linear: { klucz: 'ABC' },
      polecenia_weryfikacji: { szybka: 'szybko', pelna: 'pelnie' },
    };
    expect(podstaw('Closes {{ zespol_klucz }}-\n{{ polecenie_szybkie }} {{ polecenie_pelne }}', adapter, mapa)).toBe(
      'Closes ABC-\nszybko pelnie',
    );
  });

  it('--check jest 0 na zgodnej kopii i 1 po jej zmianie', () => {
    const dir = mkdtempSync(join(tmpdir(), 'rozloz-'));
    const manifest = {
      podstawienia: { zespol_klucz: 'zespol_linear.klucz' },
      pliki: [{ zrodlo: 'rdzen/szablony/szablon.md', cel: 'kopia.md', tryb: 'podstawienie' as const }],
    };
    const adapter = { zespol_linear: { klucz: 'ABC' } };
    mkdirSync(join(dir, 'rdzen/szablony'), { recursive: true });
    writeFileSync(join(dir, 'rdzen/szablony/szablon.md'), 'Closes {{ zespol_klucz }}-\n');
    expect(porownaj(dir, { adapter, manifest })).toEqual(['kopia.md']);
    zapisz(dir, { adapter, manifest });
    expect(porownaj(dir, { adapter, manifest })).toEqual([]);
    expect(readFileSync(join(dir, 'kopia.md'), 'utf8')).toContain('Closes ABC-');
    writeFileSync(join(dir, 'kopia.md'), 'zmieniona kopia\n');
    expect(porownaj(dir, { adapter, manifest })).toEqual(['kopia.md']);
  });

  it('kopia szablonu PR ma klucz zespołu z adaptera, a skill zaczyna się od name', () => {
    const adapter = loadAdapter();
    const szablon = readFileSync(join(root, '.github/pull_request_template.md'), 'utf8');
    expect(szablon).toContain(`Closes ${adapter.zespol_linear.klucz}-`);
    expect(szablon).toContain(adapter.polecenia_weryfikacji.pelna);
    expect(szablon).toContain('plik generowany z `rdzen/szablony/pull_request_template.md`');
    for (const skill of ['napisz-plan', 'recenzja-planu', 'przygotuj-brief', 'recenzja-briefu']) {
      const tresc = readFileSync(join(root, '.claude/skills', skill, 'SKILL.md'), 'utf8');
      expect(tresc.startsWith('---\nname:')).toBe(true);
    }
  });
});
