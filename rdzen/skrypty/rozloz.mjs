// Kopiuje źródła rdzenia tam, gdzie czytają je narzędzia. Kierunek jest jeden: rdzen/ → kopia.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadAdapter, ROOT, wartosc } from './adapter.mjs';

export function czytajManifest(korzen = ROOT) {
  return JSON.parse(readFileSync(join(korzen, 'rdzen/manifest.json'), 'utf8'));
}

export function komentarzGeneracji(zrodlo) {
  return `<!-- plik generowany z \`${zrodlo}\`, nie edytuj -->\n`;
}

export function dolaczKomentarz(tresc, zrodlo) {
  const linia = komentarzGeneracji(zrodlo);
  if (tresc.startsWith('---\n')) {
    const koniec = tresc.indexOf('\n---\n', 3);
    if (koniec === -1) throw new Error(`Brak końca nagłówka YAML: ${zrodlo}`);
    const po = koniec + '\n---\n'.length;
    return tresc.slice(0, po) + linia + tresc.slice(po);
  }
  return linia + tresc;
}

export function podstaw(tresc, adapter, mapa) {
  let wynik = tresc;
  for (const [nazwa, klucz] of Object.entries(mapa ?? {})) {
    const token = `{{ ${nazwa} }}`;
    if (!wynik.includes(token)) continue;
    const wart = wartosc(adapter, klucz);
    if (typeof wart !== 'string' || wart.length === 0) {
      throw new Error(`Brak wartości podstawienia ${nazwa} (${klucz}).`);
    }
    wynik = wynik.replaceAll(token, wart);
  }
  return wynik;
}

export function przygotuj(korzen = ROOT, { adapter, manifest } = {}) {
  const man = manifest ?? czytajManifest(korzen);
  const ad = adapter ?? loadAdapter(join(korzen, 'docs/adapter-rdzenia.json'));
  const pliki = [];
  for (const wpis of man.pliki) {
    if (!wpis.zrodlo || !wpis.cel) continue;
    const surowe = readFileSync(join(korzen, wpis.zrodlo), 'utf8');
    const poPodstawieniu = wpis.tryb === 'podstawienie' ? podstaw(surowe, ad, man.podstawienia) : surowe;
    pliki.push({
      wpis,
      cel: join(korzen, wpis.cel),
      tresc: dolaczKomentarz(poPodstawieniu, wpis.zrodlo),
    });
  }
  return pliki;
}

export function porownaj(korzen = ROOT, opcje) {
  const roznice = [];
  for (const plik of przygotuj(korzen, opcje)) {
    let aktualna = null;
    try {
      aktualna = readFileSync(plik.cel, 'utf8');
    } catch {
      aktualna = null;
    }
    if (aktualna !== plik.tresc) roznice.push(plik.wpis.cel);
  }
  return roznice;
}

export function zapisz(korzen = ROOT, opcje) {
  const pliki = przygotuj(korzen, opcje);
  for (const plik of pliki) {
    mkdirSync(dirname(plik.cel), { recursive: true });
    writeFileSync(plik.cel, plik.tresc);
  }
  return pliki.map((plik) => plik.wpis.cel);
}

function main() {
  const check = process.argv.includes('--check');
  if (check) {
    const roznice = porownaj(ROOT);
    if (roznice.length) {
      process.stderr.write(roznice.map((sciezka) => `różnica: ${sciezka}`).join('\n') + '\n');
      process.exit(1);
    }
    process.stdout.write('zgodne\n');
    return;
  }
  const cele = zapisz(ROOT);
  process.stdout.write(cele.join('\n') + '\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
