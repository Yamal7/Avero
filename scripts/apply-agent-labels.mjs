#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { labelsFor } from './agent-labels.mjs';

const COLORS = {
  'agent:cursor': '5319e7',
  'agent:claude': 'c47b2b',
  'agent:codex': '0e8a16',
  'model:opus': '1d76db',
  'model:sonnet': '1d76db',
  'model:haiku': '1d76db',
  'model:grok': '1d76db',
  'model:composer': '1d76db',
  'model:gpt': '1d76db',
};

function gh(args) {
  const child = spawnSync('gh', args, { encoding: 'utf8', env: process.env });
  if (child.status !== 0) throw new Error(child.stderr || child.stdout || 'gh');
}

function main() {
  const labels = labelsFor({ head: process.env.PR_HEAD || '', body: process.env.PR_BODY || '' });
  process.stdout.write(labels.join('\n') + (labels.length ? '\n' : ''));
  if (!process.env.GH_TOKEN || !process.env.PR_NUMBER || !process.env.REPO) return;
  for (const label of labels) {
    gh(['label', 'create', label, '--repo', process.env.REPO, '--color', COLORS[label] || 'ededed', '--description', 'Etykieta pracy agentów Avero', '--force']);
    gh(['pr', 'edit', process.env.PR_NUMBER, '--repo', process.env.REPO, '--add-label', label]);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
