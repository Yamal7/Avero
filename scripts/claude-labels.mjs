#!/usr/bin/env node
// Zakłada etykiety dyspozycji, jeśli ich nie ma. Nie ma katalogu etykiet w repo.
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const DISPATCH_LABELS = [
  ['agent:claude', 'c47b2b'],
  ['agent:cursor', '5319e7'],
  ['trudność:wysoka', 'b60205'],
  ['limit-claude', 'd93f0b'],
];

function gh(args) {
  const child = spawnSync('gh', args, { encoding: 'utf8', env: process.env });
  if (child.status !== 0) throw new Error(child.stderr || child.stdout || 'gh');
}

function main() {
  const repo = process.env.REPO;
  if (!process.env.GH_TOKEN || !repo) {
    process.stdout.write(DISPATCH_LABELS.map(([name]) => name).join('\n') + '\n');
    return;
  }
  for (const [name, color] of DISPATCH_LABELS) {
    gh([
      'label', 'create', name,
      '--repo', repo,
      '--color', color,
      '--description', 'Etykieta pracy agentów Avero',
      '--force',
    ]);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
