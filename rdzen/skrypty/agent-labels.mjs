// Etykiety PR z gałęzi i z sekcji „## Agent”. Reszta opisu nie decyduje — słowo „Claude” w historii nie jest narzędziem.
import { loadAdapter } from './adapter.mjs';

const MODELS = [
  ['model:opus', /opus/],
  ['model:sonnet', /sonnet/],
  ['model:haiku', /haiku/],
  ['model:grok', /grok/],
  ['model:composer', /composer/],
  ['model:gpt', /gpt|codex/],
];

export function labelsFor({ head = '', body = '', branchPrefix } = {}) {
  const prefix = branchPrefix ?? loadAdapter().galaz_zadania_prefiks;
  if (head.startsWith('bot/') || head.startsWith('dependabot/')) return [];
  const labels = new Set();
  if (head.startsWith('cursor/')) labels.add('agent:cursor');
  if (prefix && head.startsWith(prefix) && /claude/i.test(head)) labels.add('agent:claude');
  const agent = body.split(/^## Agent\s*$/m)[1];
  if (agent) {
    const text = agent.slice(0, 600);
    if (/cursor/i.test(text)) labels.add('agent:cursor');
    if (/claude/i.test(text)) labels.add('agent:claude');
    if (/codex/i.test(text)) labels.add('agent:codex');
    const model = (text.match(/model:\s*([^\n]+)/i)?.[1] || '').toLowerCase();
    for (const [label, re] of MODELS) if (re.test(model)) labels.add(label);
  }
  return [...labels];
}
