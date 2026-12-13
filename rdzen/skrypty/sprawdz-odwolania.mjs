// Czy workflow z manifestu wskazuje pliki, które są w repozytorium.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadAdapter, ROOT, wartosc } from './adapter.mjs';
import { czytajManifest } from './rozloz.mjs';

const WEZEL_NODE = /\bnode\s+([A-Za-z0-9_./-]+\.mjs)\b/g;
const PLIK_AGENTA = /\.claude\/agents\/[A-Za-z0-9_.-]+\.md/g;
const SZABLON = '.github/pull_request_template.md';

export function wezlyNode(tresc) {
  return [...String(tresc).matchAll(WEZEL_NODE)].map((trafienie) => trafienie[1]);
}

export function odwolaniaPlikow(tresc) {
  const tekst = String(tresc);
  const agenci = [...tekst.matchAll(PLIK_AGENTA)].map((trafienie) => trafienie[0]);
  const szablon = tekst.includes(SZABLON) ? [SZABLON] : [];
  return [...new Set([...agenci, ...szablon])];
}

function importyWzgledne(tresc, katalog) {
  const out = [];
  for (const trafienie of String(tresc).matchAll(/from\s+['"](\.[^'"]+\.mjs)['"]/g)) {
    out.push(join(katalog, trafienie[1]));
  }
  return out;
}

function dopiszBrak(braki, korzen, sciezkaAbs) {
  const rel = relative(korzen, sciezkaAbs);
  if (!braki.includes(rel)) braki.push(rel);
}

function przejdzSkrypt(abs, korzen, braki, widziane) {
  if (widziane.has(abs)) return;
  widziane.add(abs);
  if (!existsSync(abs)) {
    dopiszBrak(braki, korzen, abs);
    return;
  }
  const tresc = readFileSync(abs, 'utf8');
  for (const cel of importyWzgledne(tresc, dirname(abs))) przejdzSkrypt(cel, korzen, braki, widziane);
  for (const rel of odwolaniaPlikow(tresc)) {
    if (!existsSync(join(korzen, rel))) dopiszBrak(braki, korzen, join(korzen, rel));
  }
}

export function sprawdzTresc(tresc, korzen = ROOT, { adapter } = {}) {
  const braki = [];
  const widziane = new Set();
  const wezly = wezlyNode(tresc);
  for (const rel of wezly) przejdzSkrypt(join(korzen, rel), korzen, braki, widziane);
  for (const rel of odwolaniaPlikow(tresc)) {
    if (!existsSync(join(korzen, rel))) dopiszBrak(braki, korzen, join(korzen, rel));
  }
  if (wezly.some((rel) => rel.endsWith('/adapter.mjs') || rel === 'adapter.mjs')) {
    const ad = adapter ?? loadAdapter(join(korzen, 'docs/adapter-rdzenia.json'));
    const plikPromptu = String(wartosc(ad, 'plik_promptu_wykonawcy') ?? '');
    if (!plikPromptu || !existsSync(join(korzen, plikPromptu))) {
      dopiszBrak(braki, korzen, join(korzen, plikPromptu || 'plik_promptu_wykonawcy'));
    } else {
      const prompt = readFileSync(join(korzen, plikPromptu), 'utf8');
      for (const rel of odwolaniaPlikow(prompt)) {
        if (!existsSync(join(korzen, rel))) dopiszBrak(braki, korzen, join(korzen, rel));
      }
    }
  }
  return { kod: braki.length ? 1 : 0, braki };
}

export function sprawdz(korzen = ROOT) {
  const manifest = czytajManifest(korzen);
  const braki = [];
  const ostrzezenia = [];
  for (const wpis of manifest.pliki) {
    const rel = wpis.sciezka;
    if (!rel || !rel.startsWith('.github/workflows/')) continue;
    const abs = join(korzen, rel);
    if (!existsSync(abs)) {
      ostrzezenia.push(`pomijam ${rel} — pliku jeszcze nie ma (przed F2)`);
      continue;
    }
    const wynik = sprawdzTresc(readFileSync(abs, 'utf8'), korzen);
    for (const brak of wynik.braki) {
      if (!braki.includes(brak)) braki.push(brak);
    }
  }
  return { kod: braki.length ? 1 : 0, braki, ostrzezenia };
}

function main() {
  const wynik = sprawdz(ROOT);
  for (const ostrzezenie of wynik.ostrzezenia) process.stderr.write(`ostrzeżenie: ${ostrzezenie}\n`);
  if (wynik.kod !== 0) {
    process.stderr.write(wynik.braki.map((sciezka) => `brak pliku: ${sciezka}`).join('\n') + '\n');
    process.exit(wynik.kod);
  }
  process.stdout.write('odwołania zgodne\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
