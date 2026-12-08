import { describe, expect, it } from 'vitest';
import { decide } from '../.cursor/hooks/guard-shell.mjs';
import { parseStatusPaths, plan } from '../.cursor/hooks/stop-plan.mjs';
import { shouldBlockMigration } from '../scripts/migration-edit-policy.mjs';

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
    expect(plan(['src/lib/a.ts', 'docs/STATUS.md']).needsStatus).toBe(false);
    expect(plan(['docs/PLAN.md']).needsStatus).toBe(false);
  });
  it('czyta ścieżki ze statusu gita', () => {
    expect(parseStatusPaths(' M src/a.ts\n?? docs/status/KRA-1.md\nR  old.ts -> src/b.ts')).toEqual([
      'src/a.ts', 'docs/status/KRA-1.md', 'src/b.ts',
    ]);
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
