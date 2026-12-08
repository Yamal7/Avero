#!/usr/bin/env node
// PreToolUse (Edit|Write|MultiEdit): blokuje edycję plików, których Claude Code nie powinien zmieniać.
// Exit 2 = edycja zablokowana, komunikat ze stderr trafia do Claude.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { shouldBlockMigration } from '../../scripts/migration-edit-policy.mjs';

const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
const filePath = input?.tool_input?.file_path;
if (!filePath) process.exit(0);

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const rel = relative(root, resolve(root, filePath)).split('\\').join('/');

const block = (why) => {
  process.stderr.write(`Zablokowano edycję ${rel}: ${why}\n`);
  process.exit(2);
};

function migrationOnMain(cwd, relPath) {
  try { execFileSync('git', ['rev-parse', '--verify', 'origin/main'], { cwd, stdio: 'ignore' }); }
  catch { return 'unknown'; }
  try { execFileSync('git', ['cat-file', '-e', `origin/main:${relPath}`], { cwd, stdio: 'ignore' }); return true; }
  catch { return false; }
}

const base = rel.split('/').pop();
if (base.startsWith('.env') && base !== '.env.example') block('pliki .env zawierają sekrety. Nowe zmienne dopisz do .env.example.');
if (/^deploy\/.*\.env$/.test(rel)) block('plik z sekretami wdrożenia.');
if (rel.startsWith('docs/design/') || rel.startsWith('design/')) {
  block('to obszar czatu projektowego. Uwagi zapisz w docs/status/KRA-….md.');
}
if (rel === 'pnpm-lock.yaml') block('lockfile zmienia tylko pnpm (pnpm add / pnpm install), po zgodzie właściciela na nową zależność.');
if (rel.startsWith('supabase/migrations/') && rel.endsWith('.sql')) {
  const onMain = migrationOnMain(root, rel);
  if (shouldBlockMigration({ exists: existsSync(resolve(root, rel)), onMain })) {
    block(onMain === 'unknown'
      ? 'nie widać origin/main. Zrób git fetch. Istniejącej migracji nie edytuj, dopóki nie da się sprawdzić, czy jest na main.'
      : 'migracja jest już na main — utwórz nowy plik RRRRMMDDNNNN_opis.sql. Migrację z własnej niescalonej gałęzi wolno poprawić w miejscu.');
  }
}
process.exit(0);
