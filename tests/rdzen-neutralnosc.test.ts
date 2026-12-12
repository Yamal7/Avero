import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(import.meta.dirname, '..');
const adapter = JSON.parse(readFileSync(join(root, 'docs/adapter-rdzenia.json'), 'utf8')) as {
  zakazane_w_rdzeniu: string[];
};
const zakazane = adapter.zakazane_w_rdzeniu;

function pliki(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? pliki(join(dir, e.name)) : [join(dir, e.name)],
  );
}

function naruszenia(dir: string): string[] {
  const out: string[] = [];
  for (const plik of pliki(dir)) {
    const tekst = readFileSync(plik, 'utf8').toLowerCase();
    for (const slowo of zakazane) {
      if (tekst.includes(slowo.toLowerCase())) out.push(`${plik}: ${slowo}`);
    }
  }
  return out;
}

describe('neutralność rdzenia', () => {
  it('lista zakazanych słów nie jest pusta', () => {
    expect(zakazane.length).toBeGreaterThanOrEqual(8);
  });
  it('rdzen/ nie zawiera słów projektowych', () => {
    expect(naruszenia(join(root, 'rdzen'))).toEqual([]);
  });
  it.each(zakazane)('wykrywa słowo „%s” (przypadek negatywny, bez rozróżniania wielkości liter)', (slowo) => {
    const dir = mkdtempSync(join(tmpdir(), 'rdzen-'));
    try {
      mkdirSync(join(dir, 'etapy'));
      writeFileSync(join(dir, 'etapy/x.md'), `tekst o ${slowo.toUpperCase()}\n`);
      expect(naruszenia(dir)).toHaveLength(1);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('rdzen/etapy/katalog.md', () => {
  const tekst = readFileSync(join(root, 'rdzen/etapy/katalog.md'), 'utf8');
  const kody = (sekcja: RegExp) =>
    [...(tekst.split(sekcja)[0] ?? '').matchAll(/^\| `([^`]+)` \|/gm)].map((m) => m[1]);

  it('ma dokładnie dziesięć etapów', () => {
    expect(kody(/^Reguła ścieżek/m)).toEqual([
      'implementacja',
      'testy',
      'recenzja-kodu',
      'recenzja-designu',
      'odbior',
      'dokumentacja',
      'konfiguracja-reczna',
      'operacja-orkiestratora',
      'pilotaz',
      'przeglad-wlasciciela',
    ]);
  });
  it('ma dokładnie cztery etykiety wykonawców', () => {
    const sekcja = tekst.split(/^Słownik wykonawców/m)[1]!.split(/^Mapowanie/m)[0]!;
    const etykiety = [...sekcja.matchAll(/^\| `([^`]+)` \|/gm)].map((m) => m[1]);
    expect(etykiety).toEqual([
      'agent:claude',
      'agent:cursor',
      'wykonawca:wlasciciel',
      'wykonawca:orkiestrator',
    ]);
  });
  it('ma słownik trudności z dokładnie trzema wartościami', () => {
    const m = /`- Trudność: <([^>]+)>`/.exec(tekst);
    expect(m).not.toBeNull();
    expect(m![1]!.split('|').map((v) => v.trim())).toEqual(['niska', 'średnia', 'wysoka']);
  });
  it('zawiera regułę ścieżek i regułę D13', () => {
    expect(tekst).toContain('Reguła ścieżek');
    expect(tekst).toContain('Reguła D13');
  });
});
