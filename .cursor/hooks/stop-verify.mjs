#!/usr/bin/env node
// stop: zanim agent skończy — typy, testy i (przy SQL) pełna baza. Wynik jako followup_message.
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { parseStatusPaths, plan } from './stop-plan.mjs';

const sh = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8', stdio: 'pipe', timeout: 540000 });

export function collectFiles() {
  let names = '';
  try { names += sh('git', ['diff', '--name-only', 'origin/main...HEAD']); } catch { /* brak origin/main */ }
  try { names += '\n' + sh('git', ['status', '--porcelain', '--untracked-files=all']); } catch { /* pusty */ }
  return parseStatusPaths(names);
}

function tail(err) {
  return String(err.stdout || err.stderr || err.message || '').split('\n').slice(-30).join('\n');
}

function main() {
  const files = collectFiles();
  const decision = plan(files);
  const fails = [];
  for (const step of decision.steps) {
    const [cmd, ...args] = step.split(' ');
    try { sh(cmd, args); } catch (err) { fails.push(`${step}:\n${tail(err)}`); }
  }
  if (decision.needsStatus) fails.push('Brak wpisu docs/status/KRA-….md (albo docs/STATUS.md).');
  const payload = fails.length
    ? { followup_message: 'Weryfikacja nie przeszła — popraw przed push i PR:\n\n' + fails.join('\n\n') }
    : {};
  process.stdout.write(JSON.stringify(payload));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
