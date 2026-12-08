#!/usr/bin/env node
// afterFileEdit: ESLint i tokeny ze scripts/after-edit-check.mjs (wspólne z .claude/hooks/after-edit.mjs).
// Notatka o migracji z main pochodzi z scripts/protect-policy.mjs. Ten plik nie uruchamia skryptu z .claude/hooks/.
import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { checkEditedFile } from '../../scripts/after-edit-check.mjs';
import { migrationOnMain } from '../../scripts/protect-git.mjs';
import { protectDecision } from '../../scripts/protect-policy.mjs';

export function migrationNote(root, filePath) {
  const abs = resolve(root, filePath);
  const rel = relative(root, abs).split('\\').join('/');
  if (!rel.startsWith('supabase/migrations/') || !rel.endsWith('.sql')) return '';
  const decision = protectDecision({
    rel,
    exists: existsSync(abs),
    onMain: migrationOnMain(root, rel),
  });
  if (!decision.block) return '';
  return `${rel}: ${decision.why} Cofnij edycję, jeśli plik już się zapisał.`;
}

function main() {
  let input = {};
  try { input = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { input = {}; }
  const filePath = input.file_path || input.filePath || input?.tool_input?.file_path;
  if (!filePath) { process.stdout.write('{}'); return; }

  const root = process.env.CURSOR_PROJECT_DIR || process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const notes = [];
  const migration = migrationNote(root, filePath);
  if (migration) notes.push(migration);

  const abs = resolve(root, filePath);
  const rel = relative(root, abs).split('\\').join('/');
  if (existsSync(abs) && !rel.startsWith('..')) {
    for (const problem of checkEditedFile({ root, rel, abs })) notes.push(problem);
  }

  process.stdout.write(notes.length ? JSON.stringify({ additional_context: notes.join('\n\n') }) : '{}');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
