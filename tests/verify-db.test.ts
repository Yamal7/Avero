import { describe, expect, it } from 'vitest';
import { SUPABASE_START, retryUntilZero } from '../scripts/verify-db.mjs';

describe('verify-db', () => {
  it('powtarza start, aż wyjdzie zero, i nie czeka po sukcesie', async () => {
    const waits: number[] = [];
    const codes = [1, 0];
    const result = await retryUntilZero(async () => codes.shift() ?? 1, {
      times: 3,
      wait: async (n) => { waits.push(n); },
    });
    expect(result).toBe(0);
    expect(waits).toEqual([1]);
  });

  it('po trzech porażkach zwraca ostatni kod', async () => {
    const result = await retryUntilZero(async () => 7, { times: 3, wait: async () => {} });
    expect(result).toBe(7);
  });

  it('start wyłącza usługi, które nie są potrzebne do testów', () => {
    expect(SUPABASE_START).toContain('-x');
    expect(SUPABASE_START.join(' ')).toContain('studio,imgproxy,logflare,vector,edge-runtime,supavisor');
  });
});
