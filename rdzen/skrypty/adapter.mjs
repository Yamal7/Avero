// Odczyt adaptera projektu i wypisanie parametrów workflowu do GITHUB_OUTPUT.
import { appendFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const ADAPTER_REL = 'docs/adapter-rdzenia.json';
export const PLACEHOLDER_MODELU = '{{ wykonawca_model }}';
const SEPARATOR = 'RDZEN_OUTPUT_EOF';

export function loadAdapter(sciezka = join(ROOT, ADAPTER_REL)) {
  return JSON.parse(readFileSync(sciezka, 'utf8'));
}

export function wartosc(adapter, klucz) {
  let aktualna = adapter;
  for (const czesc of String(klucz).split('.')) {
    if (aktualna == null || typeof aktualna !== 'object') return undefined;
    aktualna = aktualna[czesc];
  }
  return aktualna;
}

function bezpiecznyModel(model) {
  if (!model || !/^[A-Za-z0-9._-]+$/.test(model)) return '';
  return model;
}

export function wyjsciaAdaptera(adapter, { korzen = ROOT, model = '' } = {}) {
  const prefix = String(wartosc(adapter, 'galaz_zadania_prefiks') ?? '');
  const plikPromptu = String(wartosc(adapter, 'plik_promptu_wykonawcy') ?? '');
  const sciezkaPromptu = plikPromptu ? join(korzen, plikPromptu) : '';
  let prompt = sciezkaPromptu ? readFileSync(sciezkaPromptu, 'utf8') : '';
  const modelBezpieczny = bezpiecznyModel(model);
  if (modelBezpieczny) prompt = prompt.replaceAll(PLACEHOLDER_MODELU, modelBezpieczny);
  return {
    branch_prefix: prefix,
    branch_name_template: `${prefix}{{description}}`,
    menedzer_pakietow: String(wartosc(adapter, 'menedzer_pakietow') ?? ''),
    instalacja: String(wartosc(adapter, 'polecenia_weryfikacji.instalacja') ?? ''),
    plik_promptu: plikPromptu,
    prompt,
  };
}

export function formatGithubOutput(wyjscia) {
  const kawalki = [];
  for (const [klucz, wart] of Object.entries(wyjscia)) {
    const tekst = String(wart ?? '');
    if (!tekst.includes('\n') && !tekst.includes('\r')) {
      kawalki.push(`${klucz}=${tekst}\n`);
      continue;
    }
    if (tekst.includes(SEPARATOR)) throw new Error(`Wartość ${klucz} zawiera separator wyjścia.`);
    const tresc = tekst.endsWith('\n') ? tekst : `${tekst}\n`;
    kawalki.push(`${klucz}<<${SEPARATOR}\n${tresc}${SEPARATOR}\n`);
  }
  return kawalki.join('');
}

function main() {
  const adapter = loadAdapter();
  const tylkoPrompt = process.argv.includes('--prompt');
  const model = tylkoPrompt ? bezpiecznyModel(process.env.WYKONAWCA_MODEL || '') : '';
  const wyjscia = wyjsciaAdaptera(adapter, { model });
  const wybrane = tylkoPrompt ? { prompt: wyjscia.prompt } : wyjscia;
  const tekst = formatGithubOutput(wybrane);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, tekst);
  if (tylkoPrompt) {
    process.stdout.write(`prompt_model=${model || 'brak'}\n`);
    return;
  }
  for (const klucz of ['branch_prefix', 'branch_name_template', 'menedzer_pakietow', 'instalacja', 'plik_promptu']) {
    process.stdout.write(`${klucz}=${wyjscia[klucz]}\n`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
