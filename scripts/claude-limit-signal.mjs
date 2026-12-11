#!/usr/bin/env node
// Po czerwonym przebiegu: komentarz i etykieta limit-claude, gdy wynik to limit subskrypcji.
// Innej porażki nie oznaczaj — zostaje czerwony przebieg, bez przekładania zadania.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { isSubscriptionLimit } from './claude-limit.mjs';

const COMMENT = [
  'Limit subskrypcji Claude. Przebieg Actions padł na limicie użycia.',
  'Zostawiam etykietę `limit-claude`.',
  'Stachu przełącza to zadanie na Cursor: zdejmuje `agent:claude`, zakłada `agent:cursor` i dopisuje powód.',
  'To jedyny wyjątek od zasady, że zadanie zostaje przy swoim agencie do końca.',
].join(' ');

function gh(args) {
  const child = spawnSync('gh', args, { encoding: 'utf8', env: process.env });
  if (child.status !== 0) throw new Error(child.stderr || child.stdout || 'gh');
}

function readMessages(file) {
  if (!file) return null;
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

function main() {
  const messages = readMessages(process.env.EXECUTION_FILE);
  if (!messages || !isSubscriptionLimit(messages)) {
    process.stdout.write('Porażka nie jest limitem subskrypcji. Etykiety limit-claude nie zakładam.\n');
    return;
  }
  const repo = process.env.REPO;
  const number = process.env.NUMBER;
  if (!process.env.GH_TOKEN || !repo || !number) {
    process.stderr.write('To limit subskrypcji, ale brak GH_TOKEN, REPO albo NUMBER — komentarza nie ma.\n');
    process.exit(1);
  }
  gh([
    'label', 'create', 'limit-claude',
    '--repo', repo,
    '--color', 'd93f0b',
    '--description', 'Etykieta pracy agentów Avero',
    '--force',
  ]);
  gh(['issue', 'comment', number, '--repo', repo, '--body', COMMENT]);
  gh(['issue', 'edit', number, '--repo', repo, '--add-label', 'limit-claude']);
  process.stdout.write(`Oznaczono #${number} etykietą limit-claude.\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
