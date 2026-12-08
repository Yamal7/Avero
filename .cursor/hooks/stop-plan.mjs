// Czysta decyzja stop-hooka: które komendy odpalić i czy brakuje pliku statusu.

export function plan(files) {
  const list = [...files].map((f) => String(f).replace(/\\/g, '/'));
  const any = (re) => list.some((f) => re.test(f));
  const steps = [];
  if (any(/^(src|packages|tests)\//)) steps.push('pnpm -s typecheck', 'pnpm -s test');
  if (any(/^supabase\//)) steps.push('pnpm db:reset', 'pnpm db:lint', 'pnpm db:test');
  const needsStatus = any(/^(src|supabase\/migrations)\//)
    && !any(/^docs\/status\//)
    && !list.includes('docs/STATUS.md');
  return { steps, needsStatus };
}

export function parseStatusPaths(text) {
  return text.split('\n').map((l) => l.replace(/^[ MADRCU?!]{1,2} /, '').trim().replace(/^.* -> /, '')).filter(Boolean);
}
