// actionlint w przypiętej wersji, pobierany z wydania i sprawdzany sumą SHA-256.
// shellcheck i pyflakes są wyłączone: kontrola ma zależeć tylko od tej binarki i Node.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { arch, platform, tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from './adapter.mjs';
import { czytajManifest } from './rozloz.mjs';

export const ACTIONLINT_WERSJA = '1.7.12';

export const ACTIONLINT_SUMY = {
  linux_amd64: '8aca8db96f1b94770f1b0d72b6dddcb1ebb8123cb3712530b08cc387b349a3d8',
  linux_arm64: '325e971b6ba9bfa504672e29be93c24981eeb1c07576d730e9f7c8805afff0c6',
  darwin_amd64: '5b44c3bc2255115c9b69e30efc0fecdf498fdb63c5d58e17084fd5f16324c644',
  darwin_arm64: 'aba9ced2dee8d27fecca3dc7feb1a7f9a52caefa1eb46f3271ea66b6e0e6953f',
};

export function trojkaPlatformy(platforma = platform(), architektura = arch()) {
  const sys = { linux: 'linux', darwin: 'darwin' }[platforma];
  const cpu = { x64: 'amd64', arm64: 'arm64' }[architektura];
  if (!sys || !cpu) throw new Error(`Nieobsługiwana platforma actionlint: ${platforma} ${architektura}`);
  return `${sys}_${cpu}`;
}

export function sumaSha256(bufor) {
  return createHash('sha256').update(bufor).digest('hex');
}

function nazwaArchiwum(wersja, trojka) {
  return `actionlint_${wersja}_${trojka}.tar.gz`;
}

export function urlActionlint(wersja, trojka) {
  return `https://github.com/rhysd/actionlint/releases/download/v${wersja}/${nazwaArchiwum(wersja, trojka)}`;
}

function wypakujTar(bufor, katalog) {
  mkdirSync(katalog, { recursive: true });
  const roboczy = join(katalog, '.tar');
  mkdirSync(roboczy, { recursive: true });
  const archiwum = join(roboczy, 'actionlint.tar.gz');
  writeFileSync(archiwum, bufor);
  const wynik = spawn('tar', ['-xzf', archiwum, '-C', katalog, 'actionlint'], { stdio: ['ignore', 'pipe', 'pipe'] });
  return new Promise((resolve, reject) => {
    let blad = '';
    let skonczone = false;
    wynik.stderr.on('data', (dane) => {
      blad += dane;
    });
    wynik.on('error', (error) => {
      if (skonczone) return;
      skonczone = true;
      reject(error);
    });
    wynik.on('close', (kod) => {
      if (skonczone) return;
      skonczone = true;
      rmSync(roboczy, { recursive: true, force: true });
      if (kod !== 0) {
        reject(new Error(blad || 'tar nie rozpakował actionlint'));
        return;
      }
      const bin = join(katalog, 'actionlint');
      chmodSync(bin, 0o755);
      resolve(bin);
    });
  });
}

async function pobierzBufor(fetchImpl, url) {
  const odpowiedz = await fetchImpl(url, { headers: { 'user-agent': 'rdzen-sprawdz-workflowy' } });
  if (!odpowiedz.ok) throw new Error(`Pobranie actionlint nie powiodło się (${odpowiedz.status}).`);
  return Buffer.from(await odpowiedz.arrayBuffer());
}

export async function pobierzActionlint({
  wersja = ACTIONLINT_WERSJA,
  sumy = ACTIONLINT_SUMY,
  platforma = platform(),
  architektura = arch(),
  katalog = join(tmpdir(), 'rdzen-actionlint'),
  fetchImpl = globalThis.fetch,
  wypakuj = wypakujTar,
} = {}) {
  const trojka = trojkaPlatformy(platforma, architektura);
  const suma = sumy[trojka];
  if (!suma) throw new Error(`Brak sumy SHA-256 dla ${trojka}.`);
  const katalogWersji = join(katalog, wersja);
  const archiwum = join(katalogWersji, nazwaArchiwum(wersja, trojka));
  const katalogBin = join(katalogWersji, trojka);
  mkdirSync(katalogWersji, { recursive: true });
  let bufor = null;
  if (existsSync(archiwum)) {
    const zapisany = readFileSync(archiwum);
    if (sumaSha256(zapisany) === suma) bufor = zapisany;
  }
  if (!bufor) {
    bufor = await pobierzBufor(fetchImpl, urlActionlint(wersja, trojka));
    if (sumaSha256(bufor) !== suma) throw new Error(`Suma SHA-256 nie zgadza się z przypiętą (${trojka}).`);
    writeFileSync(archiwum, bufor);
  }
  return wypakuj(bufor, katalogBin);
}

export function workflowyManifestu(korzen = ROOT) {
  const istniejace = [];
  const ostrzezenia = [];
  for (const wpis of czytajManifest(korzen).pliki) {
    const rel = wpis.sciezka;
    if (!rel || !rel.startsWith('.github/workflows/') || !rel.endsWith('.yml')) continue;
    if (!existsSync(join(korzen, rel))) {
      ostrzezenia.push(`pomijam ${rel} — pliku jeszcze nie ma (przed F2)`);
      continue;
    }
    istniejace.push(rel);
  }
  return { istniejace, ostrzezenia };
}

function uruchomActionlint(bin, pliki) {
  return new Promise((resolve) => {
    const child = spawn(bin, ['-no-color', '-shellcheck=', '-pyflakes=', ...pliki], {
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let wyjscie = '';
    child.stdout.on('data', (dane) => {
      wyjscie += dane;
    });
    child.stderr.on('data', (dane) => {
      wyjscie += dane;
    });
    child.on('error', (blad) => resolve({ kod: 1, wyjscie: String(blad) }));
    child.on('close', (kod) => resolve({ kod: kod ?? 1, wyjscie }));
  });
}

export async function sprawdzWorkflowy(korzen = ROOT, { zapewnijActionlint = pobierzActionlint, uruchom = uruchomActionlint } = {}) {
  const { istniejace, ostrzezenia } = workflowyManifestu(korzen);
  if (!istniejace.length) return { kod: 0, ostrzezenia, bledy: [] };
  let bin;
  try {
    bin = await zapewnijActionlint();
  } catch (blad) {
    return { kod: 1, ostrzezenia, bledy: [String(blad?.message || blad)] };
  }
  const wynik = await uruchom(bin, istniejace.map((rel) => join(korzen, rel)));
  const bledy = wynik.kod === 0 ? [] : [wynik.wyjscie || `actionlint zakończył się kodem ${wynik.kod}`];
  return { kod: wynik.kod === 0 ? 0 : 1, ostrzezenia, bledy };
}

function main() {
  sprawdzWorkflowy(ROOT)
    .then((wynik) => {
      for (const ostrzezenie of wynik.ostrzezenia) process.stderr.write(`ostrzeżenie: ${ostrzezenie}\n`);
      if (wynik.kod !== 0) {
        process.stderr.write(wynik.bledy.join('\n') + '\n');
        process.exit(wynik.kod);
      }
      process.stdout.write('workflowy zgodne\n');
    })
    .catch((blad) => {
      process.stderr.write(`${blad?.stack || blad}\n`);
      process.exit(1);
    });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
