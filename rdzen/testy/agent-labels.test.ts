import { describe, expect, it } from 'vitest';
import { labelsFor } from '../skrypty/agent-labels.mjs';

describe('prefiks gałęzi z adaptera', () => {
  it('rozpoznaje gałąź z prefiksem testowym i ignoruje inny', () => {
    expect(labelsFor({ head: 'abc-1-claude', body: '', branchPrefix: 'abc-' })).toContain('agent:claude');
    expect(labelsFor({ head: 'zzz-1-claude', body: '', branchPrefix: 'abc-' })).not.toContain('agent:claude');
    expect(labelsFor({ head: 'abc-1-claude', body: '' })).not.toContain('agent:claude');
  });
  it('gałąź cursor dostaje etykietę narzędzia bez prefiksu zadania', () => {
    expect(labelsFor({ head: 'cursor/przyklad', body: '', branchPrefix: 'abc-' })).toEqual(['agent:cursor']);
  });
});
