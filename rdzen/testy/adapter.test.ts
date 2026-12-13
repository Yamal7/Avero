import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { formatGithubOutput, loadAdapter, PLACEHOLDER_MODELU, wyjsciaAdaptera } from '../skrypty/adapter.mjs';

const root = join(import.meta.dirname, '../..');

describe('adapter', () => {
  const adapter = loadAdapter();

  it('czyta prefiks, menedżera i polecenie instalacji', () => {
    const wyjscia = wyjsciaAdaptera(adapter, { korzen: root });
    expect(wyjscia.branch_prefix).toBe(adapter.galaz_zadania_prefiks);
    expect(wyjscia.branch_prefix.length).toBeGreaterThan(0);
    expect(wyjscia.branch_name_template).toBe(`${adapter.galaz_zadania_prefiks}{{description}}`);
    expect(wyjscia.menedzer_pakietow).toBe(adapter.menedzer_pakietow);
    expect(wyjscia.instalacja).toBe(adapter.polecenia_weryfikacji.instalacja);
    expect(wyjscia.plik_promptu).toBe(adapter.plik_promptu_wykonawcy);
    expect(wyjscia.prompt).toContain(PLACEHOLDER_MODELU);
  });

  it('podstawia model wykonawcy w promptcie', () => {
    const wyjscia = wyjsciaAdaptera(adapter, { korzen: root, model: 'opus' });
    expect(wyjscia.prompt).toContain('opus');
    expect(wyjscia.prompt).not.toContain(PLACEHOLDER_MODELU);
  });

  it('zapisuje wartość wielowierszową do GITHUB_OUTPUT', () => {
    const tekst = formatGithubOutput({ branch_prefix: 'abc-', prompt: 'linia\ndruga\n' });
    expect(tekst).toContain('branch_prefix=abc-\n');
    expect(tekst).toContain('prompt<<RDZEN_OUTPUT_EOF\nlinia\ndruga\nRDZEN_OUTPUT_EOF\n');
  });

  it('czyta adapter z podanej ścieżki', () => {
    const dir = mkdtempSync(join(tmpdir(), 'adapter-'));
    const sciezka = join(dir, 'adapter.json');
    writeFileSync(sciezka, JSON.stringify({ galaz_zadania_prefiks: 'abc-', zespol_linear: { klucz: 'ABC' } }));
    expect(loadAdapter(sciezka).zespol_linear.klucz).toBe('ABC');
    expect(loadAdapter(sciezka).galaz_zadania_prefiks).toBe('abc-');
  });
});
