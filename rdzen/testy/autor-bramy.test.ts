import { describe, expect, it } from 'vitest';
import { autorBramy, type WpisHistorii } from '../skrypty/autor-bramy.mjs';

const WLASCICIEL = '11111111-1111-4111-8111-111111111111';
const APLIKACJA = '22222222-2222-4222-8222-222222222222';
const INNY = '33333333-3333-4333-8333-333333333333';
const ETYKIETA = 'brama';

function adapter(idAplikacji: string | null = APLIKACJA) {
  return {
    wlasciciel: { linear_id: WLASCICIEL },
    aktor_aplikacji: { linear_id: idAplikacji },
  };
}

function wpis(nadpisanie: WpisHistorii): WpisHistorii {
  return {
    createdAt: '2026-01-02T00:00:00.000Z',
    addedLabels: [{ name: ETYKIETA }],
    ...nadpisanie,
  };
}

describe('autorBramy', () => {
  it('właściciel: ostatnie dodanie etykiety ma aktora właściciela', () => {
    const historia = [
      wpis({
        createdAt: '2026-01-03T00:00:00.000Z',
        actor: { id: WLASCICIEL },
        botActor: null,
      }),
      wpis({
        createdAt: '2026-01-01T00:00:00.000Z',
        actor: { id: INNY },
      }),
    ];
    expect(autorBramy(historia, ETYKIETA, adapter())).toBe('wlasciciel');
    expect(autorBramy([...historia].reverse(), ETYKIETA, adapter())).toBe('wlasciciel');
  });

  it('aplikacja z adaptera: bot albo aktor równy identyfikatorowi aplikacji → inny', () => {
    const przezBota = [
      wpis({
        actor: { id: WLASCICIEL },
        botActor: { id: APLIKACJA },
      }),
    ];
    const przezAktora = [
      wpis({
        actor: { id: APLIKACJA },
        botActor: null,
      }),
    ];
    expect(autorBramy(przezBota, ETYKIETA, adapter())).toBe('inny');
    expect(autorBramy(przezAktora, ETYKIETA, adapter())).toBe('inny');
  });

  it('inny użytkownik', () => {
    const historia = [wpis({ actor: { id: INNY }, botActor: null })];
    expect(autorBramy(historia, ETYKIETA, adapter())).toBe('inny');
  });

  it('brak wpisu dodającego etykietę → nierozstrzygalny', () => {
    expect(autorBramy([], ETYKIETA, adapter())).toBe('nierozstrzygalny');
    expect(autorBramy(null, ETYKIETA, adapter())).toBe('nierozstrzygalny');
    const innaEtykieta = [wpis({ addedLabels: [{ name: 'inna' }], actor: { id: WLASCICIEL } })];
    expect(autorBramy(innaEtykieta, ETYKIETA, adapter())).toBe('nierozstrzygalny');
  });

  it('brak aktora aplikacji w adapterze → nierozstrzygalny', () => {
    const historia = [wpis({ actor: { id: WLASCICIEL }, botActor: null })];
    expect(autorBramy(historia, ETYKIETA, adapter(null))).toBe('nierozstrzygalny');
    expect(autorBramy(historia, ETYKIETA, adapter(''))).toBe('nierozstrzygalny');
    expect(autorBramy(historia, ETYKIETA, { wlasciciel: { linear_id: WLASCICIEL } })).toBe('nierozstrzygalny');
  });
});
