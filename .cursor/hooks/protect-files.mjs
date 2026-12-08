#!/usr/bin/env node
// preToolUse, matcher Write: blokuje edycję tych samych plików co .claude/hooks/protect-files.mjs.
// Cursor nie ma zdarzenia beforeFileEdit (docs: cursor.com/docs/hooks, 2026-12-08).
// preToolUse z matcherem Write jest zdarzeniem, które potrafi odmówić zapisu.
// Polityka: scripts/protect-policy.mjs.
import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { migrationOnMain } from '../../scripts/protect-git.mjs';
import { protectDecision } from '../../scripts/protect-policy.mjs';

export function filePathFromInput(input) {
  let toolInput = input?.tool_input ?? input?.toolInput ?? {};
  if (typeof toolInput === 'string') {
    try { toolInput = JSON.parse(toolInput); } catch { toolInput = {}; }
  }
  const raw = toolInput.path
    || toolInput.file_path
    || toolInput.filePath
    || toolInput.target_file
    || input?.file_path
    || '';
  return typeof raw === 'string' ? raw : '';
}

export function permissionFor(rel, decision) {
  if (!decision.block) return { permission: 'allow' };
  const msg = `Zablokowano edycję ${rel}: ${decision.why}`;
  return { permission: 'deny', user_message: msg, agent_message: msg };
}

export function permissionForMissingPath() {
  const msg = 'Zablokowano edycję: preToolUse (Write) nie dostał ścieżki pliku.';
  return { permission: 'deny', user_message: msg, agent_message: msg };
}

function decide(root, filePath) {
  const rel = relative(root, resolve(root, filePath)).split('\\').join('/');
  const isMigration = rel.startsWith('supabase/migrations/') && rel.endsWith('.sql');
  const onMain = isMigration ? migrationOnMain(root, rel) : false;
  const decision = protectDecision({ rel, exists: existsSync(resolve(root, filePath)), onMain });
  return permissionFor(rel, decision);
}

function main() {
  let input = {};
  try { input = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { input = {}; }
  const filePath = filePathFromInput(input);
  if (!filePath) {
    process.stdout.write(JSON.stringify(permissionForMissingPath()));
    return;
  }
  const root = process.env.CURSOR_PROJECT_DIR || process.env.CLAUDE_PROJECT_DIR || process.cwd();
  process.stdout.write(JSON.stringify(decide(root, filePath)));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
