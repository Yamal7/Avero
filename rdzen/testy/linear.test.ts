import { describe, expect, it } from 'vitest';
import { KOMUNIKAT_401, pobierzToken, wykonaj, zapytanie } from '../skrypty/linear.mjs';

const WLASCICIEL = '11111111-1111-4111-8111-111111111111';
const APLIKACJA = '22222222-2222-4222-8222-222222222222';
const TOKEN = 'tok-testowy';

function odpowiedz(status: number, json: unknown) {
  return {
    status,
    ok: status >= 200 && status < 300,
    json: async () => json,
  };
}

function klient(obsluga: (url: string, body: string) => { status: number; json: unknown }) {
  const wywolania: { url: string; body: string; autoryzacja?: string }[] = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    const url = String(input);
    const surowe = init?.body;
    const body = surowe instanceof URLSearchParams ? surowe.toString() : String(surowe ?? '');
    const naglowki = init?.headers as { Authorization?: string } | undefined;
    wywolania.push({ url, body, autoryzacja: naglowki?.Authorization });
    const wynik = obsluga(url, body);
    return odpowiedz(wynik.status, wynik.json) as Response;
  };
  return { fetchImpl, wywolania };
}

describe('pobierzToken', () => {
  it('pobiera token client_credentials, gdy jest para identyfikatorów', async () => {
    const { fetchImpl, wywolania } = klient((url) => {
      expect(url).toBe('https://api.linear.app/oauth/token');
      return { status: 200, json: { access_token: TOKEN, token_type: 'Bearer', expires_in: 2592000 } };
    });
    const token = await pobierzToken(
      { LINEAR_APP_CLIENT_ID: 'id-test', LINEAR_APP_CLIENT_SECRET: 'sekret-test', LINEAR_ORKIESTRATOR_TOKEN: 'inny-token' },
      fetchImpl,
    );
    expect(token).toBe(TOKEN);
    expect(wywolania).toHaveLength(1);
    expect(wywolania[0]?.body).toContain('grant_type=client_credentials');
    expect(wywolania[0]?.body).toContain('client_id=id-test');
    expect(wywolania[0]?.body).toContain('client_secret=sekret-test');
    expect(wywolania[0]?.body).toContain('scope=read%2Cwrite');
  });

  it('używa tokenu bezterminowego, gdy brak pary client_credentials', async () => {
    const { fetchImpl, wywolania } = klient(() => {
      throw new Error('sieć');
    });
    const token = await pobierzToken({ LINEAR_ORKIESTRATOR_TOKEN: '  token-staly  ' }, fetchImpl);
    expect(token).toBe('token-staly');
    expect(wywolania).toHaveLength(0);
  });

  it('401 z punktu tokenu ma osobny komunikat', async () => {
    const { fetchImpl } = klient(() => ({ status: 401, json: { error: 'invalid_client' } }));
    await expect(pobierzToken({ LINEAR_APP_CLIENT_ID: 'id', LINEAR_APP_CLIENT_SECRET: 'sekret' }, fetchImpl)).rejects.toThrow(
      KOMUNIKAT_401,
    );
  });

  it('inny błąd OAuth nie używa komunikatu 401 i nie wypisuje sekretu', async () => {
    const { fetchImpl } = klient(() => ({ status: 400, json: { error: 'sekret-tajny' } }));
    await expect(
      pobierzToken({ LINEAR_APP_CLIENT_ID: 'id', LINEAR_APP_CLIENT_SECRET: 'sekret-tajny' }, fetchImpl),
    ).rejects.toThrow(/Linear OAuth: 400(?![\s\S]*sekret-tajny)/);
  });
});

describe('zapytanie', () => {
  it('401 z GraphQL ma osobny komunikat', async () => {
    const { fetchImpl } = klient(() => ({ status: 401, json: { errors: [{ message: 'auth' }] } }));
    await expect(zapytanie(TOKEN, 'query Widok { viewer { id } }', undefined, fetchImpl)).rejects.toThrow(KOMUNIKAT_401);
  });

  it('inny błąd GraphQL jest zwykłym komunikatem API', async () => {
    const { fetchImpl, wywolania } = klient(() => ({ status: 500, json: { errors: [{ message: 'awaria' }] } }));
    await expect(zapytanie(TOKEN, 'query Widok { viewer { id } }', undefined, fetchImpl)).rejects.toThrow(
      /^Linear API: 500/,
    );
    expect(wywolania[0]?.autoryzacja).toBe(`Bearer ${TOKEN}`);
  });
});

describe('wykonaj', () => {
  const adapter = {
    wlasciciel: { linear_id: WLASCICIEL },
    aktor_aplikacji: { linear_id: APLIKACJA },
  };

  function graphql(url: string, body: string) {
    if (url.includes('/oauth/token')) {
      return { status: 200, json: { access_token: TOKEN } };
    }
    if (body.includes('query Widok')) {
      return { status: 200, json: { data: { viewer: { id: APLIKACJA } } } };
    }
    if (body.includes('query Historia')) {
      return {
        status: 200,
        json: {
          data: {
            issue: {
              id: 'issue-1',
              history: {
                nodes: [
                  {
                    id: 'h1',
                    createdAt: '2026-02-01T00:00:00.000Z',
                    actor: { id: WLASCICIEL },
                    botActor: null,
                    addedLabels: [{ id: 'lab-1', name: 'brama' }],
                  },
                ],
                pageInfo: { hasNextPage: false, endCursor: null },
              },
            },
          },
        },
      };
    }
    if (body.includes('query EtykietaZadania')) {
      return {
        status: 200,
        json: {
          data: {
            issue: {
              id: 'issue-1',
              labels: { nodes: [{ id: 'lab-1' }] },
              team: { labels: { nodes: [{ id: 'lab-1', name: 'brama' }] } },
            },
          },
        },
      };
    }
    if (body.includes('mutation ZdejmijEtykiete')) {
      return { status: 200, json: { data: { issueRemoveLabel: { success: true } } } };
    }
    if (body.includes('mutation NalozEtykiete')) {
      return { status: 200, json: { data: { issueAddLabel: { success: true } } } };
    }
    throw new Error(`nieobsłużone ${body.slice(0, 80)}`);
  }

  it('odczyt wypisuje actor=app i werdykt', async () => {
    const { fetchImpl } = klient(graphql);
    const linie: string[] = [];
    const wynik = await wykonaj({
      env: { TRYB: 'odczyt', ZADANIE: 'ZAD-1', ETYKIETA: 'brama', LINEAR_ORKIESTRATOR_TOKEN: TOKEN },
      fetchImpl,
      adapter,
      wypisz: (tekst) => linie.push(tekst),
    });
    expect(wynik).toEqual({ viewerId: APLIKACJA, werdykt: 'wlasciciel' });
    expect(linie.join('\n')).toContain('actor=app: 22222222-2222-4222-8222-222222222222');
    expect(linie.join('\n')).toContain('werdykt: wlasciciel');
  });

  it('ustaw-jako-aplikacja zdejmuje etykietę i nakłada ją ponownie', async () => {
    const { fetchImpl, wywolania } = klient(graphql);
    const wynik = await wykonaj({
      env: {
        TRYB: 'ustaw-jako-aplikacja',
        ZADANIE: 'ZAD-1',
        ETYKIETA: 'brama',
        LINEAR_APP_CLIENT_ID: 'id',
        LINEAR_APP_CLIENT_SECRET: 'sekret',
      },
      fetchImpl,
      adapter,
      wypisz: () => {},
    });
    expect(wynik.viewerId).toBe(APLIKACJA);
    expect(wynik.werdykt).toBeNull();
    const tresci = wywolania.map((w) => w.body).join('\n');
    expect(tresci).toContain('mutation ZdejmijEtykiete');
    expect(tresci).toContain('mutation NalozEtykiete');
    expect(tresci.indexOf('mutation ZdejmijEtykiete')).toBeLessThan(tresci.indexOf('mutation NalozEtykiete'));
  });
});
