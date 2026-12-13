// Pakuje skille fazy czatu: w ZIP-ie folder skilla jest w korzeniu archiwum.
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { crc32, deflateRawSync, inflateRawSync } from 'node:zlib';
import { loadAdapter, ROOT } from './adapter.mjs';

const PODPIS_LOCAL = 0x04034b50;
const PODPIS_CENTRAL = 0x02014b50;
const PODPIS_EOCD = 0x06054b50;
const FLAGA_UTF8 = 0x800;
const WERSJA = 20;
const WERSJA_UNIX = (3 << 8) | 20;
const CZAS = 0;
const DATA = ((2020 - 1980) << 9) | (1 << 5) | 1;
const NAZWA_SKILLA = /^[a-z0-9][a-z0-9_-]*$/;

export function sumaCrc32(dane) {
  if (dane.length === 0) return 0;
  return crc32(dane) >>> 0;
}

export function nazwaSkilla(nazwa) {
  if (typeof nazwa !== 'string' || !NAZWA_SKILLA.test(nazwa)) {
    throw new Error(`Niedozwolona nazwa skilla: ${nazwa}`);
  }
  return nazwa;
}

function trybZewnetrzny(katalog) {
  return katalog ? 0x10 : 0;
}

export function zbudujZip(wpisy) {
  const local = [];
  const central = [];
  let offset = 0;
  for (const wpis of wpisy) {
    const nazwa = Buffer.from(wpis.nazwa, 'utf8');
    const katalog = Boolean(wpis.katalog) || wpis.nazwa.endsWith('/');
    const dane = katalog ? Buffer.alloc(0) : Buffer.from(wpis.dane);
    const metoda = katalog ? 0 : 8;
    const skompresowane = katalog ? dane : deflateRawSync(dane);
    const suma = sumaCrc32(dane);
    const naglowek = Buffer.alloc(30);
    naglowek.writeUInt32LE(PODPIS_LOCAL, 0);
    naglowek.writeUInt16LE(WERSJA, 4);
    naglowek.writeUInt16LE(FLAGA_UTF8, 6);
    naglowek.writeUInt16LE(metoda, 8);
    naglowek.writeUInt16LE(CZAS, 10);
    naglowek.writeUInt16LE(DATA, 12);
    naglowek.writeUInt32LE(suma, 14);
    naglowek.writeUInt32LE(skompresowane.length, 18);
    naglowek.writeUInt32LE(dane.length, 22);
    naglowek.writeUInt16LE(nazwa.length, 26);
    naglowek.writeUInt16LE(0, 28);
    local.push(naglowek, nazwa, skompresowane);

    const cd = Buffer.alloc(46);
    cd.writeUInt32LE(PODPIS_CENTRAL, 0);
    cd.writeUInt16LE(WERSJA_UNIX, 4);
    cd.writeUInt16LE(WERSJA, 6);
    cd.writeUInt16LE(FLAGA_UTF8, 8);
    cd.writeUInt16LE(metoda, 10);
    cd.writeUInt16LE(CZAS, 12);
    cd.writeUInt16LE(DATA, 14);
    cd.writeUInt32LE(suma, 16);
    cd.writeUInt32LE(skompresowane.length, 20);
    cd.writeUInt32LE(dane.length, 24);
    cd.writeUInt16LE(nazwa.length, 28);
    cd.writeUInt16LE(0, 30);
    cd.writeUInt16LE(0, 32);
    cd.writeUInt16LE(0, 34);
    cd.writeUInt16LE(0, 36);
    cd.writeUInt32LE(trybZewnetrzny(katalog), 38);
    cd.writeUInt32LE(offset, 42);
    central.push(cd, nazwa);
    offset += naglowek.length + nazwa.length + skompresowane.length;
  }
  const centralBuf = Buffer.concat(central);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(PODPIS_EOCD, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(wpisy.length, 8);
  eocd.writeUInt16LE(wpisy.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);
  return Buffer.concat([...local, centralBuf, eocd]);
}

function znajdzEocd(zip) {
  const start = Math.max(0, zip.length - 22 - 65535);
  for (let i = zip.length - 22; i >= start; i--) {
    if (zip.readUInt32LE(i) === PODPIS_EOCD) return i;
  }
  throw new Error('To nie jest archiwum ZIP.');
}

function czytajKatalog(zip) {
  const eocd = znajdzEocd(zip);
  const ile = zip.readUInt16LE(eocd + 10);
  let pozycja = zip.readUInt32LE(eocd + 16);
  const wpisy = [];
  for (let i = 0; i < ile; i++) {
    if (zip.readUInt32LE(pozycja) !== PODPIS_CENTRAL) throw new Error('Uszkodzony katalog ZIP.');
    const metoda = zip.readUInt16LE(pozycja + 10);
    const suma = zip.readUInt32LE(pozycja + 16);
    const rozmiarKompr = zip.readUInt32LE(pozycja + 20);
    const rozmiar = zip.readUInt32LE(pozycja + 24);
    const dlugoscNazwy = zip.readUInt16LE(pozycja + 28);
    const dlugoscExtra = zip.readUInt16LE(pozycja + 30);
    const dlugoscKomentarza = zip.readUInt16LE(pozycja + 32);
    const lokalny = zip.readUInt32LE(pozycja + 42);
    const nazwa = zip.subarray(pozycja + 46, pozycja + 46 + dlugoscNazwy).toString('utf8');
    wpisy.push({ nazwa, metoda, suma, rozmiarKompr, rozmiar, lokalny });
    pozycja += 46 + dlugoscNazwy + dlugoscExtra + dlugoscKomentarza;
  }
  return wpisy;
}

export function listaWpisow(zip) {
  return czytajKatalog(zip).map((wpis) => wpis.nazwa);
}

export function czytajWpis(zip, nazwa) {
  const wpis = czytajKatalog(zip).find((kandydat) => kandydat.nazwa === nazwa);
  if (!wpis) throw new Error(`Brak wpisu ${nazwa}.`);
  if (nazwa.endsWith('/')) return Buffer.alloc(0);
  if (zip.readUInt32LE(wpis.lokalny) !== PODPIS_LOCAL) throw new Error('Uszkodzony nagłówek ZIP.');
  const dlugoscNazwy = zip.readUInt16LE(wpis.lokalny + 26);
  const dlugoscExtra = zip.readUInt16LE(wpis.lokalny + 28);
  const start = wpis.lokalny + 30 + dlugoscNazwy + dlugoscExtra;
  const skompresowane = zip.subarray(start, start + wpis.rozmiarKompr);
  const dane = wpis.metoda === 0 ? Buffer.from(skompresowane) : inflateRawSync(skompresowane);
  if (dane.length !== wpis.rozmiar) throw new Error(`Zły rozmiar ${nazwa}.`);
  if (sumaCrc32(dane) !== wpis.suma) throw new Error(`Zła suma ${nazwa}.`);
  return dane;
}

function zbierz(katalog, prefiks) {
  const wpisy = [{ nazwa: `${prefiks}/`, dane: Buffer.alloc(0), katalog: true }];
  function idz(dir, rel) {
    for (const nazwa of readdirSync(dir).sort()) {
      const pelna = join(dir, nazwa);
      const sciezka = `${rel}/${nazwa}`;
      if (sciezka.split('/').some((czesc) => czesc === '..' || czesc === '')) {
        throw new Error(`Zła ścieżka w skillu: ${sciezka}`);
      }
      const st = lstatSync(pelna);
      if (st.isSymbolicLink()) throw new Error(`Dowiązanie nie wchodzi do archiwum: ${sciezka}`);
      if (st.isDirectory()) {
        wpisy.push({ nazwa: `${sciezka}/`, dane: Buffer.alloc(0), katalog: true });
        idz(pelna, sciezka);
      } else if (st.isFile()) {
        wpisy.push({ nazwa: sciezka, dane: readFileSync(pelna), katalog: false });
      }
    }
  }
  idz(katalog, prefiks);
  return wpisy;
}

export function pakujKatalog(katalog, nazwaFolderu) {
  const nazwa = nazwaSkilla(nazwaFolderu);
  const st = lstatSync(katalog);
  if (!st.isDirectory()) throw new Error(`To nie katalog skilla: ${nazwa}`);
  const skill = join(katalog, 'SKILL.md');
  if (!existsSync(skill) || !lstatSync(skill).isFile()) throw new Error(`Brak SKILL.md: ${nazwa}`);
  return zbudujZip(zbierz(katalog, nazwa));
}

export function nazwyZAdaptera(adapter) {
  const lista = adapter?.skille_fazy_czatu;
  if (!Array.isArray(lista) || lista.length === 0) throw new Error('Brak listy skilli fazy czatu.');
  return lista.map((nazwa) => nazwaSkilla(nazwa));
}

export function pakujSkille({ korzen = ROOT, nazwy, katalogZrodel, katalogWyjsciowy } = {}) {
  const lista = nazwy ? nazwy.map((nazwa) => nazwaSkilla(nazwa)) : nazwyZAdaptera(loadAdapter(join(korzen, 'docs/adapter-rdzenia.json')));
  const zrodla = katalogZrodel ?? join(korzen, 'rdzen/skille');
  const wyjscie = katalogWyjsciowy ?? join(korzen, 'wydanie/skille');
  mkdirSync(wyjscie, { recursive: true });
  const pliki = [];
  for (const nazwa of lista) {
    const zip = pakujKatalog(join(zrodla, nazwa), nazwa);
    const cel = join(wyjscie, `${nazwa}.zip`);
    writeFileSync(cel, zip);
    pliki.push(cel);
  }
  return pliki;
}

function argumentWyjscia(argv) {
  const idx = argv.indexOf('--wyjscie');
  if (idx === -1) return join(ROOT, 'wydanie/skille');
  const wart = argv[idx + 1];
  if (!wart || wart.startsWith('--')) throw new Error('Brak katalogu po --wyjscie.');
  return isAbsolute(wart) ? wart : join(process.cwd(), wart);
}

function main() {
  try {
    const pliki = pakujSkille({ katalogWyjsciowy: argumentWyjscia(process.argv) });
    for (const plik of pliki) process.stdout.write(`${plik}\n`);
  } catch (blad) {
    process.stderr.write(`${blad?.message || blad}\n`);
    process.exit(1);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
