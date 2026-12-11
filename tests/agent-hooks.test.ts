import { describe, expect, it } from 'vitest';
import { filePathFromInput, permissionFor, permissionForMissingPath } from '../.cursor/hooks/protect-files.mjs';
import { decide } from '../.cursor/hooks/guard-shell.mjs';
import { parseStatusPaths, plan } from '../.cursor/hooks/stop-plan.mjs';
import { shouldBlockMigration } from '../scripts/migration-edit-policy.mjs';
import { protectDecision } from '../scripts/protect-policy.mjs';
import { hasFailureRecord, nextStatusText, statusTarget, stopAction } from '../scripts/stop-failure.mjs';

describe('guard-shell', () => {
  it('puszcza zwykły push gałęzi zadania', () => {
    expect(decide('git push -u origin kra-34-m1-3').permission).toBe('allow');
  });
  it('blokuje force-push, main, db push, rm i sekrety', () => {
    expect(decide('git push --force origin kra-1').permission).toBe('deny');
    expect(decide('git push -f origin kra-1').permission).toBe('deny');
    expect(decide('git push origin main').permission).toBe('deny');
    expect(decide('git push origin HEAD:main').permission).toBe('deny');
    expect(decide('supabase db push').permission).toBe('deny');
    expect(decide('supabase db reset --linked').permission).toBe('deny');
    expect(decide('rm -rf /tmp/x').permission).toBe('deny');
    expect(decide('gh pr merge 12 --admin').permission).toBe('deny');
    expect(decide('cat .env.local').permission).toBe('deny');
    expect(decide('cat .env.example').permission).toBe('allow');
  });
});

describe('stop-plan', () => {
  it('przy kodzie chce typów i testów, przy SQL także bazy', () => {
    expect(plan(['src/app/page.tsx']).steps).toEqual(['pnpm -s typecheck', 'pnpm -s test']);
    expect(plan(['supabase/migrations/202612070009_x.sql']).steps).toEqual(['pnpm db:reset', 'pnpm db:lint', 'pnpm db:test']);
  });
  it('wymaga pliku statusu, chyba że już jest', () => {
    expect(plan(['src/lib/a.ts']).needsStatus).toBe(true);
    expect(plan(['src/lib/a.ts', 'docs/status/KRA-1.md']).needsStatus).toBe(false);
    expect(plan(['src/lib/a.ts', 'docs/STATUS.md']).needsStatus).toBe(true);
    expect(plan(['src/lib/a.ts', 'docs/status/dziennik.md']).needsStatus).toBe(true);
    expect(plan(['docs/PLAN.md']).needsStatus).toBe(false);
  });
  it('czyta ścieżki ze statusu gita', () => {
    expect(parseStatusPaths(' M src/a.ts\n?? docs/status/KRA-1.md\nR  old.ts -> src/b.ts')).toEqual([
      'src/a.ts', 'docs/status/KRA-1.md', 'src/b.ts',
    ]);
  });
});

describe('ochrona plików', () => {
  it('blokuje projekt, sekrety, lockfile i migrację z main', () => {
    expect(protectDecision({ rel: 'docs/design/HANDOFF.md' }).block).toBe(true);
    expect(protectDecision({ rel: 'design/canvas/a.html' }).block).toBe(true);
    expect(protectDecision({ rel: '.env.local' }).block).toBe(true);
    expect(protectDecision({ rel: '.env.example' }).block).toBe(false);
    expect(protectDecision({ rel: 'deploy/staging.env' }).block).toBe(true);
    expect(protectDecision({ rel: 'pnpm-lock.yaml' }).block).toBe(true);
    expect(protectDecision({
      rel: 'supabase/migrations/202612070001_x.sql', exists: true, onMain: true,
    }).block).toBe(true);
    expect(protectDecision({
      rel: 'supabase/migrations/202612070001_x.sql', exists: true, onMain: false,
    }).block).toBe(false);
    expect(protectDecision({ rel: 'src/app/page.tsx' }).block).toBe(false);
    expect(protectDecision({ rel: '.cursor/agents/reviewer.md' }).block).toBe(false);
  });
  it('czyta ścieżkę Write i odmawia, gdy jej nie ma', () => {
    expect(filePathFromInput({ tool_name: 'Write', tool_input: { path: 'docs/design/a.md' } })).toBe('docs/design/a.md');
    expect(filePathFromInput({ tool_input: { file_path: '.env' } })).toBe('.env');
    expect(permissionFor('docs/design/a.md', protectDecision({ rel: 'docs/design/a.md' })).permission).toBe('deny');
    expect(permissionFor('src/a.ts', protectDecision({ rel: 'src/a.ts' })).permission).toBe('allow');
    expect(permissionForMissingPath().permission).toBe('deny');
  });
});

describe('stop przy drugiej próbie', () => {
  it('pierwsza porażka blokuje, druga każe zapisać i puścić', () => {
    expect(stopAction({ stopHookActive: false, problems: ['x'] })).toBe('block');
    expect(stopAction({ stopHookActive: true, problems: ['x'] })).toBe('record');
    expect(stopAction({ stopHookActive: true, problems: [] })).toBe('allow');
    expect(stopAction({ stopHookActive: false, problems: [] })).toBe('allow');
  });
  it('wybiera plik KRA i nie traktuje indeksu jako wpisu', () => {
    expect(statusTarget({ branch: 'kra-34-m1', changed: [] })).toBe('docs/status/KRA-34.md');
    expect(statusTarget({ branch: 'main', changed: ['docs/status/KRA-2.md'] })).toBe('docs/status/KRA-2.md');
    expect(statusTarget({ branch: 'cursor/x', changed: ['docs/STATUS.md'] })).toBe('docs/status/weryfikacja-stop.md');
  });
  it('dopisuje sekcję porażki raz', () => {
    const now = new Date('2026-12-08T10:00:00Z');
    const first = nextStatusText('', 'docs/status/KRA-34.md', ['pnpm typecheck nie przechodzi'], now);
    expect(hasFailureRecord(first)).toBe(true);
    expect(first).toMatch(/typecheck/);
    expect(nextStatusText(first, 'docs/status/KRA-34.md', ['drugi raz'], now)).toBe(first);
    expect(nextStatusText('', 'docs/status/weryfikacja-stop.md', ['x'], now)).toMatch(/nie ustalił numeru KRA/);
  });
});

describe('migracje', () => {
  it('blokuje plik z main i nieznany istniejący, puszcza niescaloną gałąź', () => {
    expect(shouldBlockMigration({ exists: true, onMain: true })).toBe(true);
    expect(shouldBlockMigration({ exists: true, onMain: false })).toBe(false);
    expect(shouldBlockMigration({ exists: true, onMain: 'unknown' })).toBe(true);
    expect(shouldBlockMigration({ exists: false, onMain: 'unknown' })).toBe(false);
    expect(shouldBlockMigration({ exists: false, onMain: false })).toBe(false);
  });
});
