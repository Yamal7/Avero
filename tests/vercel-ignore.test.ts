import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const script = join(import.meta.dirname, '../scripts/vercel-ignore.sh');

function run(cwd: string) {
  try {
    execFileSync('bash', [script], { cwd, stdio: 'pipe' });
    return 0;
  } catch (error) {
    return (error as { status?: number }).status ?? 1;
  }
}

function repo() {
  const cwd = mkdtempSync(join(tmpdir(), 'vercel-ignore-'));
  const git = (...args: string[]) => execFileSync('git', args, { cwd, stdio: 'pipe' });
  git('init', '-q');
  git('config', 'user.email', 'test@example.invalid');
  git('config', 'user.name', 'test');
  git('config', 'commit.gpgsign', 'false');
  writeFileSync(join(cwd, 'app.txt'), 'a\n');
  git('add', 'app.txt');
  git('commit', '-qm', 'init');
  return { cwd, git };
}

describe('vercel ignoreCommand', () => {
  it('pomija wdrożenie, gdy commit zmienia tylko docs', () => {
    const { cwd, git } = repo();
    mkdirSync(join(cwd, 'docs'));
    writeFileSync(join(cwd, 'docs/note.md'), 'x\n');
    git('add', 'docs/note.md');
    git('commit', '-qm', 'docs');
    expect(run(cwd)).toBe(0);
  });
  it('pomija wdrożenie, gdy commit zmienia tylko konfigurację agentów', () => {
    const { cwd, git } = repo();
    writeFileSync(join(cwd, 'AGENTS.md'), 'reguły\n');
    mkdirSync(join(cwd, '.github'));
    writeFileSync(join(cwd, '.github/CODEOWNERS'), '#\n');
    git('add', 'AGENTS.md', '.github/CODEOWNERS');
    git('commit', '-qm', 'config');
    expect(run(cwd)).toBe(0);
  });
  it('pomija wdrożenie, gdy commit zmienia tylko rdzen/', () => {
    const { cwd, git } = repo();
    mkdirSync(join(cwd, 'rdzen'));
    writeFileSync(join(cwd, 'rdzen/README.md'), 'x\n');
    git('add', 'rdzen/README.md');
    git('commit', '-qm', 'rdzen');
    expect(run(cwd)).toBe(0);
  });
  it('buduje, gdy commit zmienia kod obok dokumentacji', () => {
    const { cwd, git } = repo();
    writeFileSync(join(cwd, 'AGENTS.md'), 'reguły\n');
    writeFileSync(join(cwd, 'app.txt'), 'b\n');
    git('add', 'AGENTS.md', 'app.txt');
    git('commit', '-qm', 'mixed');
    expect(run(cwd)).toBe(1);
  });
  it('buduje, gdy commit zmienia kod', () => {
    const { cwd, git } = repo();
    writeFileSync(join(cwd, 'app.txt'), 'b\n');
    git('add', 'app.txt');
    git('commit', '-qm', 'code');
    expect(run(cwd)).toBe(1);
  });
  it('buduje, gdy nie ma rodzica commita', () => {
    const cwd = mkdtempSync(join(tmpdir(), 'vercel-ignore-'));
    execFileSync('git', ['init', '-q'], { cwd });
    expect(run(cwd)).toBe(1);
  });
});
