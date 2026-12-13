// Bramka opisu PR: kryteria odbioru i zakaz cichego auto-merge przy luce.
import { pathToFileURL } from 'node:url';
import { loadAdapter } from './adapter.mjs';

const FAIL_CELL = /\|\s*(❌|niespełnione|częściowo)\s*\|/i;
const ETAP2 = /^## Etap 2 \(D13\)\s*$/m;

function escapeRe(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function checkPrBody({ title = '', body = '', head = '', actor = '', teamKey } = {}) {
  if (head.startsWith('bot/') || head.startsWith('dependabot/') || actor === 'dependabot[bot]') return [];
  const key = teamKey ?? loadAdapter().zespol_linear.klucz;
  const closesRe = new RegExp(`Closes ${escapeRe(key)}-\\d+`);
  const partOfRe = new RegExp(`Part of ${escapeRe(key)}-\\d+`);
  const text = body || '';
  const errors = [];
  const outside = /^## Poza zadaniem Linear\s*$/m.test(text);
  const closes = closesRe.test(text);
  const partOf = partOfRe.test(text);
  const etap2 = ETAP2.test(text);
  // „Part of” nie zamyka zadania i jest przyjęte tylko przy dwuetapowym kryterium D13.
  if (!outside && partOf && !closes && !etap2) {
    errors.push(`„Part of ${key}-…” jest przyjęte tylko razem z sekcją „## Etap 2 (D13)”. Bez tej sekcji użyj „Closes ${key}-…”.`);
  } else if (!outside && !closes && !(partOf && etap2)) {
    errors.push(`Brak „Closes ${key}-…”. Sekcja „## Poza zadaniem Linear” jest tylko dla zmian spoza produktu.`);
  }
  if (!/^## Kryteria odbioru/m.test(text)) errors.push('Brak sekcji „## Kryteria odbioru”.');
  if (!/^Zatwierdził\s*:/m.test(text)) {
    errors.push('Brak pola „Zatwierdził:”. Wpisz osobę albo zostaw „…” do czasu ludzkiej zgody.');
  }
  if (FAIL_CELL.test(text) && !String(title).startsWith('[do akceptacji]')) {
    errors.push('Niespełnione kryterium albo częściowy odbiór → tytuł „[do akceptacji]” i bez auto-merge.');
  }
  return errors;
}

function main() {
  const errors = checkPrBody({
    title: process.env.PR_TITLE,
    body: process.env.PR_BODY,
    head: process.env.PR_HEAD,
    actor: process.env.PR_ACTOR,
  });
  if (!errors.length) return;
  process.stderr.write(errors.join('\n') + '\n');
  process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
