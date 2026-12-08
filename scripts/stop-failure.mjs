// Druga próba stopu przy czerwonych sprawdzeniach: zapisz porażkę i puść turę.
// Exit 2 przy stop_hook_active zapętla hooka, więc druga próba nigdy nie kończy się kodem 2.

export const FAILURE_HEADING = '## Weryfikacja nie przeszła';

export function stopAction({ stopHookActive, problems }) {
  if (!problems.length) return 'allow';
  if (!stopHookActive) return 'block';
  return 'record';
}

export function statusTarget({ branch = '', changed = [] }) {
  const hit = changed.find((f) => /^docs\/status\/KRA-\d+\.md$/.test(String(f)));
  if (hit) return hit;
  const match = String(branch).match(/(?:^|\/)kra-(\d+)(?:-|$)/);
  if (match) return `docs/status/KRA-${match[1]}.md`;
  return 'docs/status/weryfikacja-stop.md';
}

export function hasFailureRecord(text) {
  return String(text).split('\n').some((line) => line.trim() === FAILURE_HEADING);
}

export function failureSection(problems, now = new Date()) {
  const stamp = `${now.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
  return [
    FAILURE_HEADING,
    '',
    `Zapis hooka stop-check (${stamp}). Druga próba zakończenia tury przy czerwonych sprawdzeniach. Hook puszcza stop, żeby się nie zapętlił. Popraw przed PR.`,
    '',
    ...problems.flatMap((item) => [String(item), '']),
  ].join('\n');
}

function fallbackHeader(rel) {
  if (rel !== 'docs/status/weryfikacja-stop.md') return '';
  return '# Weryfikacja stop\n\nPlik zapasowy: hook nie ustalił numeru KRA (gałąź bez `kra-<nr>-` i brak `docs/status/KRA-<nr>.md` wśród zmian).\n\n';
}

export function nextStatusText(prev, rel, problems, now = new Date()) {
  if (hasFailureRecord(prev)) return String(prev ?? '');
  const existing = String(prev ?? '');
  const base = existing.trim()
    ? (existing.endsWith('\n') ? existing : `${existing}\n`)
    : fallbackHeader(rel);
  const gap = base.endsWith('\n\n') || base.length === 0 ? '' : '\n';
  return base + gap + failureSection(problems, now);
}
