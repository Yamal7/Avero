import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { sprawdzTresc } from '../skrypty/sprawdz-odwolania.mjs';
import { sprawdzNeutralnosc } from '../skrypty/sprawdz-neutralnosc.mjs';
import { nazwaZNaglowka, sprawdzSkille } from '../skrypty/sprawdz-skille.mjs';
import {
  ACTIONLINT_SUMY,
  ACTIONLINT_WERSJA,
  pobierzActionlint,
  sprawdzWorkflowy,
  urlActionlint,
} from '../skrypty/sprawdz-workflowy.mjs';
import { polecenia, sprawdzWszystko } from '../skrypty/sprawdz.mjs';
import { porownaj, zapisz } from '../skrypty/rozloz.mjs';

const root = join(import.meta.dirname, '../..');

function slowoZListy() {
  const adapter = JSON.parse(readFileSync(join(root, 'docs/adapter-rdzenia.json'), 'utf8')) as {
    zakazane_w_rdzeniu: string[];
  };
  const slowo = adapter.zakazane_w_rdzeniu[0];
  if (!slowo) throw new Error('pusta lista');
  return slowo;
}

function miniNeutral(zapis: (dir: string, slowo: string) => void) {
  const slowo = slowoZListy();
  const dir = mkdtempSync(join(tmpdir(), 'sprawdz-neutral-'));
  mkdirSync(join(dir, 'docs'), { recursive: true });
  mkdirSync(join(dir, 'rdzen'), { recursive: true });
  writeFileSync(join(dir, 'docs/adapter-rdzenia.json'), JSON.stringify({ zakazane_w_rdzeniu: [slowo] }));
  zapis(dir, slowo);
  return dir;
}

describe('sprawdz-neutralnosc', () => {
  it('pada na słowie z listy w pliku rdzen/ i w pliku o trybie dosłowna, a kopię z podstawienia pomija', () => {
    const wRdzeniu = miniNeutral((dir, slowo) => {
      writeFileSync(join(dir, 'rdzen/manifest.json'), JSON.stringify({ pliki: [] }));
      writeFileSync(join(dir, 'rdzen/notatka.md'), `tekst ${slowo}\n`);
    });
    const doslowna = miniNeutral((dir, slowo) => {
      writeFileSync(
        join(dir, 'rdzen/manifest.json'),
        JSON.stringify({ pliki: [{ sciezka: '.github/workflows/przyklad.yml', tryb: 'dosłowna' }] }),
      );
      writeFileSync(join(dir, 'rdzen/notatka.md'), 'czysto\n');
      mkdirSync(join(dir, '.github/workflows'), { recursive: true });
      writeFileSync(join(dir, '.github/workflows/przyklad.yml'), `nazwa: ${slowo}\n`);
    });
    const podstawienie = miniNeutral((dir, slowo) => {
      writeFileSync(
        join(dir, 'rdzen/manifest.json'),
        JSON.stringify({ pliki: [{ zrodlo: 'rdzen/zrodlo.md', cel: 'kopia.md', tryb: 'podstawienie' }] }),
      );
      writeFileSync(join(dir, 'rdzen/zrodlo.md'), 'zrodlo bez slowa\n');
      writeFileSync(join(dir, 'kopia.md'), `kopia ${slowo}\n`);
    });
    expect(sprawdzNeutralnosc(wRdzeniu).kod).toBe(1);
    expect(sprawdzNeutralnosc(wRdzeniu).naruszenia.some((linia) => linia.startsWith('rdzen/notatka.md'))).toBe(true);
    expect(sprawdzNeutralnosc(doslowna).kod).toBe(1);
    expect(sprawdzNeutralnosc(doslowna).naruszenia.some((linia) => linia.startsWith('.github/workflows/przyklad.yml'))).toBe(
      true,
    );
    expect(sprawdzNeutralnosc(podstawienie).kod).toBe(0);
  });
});

describe('sprawdz-skille', () => {
  it('czyta name z nagłówka i wymaga zgodności z folderem', () => {
    expect(nazwaZNaglowka('---\nname: "alfa"\ndescription: "x"\n---\n\n# T\n')).toBe('alfa');
    expect(nazwaZNaglowka('---\nname: beta\n---\n\n')).toBe('beta');
    const dir = mkdtempSync(join(tmpdir(), 'sprawdz-skill-'));
    const skill = join(dir, '.claude/skills/alfa');
    mkdirSync(skill, { recursive: true });
    writeFileSync(join(skill, 'SKILL.md'), '---\nname: "inny"\n---\n\n# T\n');
    const porazka = sprawdzSkille(dir);
    expect(porazka.kod).toBe(1);
    expect(porazka.bledy[0]).toContain('alfa');
    writeFileSync(join(skill, 'SKILL.md'), '---\nname: "alfa"\n---\n\n# T\n');
    expect(sprawdzSkille(dir).kod).toBe(0);
    expect(sprawdzSkille(root).kod).toBe(0);
  });
});

describe('rozloz --check', () => {
  it('pada na rozjechanej kopii', () => {
    const dir = mkdtempSync(join(tmpdir(), 'sprawdz-kopia-'));
    const manifest = {
      podstawienia: { zespol_klucz: 'zespol_linear.klucz' },
      pliki: [{ zrodlo: 'rdzen/szablony/szablon.md', cel: 'kopia.md', tryb: 'podstawienie' as const }],
    };
    const adapter = { zespol_linear: { klucz: 'ABC' } };
    mkdirSync(join(dir, 'rdzen/szablony'), { recursive: true });
    writeFileSync(join(dir, 'rdzen/szablony/szablon.md'), 'Closes {{ zespol_klucz }}-\n');
    zapisz(dir, { adapter, manifest });
    expect(porownaj(dir, { adapter, manifest })).toEqual([]);
    writeFileSync(join(dir, 'kopia.md'), 'zmieniona kopia\n');
    expect(porownaj(dir, { adapter, manifest })).toEqual(['kopia.md']);
  });
});

describe('sprawdz-odwolania', () => {
  it('pada, gdy workflow wskazuje brakujący plik', () => {
    const wynik = sprawdzTresc('run: node rdzen/skrypty/brak.mjs\n', root);
    expect(wynik.kod).toBe(1);
    expect(wynik.braki).toContain('rdzen/skrypty/brak.mjs');
  });
});

describe('sprawdz.mjs', () => {
  it('zbiera sprawdz-*.mjs i na końcu rozloz.mjs --check', () => {
    const dir = mkdtempSync(join(tmpdir(), 'sprawdz-lista-'));
    const katalog = join(dir, 'rdzen/skrypty');
    mkdirSync(katalog, { recursive: true });
    writeFileSync(join(katalog, 'sprawdz-alfa.mjs'), '');
    writeFileSync(join(katalog, 'sprawdz-beta.mjs'), '');
    writeFileSync(join(katalog, 'sprawdz.mjs'), '');
    writeFileSync(join(katalog, 'inne.mjs'), '');
    writeFileSync(join(katalog, 'rozloz.mjs'), '');
    expect(polecenia(dir).map((polecenie) => polecenie.nazwa)).toEqual([
      'sprawdz-alfa.mjs',
      'sprawdz-beta.mjs',
      'rozloz.mjs --check',
    ]);
    const naRepo = polecenia(root).map((polecenie) => polecenie.nazwa);
    expect(naRepo).toContain('sprawdz-neutralnosc.mjs');
    expect(naRepo).toContain('sprawdz-skille.mjs');
    expect(naRepo).toContain('sprawdz-odwolania.mjs');
    expect(naRepo).toContain('sprawdz-workflowy.mjs');
    expect(naRepo.at(-1)).toBe('rozloz.mjs --check');
  });

  it('zwraca porażkę, gdy któraś kontrola kończy się kodem innym niż 0', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'sprawdz-wynik-'));
    const katalog = join(dir, 'rdzen/skrypty');
    mkdirSync(katalog, { recursive: true });
    writeFileSync(join(katalog, 'sprawdz-alfa.mjs'), '');
    writeFileSync(join(katalog, 'rozloz.mjs'), '');
    const porazka = await sprawdzWszystko(dir, {
      uruchom: async (args) => ({ kod: String(args[0]).endsWith('sprawdz-alfa.mjs') ? 1 : 0 }),
    });
    expect(porazka.kod).toBe(1);
    const zgodne = await sprawdzWszystko(dir, { uruchom: async () => ({ kod: 0 }) });
    expect(zgodne.kod).toBe(0);
    expect(zgodne.wyniki.map((wynik) => wynik.nazwa)).toEqual(['sprawdz-alfa.mjs', 'rozloz.mjs --check']);
  });
});

describe('sprawdz-workflowy', () => {
  it('ma przypiętą wersję i sumy SHA-256 archiwów', () => {
    expect(ACTIONLINT_WERSJA).toMatch(/^\d+\.\d+\.\d+$/);
    expect(Object.keys(ACTIONLINT_SUMY).sort()).toEqual(['darwin_amd64', 'darwin_arm64', 'linux_amd64', 'linux_arm64']);
    for (const suma of Object.values(ACTIONLINT_SUMY)) expect(suma).toMatch(/^[a-f0-9]{64}$/);
    expect(urlActionlint(ACTIONLINT_WERSJA, 'linux_amd64')).toBe(
      `https://github.com/rhysd/actionlint/releases/download/v${ACTIONLINT_WERSJA}/actionlint_${ACTIONLINT_WERSJA}_linux_amd64.tar.gz`,
    );
  });

  it('odrzuca archiwum o innej sumie i nie rozpakowuje go', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'sprawdz-suma-'));
    let rozpakowano = false;
    const bufor = Buffer.from('nie-to-archiwum');
    await expect(
      pobierzActionlint({
        katalog: dir,
        platforma: 'linux',
        architektura: 'x64',
        sumy: { linux_amd64: 'a'.repeat(64) },
        fetchImpl: async () => ({ ok: true, arrayBuffer: async () => Uint8Array.from(bufor).buffer }),
        wypakuj: async () => {
          rozpakowano = true;
          return join(dir, 'actionlint');
        },
      }),
    ).rejects.toThrow(/SHA-256/);
    expect(rozpakowano).toBe(false);
  });

  it('po zgodnej sumie rozpakowuje i przy drugim razie nie pobiera ponownie', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'sprawdz-pobranie-'));
    const bufor = Buffer.from('archiwum-testowe');
    const suma = createHash('sha256').update(bufor).digest('hex');
    let pobrania = 0;
    const opcje = {
      katalog: dir,
      platforma: 'linux' as const,
      architektura: 'x64' as const,
      sumy: { linux_amd64: suma },
      fetchImpl: async (url: string) => {
        pobrania += 1;
        expect(url).toContain(`actionlint_${ACTIONLINT_WERSJA}_linux_amd64.tar.gz`);
        const kopia = Uint8Array.from(bufor);
        return { ok: true, arrayBuffer: async () => kopia.buffer };
      },
      wypakuj: async (dane: Buffer) => {
        expect(suma).toBe(createHash('sha256').update(dane).digest('hex'));
        return join(dir, 'actionlint');
      },
    };
    await expect(pobierzActionlint(opcje)).resolves.toBe(join(dir, 'actionlint'));
    await expect(pobierzActionlint(opcje)).resolves.toBe(join(dir, 'actionlint'));
    expect(pobrania).toBe(1);
  });

  it('pomija workflow, którego jeszcze nie ma, i pada, gdy actionlint zgłasza błąd', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'sprawdz-wf-'));
    mkdirSync(join(dir, 'rdzen'), { recursive: true });
    mkdirSync(join(dir, '.github/workflows'), { recursive: true });
    writeFileSync(
      join(dir, 'rdzen/manifest.json'),
      JSON.stringify({
        pliki: [
          { sciezka: '.github/workflows/jest.yml', tryb: 'dosłowna' },
          { sciezka: '.github/workflows/brak.yml', tryb: 'dosłowna' },
        ],
      }),
    );
    writeFileSync(join(dir, '.github/workflows/jest.yml'), 'name: Jest\n');
    const brakManifestu = mkdtempSync(join(tmpdir(), 'sprawdz-man-'));
    mkdirSync(join(brakManifestu, 'rdzen'), { recursive: true });
    writeFileSync(
      join(brakManifestu, 'rdzen/manifest.json'),
      JSON.stringify({ pliki: [{ sciezka: '.github/workflows/brak.yml', tryb: 'dosłowna' }] }),
    );
    const tylkoBrak = await sprawdzWorkflowy(brakManifestu, {
      zapewnijActionlint: async () => {
        throw new Error('nie powinno pobrać');
      },
    });
    expect(tylkoBrak.kod).toBe(0);
    expect(tylkoBrak.ostrzezenia.join('\n')).toMatch(/brak\.yml/);

    const porazka = await sprawdzWorkflowy(dir, {
      zapewnijActionlint: async () => '/bin/true',
      uruchom: async () => ({ kod: 1, wyjscie: 'błąd składni' }),
    });
    expect(porazka.kod).toBe(1);
    expect(porazka.bledy.join('\n')).toContain('błąd składni');
    expect(porazka.ostrzezenia.join('\n')).toMatch(/brak\.yml/);
    const zgodne = await sprawdzWorkflowy(dir, {
      zapewnijActionlint: async () => '/bin/true',
      uruchom: async (_bin, pliki) => {
        expect(pliki.some((plik) => plik.endsWith('jest.yml'))).toBe(true);
        expect(pliki.some((plik) => plik.endsWith('brak.yml'))).toBe(false);
        return { kod: 0, wyjscie: '' };
      },
    });
    expect(zgodne.kod).toBe(0);
  });
});

describe('workflow rdzen.yml', () => {
  const tresc = readFileSync(join(root, '.github/workflows/rdzen.yml'), 'utf8');

  it('nie zawiera klucza paths ani paths-ignore', () => {
    expect(tresc.includes('paths')).toBe(false);
    expect(tresc.includes('paths-ignore')).toBe(false);
  });

  it('jest na pull_request do main, z typami domyślnymi, bez warunku na jobie', () => {
    expect(tresc).toMatch(/^ {2}pull_request:\s*$/m);
    expect(tresc).toMatch(/^ {2}workflow_dispatch:\s*$/m);
    expect(tresc).toMatch(/branches:\s*\[main/);
    expect(tresc).not.toMatch(/^\s*types\s*:/m);
    const jobs = tresc.split(/^jobs:\s*$/m)[1] ?? '';
    expect(jobs).toMatch(/^ {4}name:\s*Rdzeń\s*$/m);
    expect(jobs).not.toMatch(/^ {4}if\s*:/m);
    expect(tresc).toContain('node rdzen/skrypty/sprawdz.mjs');
  });
});
