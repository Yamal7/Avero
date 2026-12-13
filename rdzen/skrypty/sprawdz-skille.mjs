// Pole name w nagłówku SKILL.md ma być równe nazwie folderu (wymóg Cursora).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from './adapter.mjs';

const KATALOG = '.claude/skills';

export function nazwaZNaglowka(tresc) {
  const tekst = String(tresc);
  if (!tekst.startsWith('---\n')) return null;
  const koniec = tekst.indexOf('\n---\n', 3);
  if (koniec === -1) return null;
  const naglowek = tekst.slice(4, koniec);
  const trafienie = naglowek.match(/^name:\s*(?:"([^"]*)"|'([^']*)'|([^\s#]+))\s*(?:#.*)?$/m);
  if (!trafienie) return null;
  const nazwa = trafienie[1] ?? trafienie[2] ?? trafienie[3];
  return nazwa === undefined || nazwa.length === 0 ? null : nazwa;
}

export function sprawdzSkille(korzen = ROOT) {
  const katalog = join(korzen, KATALOG);
  if (!existsSync(katalog)) return { kod: 1, bledy: [`brak ${KATALOG}`] };
  const bledy = [];
  for (const wpis of readdirSync(katalog, { withFileTypes: true })) {
    if (!wpis.isDirectory()) continue;
    const rel = `${KATALOG}/${wpis.name}/SKILL.md`;
    const plik = join(korzen, rel);
    if (!existsSync(plik)) {
      bledy.push(`${rel}: brak pliku`);
      continue;
    }
    const nazwa = nazwaZNaglowka(readFileSync(plik, 'utf8'));
    if (nazwa !== wpis.name) bledy.push(`${rel}: name „${nazwa ?? ''}”`);
  }
  return { kod: bledy.length ? 1 : 0, bledy };
}

function main() {
  const wynik = sprawdzSkille(ROOT);
  if (wynik.kod !== 0) {
    process.stderr.write(wynik.bledy.join('\n') + '\n');
    process.exit(wynik.kod);
  }
  process.stdout.write('skille zgodne\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
