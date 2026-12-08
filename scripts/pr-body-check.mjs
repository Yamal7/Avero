// Bramka opisu PR: kryteria odbioru i zakaz cichego auto-merge przy luce.
import { pathToFileURL } from 'node:url';

const FAIL_CELL = /\|\s*(❌|niespełnione|częściowo)\s*\|/i;

export function checkPrBody({ title = '', body = '', head = '', actor = '' } = {}) {
  if (head.startsWith('bot/') || head.startsWith('dependabot/') || actor === 'dependabot[bot]') return [];
  const text = body || '';
  const errors = [];
  const outside = /^## Poza zadaniem Linear\s*$/m.test(text);
  if (!outside && !/Closes KRA-\d+/.test(text)) {
    errors.push('Brak „Closes KRA-…”. Sekcja „## Poza zadaniem Linear” jest tylko dla zmian spoza produktu.');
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
