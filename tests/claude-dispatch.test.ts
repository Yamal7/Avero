import { describe, expect, it } from 'vitest';
import { labelsFromEvent, wykonawcaModel, wykonawcaModelFromEvent } from '../scripts/claude-dispatch.mjs';
import { isSubscriptionLimit } from '../scripts/claude-limit.mjs';
import { DISPATCH_LABELS } from '../scripts/claude-labels.mjs';

describe('model wykonawcy z etykiety', () => {
  it('zostawia sonnet bez trudność:wysoka', () => {
    expect(wykonawcaModel(['agent:claude'])).toBe('sonnet');
    expect(wykonawcaModelFromEvent({ issue: { labels: [{ name: 'agent:claude' }] } })).toBe('sonnet');
  });

  it('bierze opus z etykiet issue, PR i właśnie nałożonej', () => {
    expect(wykonawcaModelFromEvent({
      issue: { labels: [{ name: 'agent:claude' }, { name: 'trudność:wysoka' }] },
    })).toBe('opus');
    expect(wykonawcaModelFromEvent({
      pull_request: { labels: ['trudność:wysoka'] },
    })).toBe('opus');
    expect(wykonawcaModelFromEvent({ label: { name: 'trudność:wysoka' } })).toBe('opus');
  });

  it('zbiera nazwy i pomija puste', () => {
    expect(labelsFromEvent({ issue: { labels: [{ name: '' }, 'agent:cursor'] } })).toEqual(['agent:cursor']);
  });
});

describe('limit subskrypcji', () => {
  it('poznaje limit w wyniku błędu i ignoruje sukces oraz treść narzędzi', () => {
    expect(isSubscriptionLimit([
      { type: 'assistant', message: { content: '429 weekly limit w kodzie klienta' } },
      { type: 'result', is_error: true, subtype: 'success', result: 'You have hit your usage limit. It resets in 2 hours.' },
    ])).toBe(true);
    expect(isSubscriptionLimit([
      { type: 'result', subtype: 'success', is_error: false, result: 'Dodałem obsługę rate limit w API.' },
    ])).toBe(false);
    expect(isSubscriptionLimit([
      { type: 'result', is_error: true, result: 'Weekly limit reached for this subscription.' },
    ])).toBe(true);
    expect(isSubscriptionLimit([])).toBe(false);
    expect(isSubscriptionLimit(null)).toBe(false);
  });
});

describe('etykiety dyspozycji', () => {
  it('wymienia claude, cursor, trudność i limit', () => {
    const names = DISPATCH_LABELS.map(([name]) => name);
    expect(names).toEqual(['agent:claude', 'agent:cursor', 'trudność:wysoka', 'limit-claude']);
  });
});
