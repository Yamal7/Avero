// Cotygodniowy skrót z listy PR (JSON z `gh pr list`). Bez sieci.

export function summarize(prs, { now = new Date('2026-12-07T00:00:00Z') } = {}) {
  const weekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  const inWindow = prs.filter((pr) => new Date(pr.createdAt || now).getTime() >= weekAgo);
  const plan = inWindow.filter((pr) => String(pr.headRefName || '').startsWith('bot/'));
  const rest = inWindow.filter((pr) => !String(pr.headRefName || '').startsWith('bot/'));
  const withCriteria = rest.filter((pr) => /## Kryteria odbioru/.test(pr.body || ''));
  const additions = rest.map((pr) => Number(pr.additions) || 0).sort((a, b) => a - b);
  const mid = additions.length ? additions[Math.floor((additions.length - 1) / 2)] : 0;
  return [
    '# Metryki agentów',
    '',
    `Okno: 7 dni do ${now.toISOString().slice(0, 10)}. PR w oknie: ${inWindow.length}.`,
    `- Plan-sync (gałąź bot/): ${plan.length}`,
    `- Z tabelą kryteriów: ${withCriteria.length} z ${rest.length}`,
    `- Mediana dodanych linii (poza bot/): ${mid}`,
  ].join('\n');
}
