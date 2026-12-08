#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { summarize } from './agent-metrics.mjs';

const file = process.argv[2];
if (!file) {
  process.stderr.write('Użycie: node scripts/print-agent-metrics.mjs prs.json\n');
  process.exit(1);
}
process.stdout.write(summarize(JSON.parse(readFileSync(file, 'utf8')), { now: new Date() }) + '\n');
