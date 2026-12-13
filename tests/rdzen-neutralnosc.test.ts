import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { sprawdzNeutralnosc } from '../rdzen/skrypty/sprawdz-neutralnosc.mjs';

const root = join(import.meta.dirname, '..');
const adapter = JSON.parse(readFileSync(join(root, 'docs/adapter-rdzenia.json'), 'utf8')) as {
  zakazane_w_rdzeniu: string[];
  zespol_linear: { klucz: string };
};
const zakazane = adapter.zakazane_w_rdzeniu;

type WpisManifestu = { tryb?: string; cel?: string; zrodlo?: string; sciezka?: string };

function manifest(): { pliki: WpisManifestu[] } {
  return JSON.parse(readFileSync(join(root, 'rdzen/manifest.json'), 'utf8')) as { pliki: WpisManifestu[] };
}

function mini(slowo: string, plikiManifestu: WpisManifestu[], zapis: (dir: string) => void) {
  const dir = mkdtempSync(join(tmpdir(), 'rdzen-neutral-'));
  mkdirSync(join(dir, 'docs'), { recursive: true });
  mkdirSync(join(dir, 'rdzen'), { recursive: true });
  writeFileSync(join(dir, 'docs/adapter-rdzenia.json'), JSON.stringify({ zakazane_w_rdzeniu: [slowo] }));
  writeFileSync(join(dir, 'rdzen/manifest.json'), JSON.stringify({ pliki: plikiManifestu }));
  writeFileSync(join(dir, 'rdzen/czysty.md'), 'bez slowa z listy\n');
  zapis(dir);
  return dir;
}

describe('neutralność rdzenia', () => {
  it('lista zakazanych słów nie jest pusta', () => {
    expect(zakazane.length).toBeGreaterThanOrEqual(8);
  });

  it('moduł zgadza się na rdzen/ i na plikach manifestu o trybie dosłowna', () => {
    expect(sprawdzNeutralnosc(root)).toEqual({ kod: 0, naruszenia: [] });
  });

  it('„KRA-” w kopii o trybie podstawienie jest dozwolone, a w źródle w rdzen/ daje porażkę', () => {
    const wpis = manifest().pliki.find((kandydat) => kandydat.cel === '.github/pull_request_template.md');
    expect(wpis?.tryb).toBe('podstawienie');
    const kopia = readFileSync(join(root, '.github/pull_request_template.md'), 'utf8');
    const zrodlo = readFileSync(join(root, 'rdzen/szablony/pull_request_template.md'), 'utf8');
    expect(kopia).toContain(`${adapter.zespol_linear.klucz}-`);
    expect(kopia).toContain('KRA-');
    expect(zrodlo).not.toContain('KRA-');
    expect(sprawdzNeutralnosc(root).kod).toBe(0);

    const dir = mini('KRA-', [{ zrodlo: 'rdzen/zrodlo.md', cel: 'kopia.md', tryb: 'podstawienie' }], (katalog) => {
      writeFileSync(join(katalog, 'rdzen/zrodlo.md'), 'Closes {{ zespol_klucz }}-\n');
      writeFileSync(join(katalog, 'kopia.md'), 'Closes KRA-\n');
    });
    try {
      expect(sprawdzNeutralnosc(dir).kod).toBe(0);
      writeFileSync(join(dir, 'rdzen/zrodlo.md'), 'w źródle KRA-\n');
      const porazka = sprawdzNeutralnosc(dir);
      expect(porazka.kod).toBe(1);
      expect(porazka.naruszenia.some((linia) => linia.startsWith('rdzen/zrodlo.md'))).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it.each(zakazane)('wykrywa „%s” w pliku rdzen/ (bez rozróżniania wielkości liter)', (slowo) => {
    const dir = mini(slowo, [], (katalog) => {
      mkdirSync(join(katalog, 'rdzen/etapy'), { recursive: true });
      writeFileSync(join(katalog, 'rdzen/etapy/x.md'), `tekst o ${slowo.toUpperCase()}\n`);
    });
    try {
      const wynik = sprawdzNeutralnosc(dir);
      expect(wynik.kod).toBe(1);
      expect(wynik.naruszenia.some((linia) => linia.startsWith('rdzen/etapy/x.md'))).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it.each(zakazane)('wykrywa „%s” w pliku manifestu o trybie dosłowna', (slowo) => {
    const dir = mini(slowo, [{ sciezka: '.github/workflows/przyklad.yml', tryb: 'dosłowna' }], (katalog) => {
      mkdirSync(join(katalog, '.github/workflows'), { recursive: true });
      writeFileSync(join(katalog, '.github/workflows/przyklad.yml'), `nazwa: ${slowo.toUpperCase()}\n`);
    });
    try {
      const wynik = sprawdzNeutralnosc(dir);
      expect(wynik.kod).toBe(1);
      expect(wynik.naruszenia.some((linia) => linia.startsWith('.github/workflows/przyklad.yml'))).toBe(true);
      expect(wynik.naruszenia.some((linia) => linia.startsWith('rdzen/'))).toBe(false);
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
