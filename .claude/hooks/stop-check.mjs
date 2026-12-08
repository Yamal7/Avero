#!/usr/bin/env node
// Stop: zanim Claude zakończy turę ze zmianami w kodzie — typy, testy powiązane, przy SQL także baza,
// oraz docs/status/KRA-<nr>.md.
// Exit 2 = Claude nie kończy, tylko poprawia to, co zgłoszono.
// Druga próba (stop_hook_active) przy czerwonym wyniku dopisuje „Weryfikacja nie przeszła” i puszcza stop.
// Kolejny exit 2 przy stop_hook_active zapętliłby hooka, więc go nie ma.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { hasFailureRecord, nextStatusText, statusTarget, stopAction } from '../../scripts/stop-failure.mjs';

const runAt = (root, cmd, args, timeout = 240_000) =>
  execFileSync(cmd, args, { cwd: root, stdio: 'pipe', timeout, encoding: 'utf8', shell: process.platform === 'win32' });

function changedFiles(root) {
  try {
    return runAt(root, 'git', ['status', '--porcelain', '--untracked-files=all'])
      .split('\n').filter(Boolean).map((line) => line.slice(3).trim().replace(/^.* -> /, ''));
  } catch {
    return null;
  }
}

function branchName(root) {
  try { return runAt(root, 'git', ['rev-parse', '--abbrev-ref', 'HEAD'], 10_000).trim(); }
  catch { return ''; }
}

function collectProblems(root, changed) {
  const code = changed.filter((f) => /^(src|packages|tests|supabase)\//.test(f));
  if (!code.length) return [];

  const problems = [];
  const tail = (e) => `${e.stdout ?? ''}${e.stderr ?? ''}`.trim().split('\n').slice(-40).join('\n');
  const ts = code.filter((f) => /\.(ts|tsx)$/.test(f));
  if (ts.length) {
    try { runAt(root, 'pnpm', ['-s', 'typecheck']); }
    catch (e) { problems.push(`pnpm typecheck nie przechodzi:\n${tail(e)}`); }
    try { runAt(root, 'pnpm', ['exec', 'vitest', 'related', '--run', '--passWithNoTests', ...ts]); }
    catch (e) { problems.push(`Testy powiązane ze zmianą nie przechodzą:\n${tail(e)}`); }
  }

  const statusOk = changed.some((f) => /^docs\/status\/KRA-\d+\.md$/.test(f));
  if (code.some((f) => /^(src|supabase\/migrations)\//.test(f)) && !statusOk) {
    problems.push('Zmieniono kod, ale nie zaktualizowano docs/status/KRA-….md (co zrobiono, odstępstwa od makiety, pytania do projektu).');
  }
  if (code.some((f) => f.startsWith('supabase/'))) {
    for (const args of [['db:reset'], ['db:lint'], ['db:test']]) {
      try { runAt(root, 'pnpm', args); }
      catch (e) { problems.push(`pnpm ${args[0]} nie przechodzi:\n${tail(e)}`); }
    }
  }
  return problems;
}

function recordFailure(root, changed, problems) {
  const rel = statusTarget({ branch: branchName(root), changed });
  const abs = resolve(root, rel);
  const prev = existsSync(abs) ? readFileSync(abs, 'utf8') : '';
  if (hasFailureRecord(prev)) return rel;
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, nextStatusText(prev, rel, problems));
  return rel;
}

function main() {
  const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
  const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const changed = changedFiles(root);
  if (!changed) process.exit(0);

  const problems = collectProblems(root, changed);
  const action = stopAction({ stopHookActive: Boolean(input.stop_hook_active), problems });
  if (action === 'allow') process.exit(0);
  if (action === 'block') {
    process.stderr.write(`${problems.join('\n\n')}\n`);
    process.exit(2);
  }

  let rel = 'docs/status/KRA-….md';
  try { rel = recordFailure(root, changed, problems); }
  catch (e) {
    process.stderr.write(`Nie udało się zapisać porażki w docs/status (${e.message}). Stop i tak przechodzi, żeby hook się nie zapętlił.\n\n${problems.join('\n\n')}\n`);
    process.exit(0);
  }
  process.stderr.write(`Weryfikacja nie przeszła. Zapisano to w ${rel} i puszczam stop, żeby hook się nie zapętlił.\n\n${problems.join('\n\n')}\n`);
  process.exit(0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
