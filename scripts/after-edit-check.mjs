// Wspólna kontrola po edycji: ESLint --fix i surowe kolory.
// Wołają ją .claude/hooks/after-edit.mjs i .cursor/hooks/after-edit.mjs.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

export function checkEditedFile({ root, rel, abs, read = readFileSync, run }) {
  const problems = [];
  const exec = run ?? ((args) => execFileSync('pnpm', args, {
    cwd: root, stdio: 'pipe', timeout: 60_000, shell: process.platform === 'win32',
  }));

  if (/\.(ts|tsx|mjs|js)$/.test(rel) && /^(src|packages|tests|scripts)\//.test(rel)) {
    try {
      exec(['exec', 'eslint', '--fix', '--max-warnings=0', rel]);
    } catch (e) {
      const out = `${e.stdout ?? ''}${e.stderr ?? ''}`.trim();
      if (out) problems.push(`ESLint:\n${out.split('\n').slice(0, 30).join('\n')}`);
    }
  }

  const tokenFiles = ['src/app/precision.css', 'src/app/globals.css'];
  if (/^src\/(components|app)\/.*\.(tsx|css)$/.test(rel) && !tokenFiles.includes(rel)) {
    const hits = read(abs, 'utf8').split('\n')
      .map((line, i) => [i + 1, line])
      .filter(([, line]) => /#[0-9a-fA-F]{3,8}\b(?![\w-])|rgba?\(\s*\d/.test(line) && !/var\(--/.test(line))
      .slice(0, 10);
    if (hits.length) {
      problems.push('Surowe kolory zamiast tokenów (użyj var(--…) z precision.css):\n' +
        hits.map(([n, l]) => `  ${rel}:${n}  ${l.trim()}`).join('\n'));
    }
  }

  return problems;
}
