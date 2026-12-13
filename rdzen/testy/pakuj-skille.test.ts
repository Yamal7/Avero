import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  czytajWpis,
  listaWpisow,
  nazwaSkilla,
  nazwyZAdaptera,
  pakujKatalog,
  pakujSkille,
  sumaCrc32,
} from '../skrypty/pakuj-skille.mjs';

const root = join(import.meta.dirname, '../..');

function katalogSyntetyczny() {
  const dir = mkdtempSync(join(tmpdir(), 'pakuj-skill-'));
  const skill = join(dir, 'zrodla/alfa');
  mkdirSync(join(skill, 'notatki'), { recursive: true });
  const tresc = '---\nname: "alfa"\n---\n\n# Alfa\n';
  writeFileSync(join(skill, 'SKILL.md'), tresc);
  writeFileSync(join(skill, 'notatki/dopisek.txt'), 'dopisek\n');
  return { dir, skill, tresc };
}

describe('pakowanie skilli', () => {
  it('liczy CRC-32 tak jak archiwum ZIP', () => {
    expect(sumaCrc32(Buffer.from('123456789'))).toBe(0xcbf43926);
    expect(sumaCrc32(Buffer.alloc(0))).toBe(0);
  });

  it('pakuje katalog syntetyczny z folderem skilla w korzeniu archiwum', () => {
    const { dir, skill, tresc } = katalogSyntetyczny();
    const zip = pakujKatalog(skill, 'alfa');
    const wpisy = listaWpisow(zip);
    expect(wpisy).toEqual(['alfa/', 'alfa/SKILL.md', 'alfa/notatki/', 'alfa/notatki/dopisek.txt']);
    expect(wpisy.every((wpis) => wpis === 'alfa/' || wpis.startsWith('alfa/'))).toBe(true);
    expect(wpisy.some((wpis) => wpis.startsWith('zrodla/'))).toBe(false);
    expect(czytajWpis(zip, 'alfa/SKILL.md').toString('utf8')).toBe(tresc);
    expect(czytajWpis(zip, 'alfa/notatki/dopisek.txt').toString('utf8')).toBe('dopisek\n');

    const plik = join(dir, 'alfa.zip');
    writeFileSync(plik, zip);
    const lista = spawnSync('unzip', ['-l', plik], { encoding: 'utf8' });
    expect(lista.status).toBe(0);
    expect(lista.stdout).toContain('alfa/SKILL.md');
    const nazwy = spawnSync('unzip', ['-Z1', plik], { encoding: 'utf8' });
    expect(nazwy.status).toBe(0);
    expect(nazwy.stdout.split('\n').filter(Boolean)).toEqual(wpisy);
    const wypakowany = spawnSync('unzip', ['-p', plik, 'alfa/SKILL.md'], { encoding: 'utf8' });
    expect(wypakowany.status).toBe(0);
    expect(wypakowany.stdout).toBe(tresc);
  });

  it('odrzuca nazwę ze ścieżką i skill bez SKILL.md', () => {
    expect(() => nazwaSkilla('../alfa')).toThrow(/Niedozwolona nazwa/);
    expect(() => nazwaSkilla('a/b')).toThrow(/Niedozwolona nazwa/);
    expect(() => nazwyZAdaptera({ skille_fazy_czatu: [] })).toThrow(/Brak listy/);
    const dir = mkdtempSync(join(tmpdir(), 'pakuj-pusty-'));
    const skill = join(dir, 'alfa');
    mkdirSync(skill, { recursive: true });
    expect(() => pakujKatalog(skill, 'alfa')).toThrow(/Brak SKILL.md/);
  });

  it('nie pakuje dowiązania symbolicznego', () => {
    const { skill } = katalogSyntetyczny();
    symlinkSync(skill, join(skill, 'skrot'));
    expect(() => pakujKatalog(skill, 'alfa')).toThrow(/Dowiązanie/);
  });

  it('zapisuje zip wskazanej nazwy, a SKILL.md jest zgodny ze źródłem', () => {
    const { dir, tresc } = katalogSyntetyczny();
    const wyjscie = join(dir, 'wydanie');
    const pliki = pakujSkille({
      nazwy: ['alfa'],
      katalogZrodel: join(dir, 'zrodla'),
      katalogWyjsciowy: wyjscie,
    });
    expect(pliki).toEqual([join(wyjscie, 'alfa.zip')]);
    const zip = readFileSync(pliki[0]);
    expect(listaWpisow(zip)[0]).toBe('alfa/');
    expect(czytajWpis(zip, 'alfa/SKILL.md').toString('utf8')).toBe(tresc);
  });

  it('pakuje nazwy z adaptera i treść SKILL.md zgadza się ze źródłem', () => {
    const adapter = JSON.parse(readFileSync(join(root, 'docs/adapter-rdzenia.json'), 'utf8')) as {
      skille_fazy_czatu: string[];
    };
    const nazwy = nazwyZAdaptera(adapter);
    expect(nazwy.length).toBeGreaterThan(0);
    const dir = mkdtempSync(join(tmpdir(), 'pakuj-adapter-'));
    const pliki = pakujSkille({ nazwy, katalogWyjsciowy: dir });
    expect(pliki).toHaveLength(nazwy.length);
    for (const nazwa of nazwy) {
      const zip = readFileSync(join(dir, `${nazwa}.zip`));
      const zrodlo = readFileSync(join(root, 'rdzen/skille', nazwa, 'SKILL.md'));
      expect(listaWpisow(zip)).toContain(`${nazwa}/SKILL.md`);
      expect(czytajWpis(zip, `${nazwa}/SKILL.md`).equals(zrodlo)).toBe(true);
      const lista = spawnSync('unzip', ['-Z1', join(dir, `${nazwa}.zip`)], { encoding: 'utf8' });
      expect(lista.status).toBe(0);
      expect(lista.stdout.split('\n')).toContain(`${nazwa}/SKILL.md`);
    }
  });

  it('workflow reaguje tylko na tag i sprawdza unzip -l', () => {
    const tresc = readFileSync(join(root, '.github/workflows/rdzen-skille-zip.yml'), 'utf8');
    expect(tresc).toContain('rdzen-v*');
    expect(tresc).toContain('rdzen/skrypty/pakuj-skille.mjs');
    expect(tresc).toContain('unzip -l');
    expect(tresc).not.toMatch(/^\s*(workflow_dispatch|schedule|pull_request):/m);
  });
});
