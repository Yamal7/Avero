#!/usr/bin/env node
// PreToolUse (Edit|Write|MultiEdit): blokuje edycję plików, których Claude Code nie powinien zmieniać.
// Polityka: scripts/protect-policy.mjs. Exit 2 = edycja zablokowana, komunikat ze stderr trafia do Claude.
import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { migrationOnMain } from '../../scripts/protect-git.mjs';
import { protectDecision } from '../../scripts/protect-policy.mjs';

export function decidePath(root, filePath) {
  const rel = relative(root, resolve(root, filePath)).split('\\').join('/');
  const isMigration = rel.startsWith('supabase/migrations/') && rel.endsWith('.sql');
  const onMain = isMigration ? migrationOnMain(root, rel) : false;
  const decision = protectDecision({ rel, exists: existsSync(resolve(root, filePath)), onMain });
  return { rel, ...decision };
}

function main() {
  const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
  const filePath = input?.tool_input?.file_path;
  if (!filePath) process.exit(0);

  const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const { rel, block, why } = decidePath(root, filePath);
  if (block) {
    process.stderr.write(`Zablokowano edycję ${rel}: ${why}\n`);
    process.exit(2);
  }
  process.exit(0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
