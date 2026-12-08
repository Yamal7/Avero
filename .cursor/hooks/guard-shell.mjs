#!/usr/bin/env node
// beforeShellExecution: te same zakazy co deny w .claude/settings.json.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function decide(command) {
  const c = String(command ?? '');
  const deny = (why) => ({ permission: 'deny', user_message: why, agent_message: why });
  if (!c.trim()) return { permission: 'allow' };
  if (/\bgit\s+push\b/.test(c) && /(^|\s)(--force|-f)(\s|$)/.test(c)) {
    return deny('Zakaz force-push. Zwykły push na gałąź zadania.');
  }
  if (/\bgit\s+push\b/.test(c) && (/\bHEAD:main\b/.test(c) || /\borigin\s+main(\s|$)/.test(c) || /\bmain:main\b/.test(c))) {
    return deny('Nie pushuj na main. Scalenie tylko przez PR przy zielonym CI.');
  }
  if (/\bsupabase\s+db\s+push\b/.test(c) || /\bsupabase\s+db\s+reset\s+--linked\b/.test(c)) {
    return deny('Nie wgrywaj migracji na zdalny projekt. Lokalnie: pnpm db:reset. Produkcję i staging wgrywa właściciel.');
  }
  if (/\brm\s+-rf\b/.test(c)) return deny('Zakaz rm -rf.');
  if (/\bgh\s+pr\s+merge\b/.test(c) && /--admin\b/.test(c)) return deny('Zakaz gh pr merge --admin.');
  if (/(^|[\s;&|])(cat|less|more|head|tail|bat|source)\s+[^\n]*\.env(?!\.example)\b/.test(c)) {
    return deny('Nie czytaj plików .env. Wzór zmiennych jest w .env.example.');
  }
  return { permission: 'allow' };
}

function main() {
  let input = {};
  try { input = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { input = {}; }
  const command = input.command ?? input.tool_input?.command ?? '';
  process.stdout.write(JSON.stringify(decide(command)));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
