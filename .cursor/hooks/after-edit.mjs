#!/usr/bin/env node
// afterFileEdit: ESLint ze skryptu Claude oraz informacja, gdy edytowano migrację już obecną na main.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { shouldBlockMigration } from '../../scripts/migration-edit-policy.mjs';

function probeMain(rel) {
  try {
    execFileSync('git', ['rev-parse', '--verify', 'origin/main'], { stdio: 'ignore' });
  } catch {
    return 'unknown';
  }
  try {
    execFileSync('git', ['cat-file', '-e', `origin/main:${rel}`], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

function migrationNote(filePath) {
  const rel = String(filePath).replace(/\\/g, '/');
  const at = rel.indexOf('supabase/migrations/');
  if (at < 0 || !rel.endsWith('.sql')) return '';
  const short = rel.slice(at);
  const onMain = probeMain(short);
  if (!shouldBlockMigration({ exists: existsSync(short) || existsSync(filePath), onMain })) return '';
  if (onMain === 'unknown') return `Nie edytuj ${short}, dopóki git fetch nie pokaże origin/main.`;
  return `Migracja ${short} jest już na main. Cofnij edycję i dodaj nowy plik RRRRMMDDNNNN_opis.sql.`;
}

function main() {
  let input = {};
  try { input = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { input = {}; }
  const filePath = input.file_path || input.filePath || input?.tool_input?.file_path;
  if (!filePath) { process.stdout.write('{}'); return; }
  const notes = [];
  const migration = migrationNote(filePath);
  if (migration) notes.push(migration);
  const child = spawnSync('node', ['.claude/hooks/after-edit.mjs'], {
    input: JSON.stringify({ tool_input: { file_path: filePath } }),
    encoding: 'utf8',
  });
  if (child.stderr && child.stderr.trim()) notes.push(child.stderr.trim());
  process.stdout.write(notes.length ? JSON.stringify({ additional_context: notes.join('\n\n') }) : '{}');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
