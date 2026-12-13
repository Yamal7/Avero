// Uruchamia wszystkie rdzen/skrypty/sprawdz-*.mjs, potem rozloz.mjs --check.
// Kolejna kontrola to nowy plik sprawdz-*.mjs — ten plik i workflow się nie zmieniają.
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from './adapter.mjs';

export function uruchomNode(args, { cwd } = {}) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, args, { cwd, stdio: 'inherit' });
    child.on('error', () => resolve({ kod: 1 }));
    child.on('close', (kod) => resolve({ kod: kod ?? 1 }));
  });
}

export function polecenia(korzen = ROOT) {
  const katalog = join(korzen, 'rdzen/skrypty');
  const skrypty = readdirSync(katalog)
    .filter((nazwa) => nazwa.startsWith('sprawdz-') && nazwa.endsWith('.mjs'))
    .sort()
    .map((nazwa) => ({ nazwa, args: [join(katalog, nazwa)] }));
  skrypty.push({ nazwa: 'rozloz.mjs --check', args: [join(katalog, 'rozloz.mjs'), '--check'] });
  return skrypty;
}

export async function sprawdzWszystko(korzen = ROOT, { uruchom = uruchomNode, wypisz = () => {} } = {}) {
  const wyniki = [];
  for (const polecenie of polecenia(korzen)) {
    wypisz(`\n== ${polecenie.nazwa} ==\n`);
    const wynik = await uruchom(polecenie.args, { cwd: korzen });
    wyniki.push({ nazwa: polecenie.nazwa, kod: wynik.kod });
  }
  return { kod: wyniki.some((wynik) => wynik.kod !== 0) ? 1 : 0, wyniki };
}

function main() {
  sprawdzWszystko(ROOT, { wypisz: (tekst) => process.stdout.write(tekst) })
    .then((wynik) => {
      if (wynik.kod !== 0) {
        process.stderr.write('\nkontrole rdzenia: porażka\n');
        process.exit(wynik.kod);
      }
      process.stdout.write('\nkontrole rdzenia: zgodne\n');
    })
    .catch((blad) => {
      process.stderr.write(`${blad?.stack || blad}\n`);
      process.exit(1);
    });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
