#!/usr/bin/env node
// Druga połowa `pnpm verify`: lokalny Supabase i testy SQL. Pierwsza połowa to verify:fast.
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const SUPABASE_START = ['exec', 'supabase', 'start', '-x', 'studio,imgproxy,logflare,vector,edge-runtime,supavisor'];

export async function retryUntilZero(attempt, { times = 3, wait = async () => {} } = {}) {
  let code = 1;
  for (let i = 1; i <= times; i += 1) {
    code = await attempt(i);
    if (code === 0) return 0;
    if (i < times) await wait(i);
  }
  return code ?? 1;
}

function run(cmd, args) {
  const child = spawnSync(cmd, args, { stdio: 'inherit' });
  return child.status ?? 1;
}

async function main() {
  if (run('bash', ['.cursor/ensure-docker.sh']) !== 0) process.exit(1);
  const started = await retryUntilZero(async () => {
    const code = run('pnpm', SUPABASE_START);
    if (code === 0) return 0;
    run('pnpm', ['exec', 'supabase', 'stop', '--no-backup']);
    return code;
  }, { wait: () => new Promise((resolve) => setTimeout(resolve, 15_000)) });
  if (started !== 0) process.exit(started);
  for (const script of ['db:reset', 'db:lint', 'db:test']) {
    const code = run('pnpm', [script]);
    if (code !== 0) process.exit(code);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
