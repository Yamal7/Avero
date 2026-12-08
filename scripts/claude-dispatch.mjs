// Model wykonawcy dla przebiegu Claude Code w Actions.
// Etykieta trudność:wysoka na zdarzeniu (issue, PR albo właśnie nałożona) → opus.
// Inaczej zostaje sonnet z .claude/agents/wykonawca.md.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const HARD_LABEL = 'trudność:wysoka';

function namesFrom(labels) {
  if (!Array.isArray(labels)) return [];
  return labels.map((label) => (typeof label === 'string' ? label : label?.name)).filter(Boolean);
}

export function labelsFromEvent(event = {}) {
  return [
    ...namesFrom(event.issue?.labels),
    ...namesFrom(event.pull_request?.labels),
    ...namesFrom(event.labels),
    event.label?.name,
  ].filter(Boolean);
}

export function wykonawcaModel(labels) {
  return labels.includes(HARD_LABEL) ? 'opus' : 'sonnet';
}

export function wykonawcaModelFromEvent(event) {
  return wykonawcaModel(labelsFromEvent(event));
}

function main() {
  let model = 'sonnet';
  const file = process.env.GITHUB_EVENT_PATH;
  if (file) {
    try {
      model = wykonawcaModelFromEvent(JSON.parse(readFileSync(file, 'utf8')));
    } catch {
      model = 'sonnet';
    }
  }
  if (model !== 'sonnet' && model !== 'opus') model = 'sonnet';
  process.stdout.write(`${model}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
