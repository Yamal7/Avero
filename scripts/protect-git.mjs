// Czy plik migracji jest już na origin/main. true / false / 'unknown'.
import { execFileSync } from 'node:child_process';

export function migrationOnMain(cwd, relPath) {
  try { execFileSync('git', ['rev-parse', '--verify', 'origin/main'], { cwd, stdio: 'ignore' }); }
  catch { return 'unknown'; }
  try { execFileSync('git', ['cat-file', '-e', `origin/main:${relPath}`], { cwd, stdio: 'ignore' }); return true; }
  catch { return false; }
}
