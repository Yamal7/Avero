// Czy porażka przebiegu Claude Code to limit subskrypcji (5 h albo tydzień).
// Oglądamy tylko komunikat wyniku, nie treść narzędzi — tam bywa kod z liczbą 429.

const PATTERNS = [
  /usage limit/i,
  /rate[_\s-]?limit/i,
  /hit your limit/i,
  /out of (extra |included )?usage/i,
  /weekly limit/i,
  /5-hour/i,
  /five-hour/i,
  /session limit/i,
  /limit resets/i,
  /extra usage/i,
];

function resultText(message) {
  const parts = [];
  if (typeof message.result === 'string') parts.push(message.result);
  if (typeof message.error === 'string') parts.push(message.error);
  if (Array.isArray(message.errors)) {
    for (const error of message.errors) {
      parts.push(typeof error === 'string' ? error : JSON.stringify(error ?? ''));
    }
  }
  return parts.join('\n');
}

export function isSubscriptionLimit(messages) {
  const list = Array.isArray(messages) ? messages : [];
  return list.some((message) => {
    if (!message || message.type !== 'result') return false;
    if (message.is_error !== true && message.subtype === 'success') return false;
    const text = resultText(message);
    return PATTERNS.some((pattern) => pattern.test(text));
  });
}
