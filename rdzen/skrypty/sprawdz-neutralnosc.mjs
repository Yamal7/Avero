// Słowa z adaptera nie mogą wejść do rdzen/ ani do plików manifestu o trybie dosłowna.
// Kopie o trybie podstawienie pomija: wartości z adaptera są tam zamierzone, a zgodność ze źródłem pilnuje rozloz.mjs --check.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadAdapter, ROOT } from './adapter.mjs';
import { czytajManifest } from './rozloz.mjs';

export function tekstMaSlowo(tekst, slowo) {
  return String(tekst).toLowerCase().includes(String(slowo).toLowerCase());
}

function slowaZakazane(adapter) {
  const lista = adapter?.zakazane_w_rdzeniu;
  if (!Array.isArray(lista)) return [];
  return lista.filter((slowo) => typeof slowo === 'string' && slowo.length > 0);
}

function plikiWKatalogu(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((wpis) => {
    const sciezka = join(dir, wpis.name);
    return wpis.isDirectory() ? plikiWKatalogu(sciezka) : [sciezka];
  });
}

function dopisz(naruszenia, korzen, plik, slowa) {
  const tekst = readFileSync(plik, 'utf8');
  const rel = relative(korzen, plik);
  for (const slowo of slowa) {
    if (tekstMaSlowo(tekst, slowo)) naruszenia.push(`${rel}: ${slowo}`);
  }
}

export function sprawdzNeutralnosc(korzen = ROOT) {
  const slowa = slowaZakazane(loadAdapter(join(korzen, 'docs/adapter-rdzenia.json')));
  if (!slowa.length) return { kod: 1, naruszenia: ['pusta lista zakazanych słów'] };
  const naruszenia = [];
  const katalog = join(korzen, 'rdzen');
  if (existsSync(katalog)) {
    for (const plik of plikiWKatalogu(katalog)) dopisz(naruszenia, korzen, plik, slowa);
  }
  for (const wpis of czytajManifest(korzen).pliki) {
    if (wpis.tryb !== 'dosłowna') continue;
    const rel = wpis.cel || wpis.sciezka;
    if (!rel || rel === 'rdzen' || rel.startsWith('rdzen/')) continue;
    const abs = join(korzen, rel);
    if (!existsSync(abs) || !statSync(abs).isFile()) continue;
    dopisz(naruszenia, korzen, abs, slowa);
  }
  return { kod: naruszenia.length ? 1 : 0, naruszenia };
}

function main() {
  const wynik = sprawdzNeutralnosc(ROOT);
  if (wynik.kod !== 0) {
    process.stderr.write(wynik.naruszenia.join('\n') + '\n');
    process.exit(wynik.kod);
  }
  process.stdout.write('neutralność zgodna\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
