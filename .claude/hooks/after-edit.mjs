#!/usr/bin/env node
// PostToolUse (Edit|Write|MultiEdit): ESLint --fix i surowe kolory.
// Logika jest w scripts/after-edit-check.mjs — ten sam moduł woła hook Cursora.
// Exit 2 = plik już zapisany, ale Claude dostaje listę problemów do poprawienia.
import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { checkEditedFile } from '../../scripts/after-edit-check.mjs';

function main() {
  const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
  const filePath = input?.tool_input?.file_path;
  if (!filePath) process.exit(0);

  const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const abs = resolve(root, filePath);
  const rel = relative(root, abs).split('\\').join('/');
  if (!existsSync(abs) || rel.startsWith('..')) process.exit(0);

  const problems = checkEditedFile({ root, rel, abs });
  if (problems.length) {
    process.stderr.write(`${problems.join('\n\n')}\n`);
    process.exit(2);
  }
  process.exit(0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
