import { describe, expect, it } from 'vitest';
import { routesFromFiles, wantsShots } from '../scripts/changed-screens.mjs';

describe('trasy do zrzutu', () => {
  it('zdejmuje grupy routera i pomija [id]', () => {
    expect(routesFromFiles([
      'src/app/page.tsx',
      'src/app/(auth)/login/page.tsx',
      'src/app/(dashboard)/dashboard/customers/page.tsx',
      'src/app/(dashboard)/dashboard/customers/[id]/page.tsx',
      'docs/PLAN.md',
    ])).toEqual(['/', '/login', '/dashboard/customers']);
  });
  it('zrzuty tylko gdy ruszył UI', () => {
    expect(wantsShots(['docs/PLAN.md'])).toBe(false);
    expect(wantsShots(['src/components/ui/button.tsx'])).toBe(true);
  });
});
