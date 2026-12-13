import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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

type WpisManifestu = { tryb?: string; cel?: string; zrodlo?: string; sciezka?: string };

function manifest(): { pliki: WpisManifestu[] } {
  return JSON.parse(readFileSync(join(root, 'rdzen/manifest.json'), 'utf8')) as { pliki: WpisManifestu[] };
}

function tekstMaSlowo(tekst: string, slowo: string) {
  return tekst.toLowerCase().includes(slowo.toLowerCase());
}

function naruszeniaPliku(plik: string): string[] {
  const tekst = readFileSync(plik, 'utf8');
  return zakazane.filter((slowo) => tekstMaSlowo(tekst, slowo)).map((slowo) => `${plik}: ${slowo}`);
}

function naruszenia(dir: string): string[] {
  return pliki(dir).flatMap((plik) => naruszeniaPliku(plik));
}

function plikiDoslowne(): string[] {
  return manifest()
    .pliki.filter((wpis) => wpis.tryb === 'dosłowna')
    .map((wpis) => join(root, wpis.cel || wpis.sciezka || ''))
    .filter((plik) => plik !== root && existsSync(plik));
}

describe('neutralność rdzenia', () => {
  it('lista zakazanych słów nie jest pusta', () => {
    expect(zakazane.length).toBeGreaterThanOrEqual(8);
  });
  it('rdzen/ nie zawiera słów projektowych', () => {
    expect(naruszenia(join(root, 'rdzen'))).toEqual([]);
  });
  it('pliki manifestu o trybie dosłowna nie zawierają słów projektowych', () => {
    const trafienia = plikiDoslowne().flatMap((plik) => naruszeniaPliku(plik));
    expect(trafienia).toEqual([]);
  });
  it('słowo z adaptera w kopii z podstawienia jest dozwolone, a w źródle w rdzen/ daje porażkę', () => {
    const trafienia: { cel: string; zrodlo: string; slowo: string }[] = [];
    for (const wpis of manifest().pliki) {
      if (wpis.tryb !== 'podstawienie' || !wpis.cel || !wpis.zrodlo) continue;
      const tekst = readFileSync(join(root, wpis.cel), 'utf8');
      for (const slowo of zakazane) {
        if (tekstMaSlowo(tekst, slowo)) trafienia.push({ cel: wpis.cel, zrodlo: wpis.zrodlo, slowo });
      }
    }
    expect(trafienia.length).toBeGreaterThan(0);
    const doslowne = new Set(plikiDoslowne());
    for (const trafienie of trafienia) {
      expect(doslowne.has(join(root, trafienie.cel))).toBe(false);
      const zrodlo = readFileSync(join(root, trafienie.zrodlo), 'utf8');
      expect(tekstMaSlowo(zrodlo, trafienie.slowo)).toBe(false);
    }
    const dir = mkdtempSync(join(tmpdir(), 'rdzen-kopia-'));
    try {
      writeFileSync(join(dir, 'zrodlo.md'), `w źródle ${trafienia[0]!.slowo}\n`);
      expect(naruszenia(dir)).toHaveLength(1);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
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
