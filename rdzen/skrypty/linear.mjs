// Minimalny klient GraphQL Linear: token aplikacji albo token bezterminowy, osobny komunikat dla 401.
import { appendFileSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { autorBramy, wpisDodajeEtykiete } from './autor-bramy.mjs';

export const KOMUNIKAT_401 =
  'Linear: 401 — token odrzucony. Wariant client_credentials trzeba pobrać ponownie (ważny 30 dni, bez odświeżenia). Wariant bezterminowy: sprawdź token. To nie jest błąd treści zadania.';

const TOKEN_URL = 'https://api.linear.app/oauth/token';
const GRAPHQL_URL = 'https://api.linear.app/graphql';
const ZAKRES = 'read,write';

const WIDOK = `query Widok { viewer { id } }`;

const HISTORIA = `
query Historia($id: String!, $after: String) {
  issue(id: $id) {
    id
    history(first: 50, after: $after) {
      nodes {
        id
        createdAt
        actor { id }
        botActor { id }
        addedLabels { id name }
      }
      pageInfo { hasNextPage endCursor }
    }
  }
}`;

const ETYKIETA = `
query EtykietaZadania($id: String!, $nazwa: String!) {
  issue(id: $id) {
    id
    labels(first: 5, filter: { name: { eq: $nazwa } }) { nodes { id } }
    team {
      labels(first: 5, filter: { name: { eq: $nazwa } }) { nodes { id name } }
    }
  }
}`;

const ZDEJMIJ = `
mutation ZdejmijEtykiete($id: String!, $labelId: String!) {
  issueRemoveLabel(id: $id, labelId: $labelId) { success }
}`;

const NALOZ = `
mutation NalozEtykiete($id: String!, $labelId: String!) {
  issueAddLabel(id: $id, labelId: $labelId) { success }
}`;

function tekst(wartosc) {
  if (typeof wartosc !== 'string') return '';
  return wartosc.trim();
}

function oczysc(tekstBledu, tajne) {
  let wynik = String(tekstBledu);
  for (const wartosc of tajne) {
    if (typeof wartosc === 'string' && wartosc.length >= 8) wynik = wynik.split(wartosc).join('[poufne]');
  }
  return wynik;
}

function tajneZEnv(env, token) {
  return [env?.LINEAR_APP_CLIENT_ID, env?.LINEAR_APP_CLIENT_SECRET, env?.LINEAR_ORKIESTRATOR_TOKEN, token];
}

async function czytajJson(res) {
  try {
    return await res.json();
  } catch {
    return {};
  }
}

/** Token aplikacji (client_credentials), a gdy brak pary identyfikatorów — token bezterminowy. */
export async function pobierzToken(env, fetchImpl = fetch) {
  const id = tekst(env?.LINEAR_APP_CLIENT_ID);
  const secret = tekst(env?.LINEAR_APP_CLIENT_SECRET);
  if (id && secret) {
    const body = new URLSearchParams({
      grant_type: 'client_credentials',
      scope: ZAKRES,
      client_id: id,
      client_secret: secret,
    });
    const res = await fetchImpl(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body,
    });
    if (res.status === 401) throw new Error(KOMUNIKAT_401);
    const json = await czytajJson(res);
    if (!res.ok || !json.access_token) {
      throw new Error(`Linear OAuth: ${res.status} ${oczysc(JSON.stringify(json).slice(0, 300), tajneZEnv(env))}`);
    }
    return json.access_token;
  }
  const token = tekst(env?.LINEAR_ORKIESTRATOR_TOKEN);
  if (token) return token;
  throw new Error(
    'Brak poświadczeń Linear: ustaw LINEAR_APP_CLIENT_ID i LINEAR_APP_CLIENT_SECRET albo LINEAR_ORKIESTRATOR_TOKEN.',
  );
}

/** Zapytanie GraphQL. HTTP 401 daje osobny komunikat, bez treści tokenu. */
export async function zapytanie(token, query, variables, fetchImpl = fetch) {
  const res = await fetchImpl(GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ query, variables }),
  });
  if (res.status === 401) throw new Error(KOMUNIKAT_401);
  const json = await czytajJson(res);
  if (!res.ok || json.errors) {
    const opis = JSON.stringify(json.errors ?? json).slice(0, 500);
    throw new Error(`Linear API: ${res.status} ${oczysc(opis, tajneZEnv({}, token))}`);
  }
  return json.data;
}

async function pobierzWidok(token, fetchImpl) {
  const data = await zapytanie(token, WIDOK, undefined, fetchImpl);
  const id = tekst(data?.viewer?.id);
  if (!id) throw new Error('Linear: odpowiedź nie zawiera identyfikatora aktora (viewer.id).');
  return id;
}

async function pobierzHistorie(token, zadanie, etykieta, fetchImpl) {
  const zebrane = [];
  let after = null;
  for (let strona = 0; strona < 10; strona += 1) {
    const zmienne = after ? { id: zadanie, after } : { id: zadanie };
    const data = await zapytanie(token, HISTORIA, zmienne, fetchImpl);
    const issue = data?.issue;
    if (!issue) throw new Error('Linear: nie ma zadania o podanym identyfikatorze.');
    const nodes = issue.history?.nodes ?? [];
    zebrane.push(...nodes);
    const page = issue.history?.pageInfo;
    const jestDodanie = nodes.some((wpis) => wpisDodajeEtykiete(wpis, etykieta));
    if (jestDodanie || !page?.hasNextPage || !page.endCursor) return zebrane;
    after = page.endCursor;
  }
  return zebrane;
}

function unikalneId(nodes) {
  const ids = [];
  for (const node of nodes ?? []) {
    const id = tekst(node?.id);
    if (id && !ids.includes(id)) ids.push(id);
  }
  return ids;
}

async function ustawEtykiete(token, zadanie, etykieta, fetchImpl) {
  const data = await zapytanie(token, ETYKIETA, { id: zadanie, nazwa: etykieta }, fetchImpl);
  const issue = data?.issue;
  if (!issue?.id) throw new Error('Linear: nie ma zadania o podanym identyfikatorze.');
  const ids = unikalneId(issue.team?.labels?.nodes);
  if (ids.length !== 1) {
    throw new Error(
      ids.length === 0
        ? 'Linear: nie znaleziono etykiety o tej nazwie w zespole zadania.'
        : 'Linear: kilka etykiet o tej nazwie w zespole zadania.',
    );
  }
  const labelId = ids[0];
  const juzJest = (issue.labels?.nodes ?? []).some((node) => tekst(node?.id) === labelId);
  if (juzJest) {
    const zdjecie = await zapytanie(token, ZDEJMIJ, { id: issue.id, labelId }, fetchImpl);
    if (!zdjecie?.issueRemoveLabel?.success) throw new Error('Linear: nie udało się zdjąć etykiety.');
  }
  const nalozone = await zapytanie(token, NALOZ, { id: issue.id, labelId }, fetchImpl);
  if (!nalozone?.issueAddLabel?.success) throw new Error('Linear: nie udało się nałożyć etykiety.');
  return { zdjeta: juzJest };
}

function dopiszPodsumowanie(linia) {
  const sciezka = process.env.GITHUB_STEP_SUMMARY;
  if (!sciezka) return;
  appendFileSync(sciezka, linia.endsWith('\n') ? linia : `${linia}\n`);
}

function jednaLinia(wartosc) {
  return String(wartosc).replace(/[\r\n]+/g, ' ').slice(0, 200);
}

export function czytajAdapter(sciezka) {
  return JSON.parse(readFileSync(sciezka, 'utf8'));
}

/**
 * Przebieg prototypu: odczyt werdyktu albo zdjęcie i nałożenie etykiety tokenem aplikacji.
 * Zawsze wypisuje identyfikator aktora z viewer.id (actor=app).
 */
export async function wykonaj({ env, fetchImpl = fetch, adapter, wypisz = console.log } = {}) {
  const tryb = tekst(env?.TRYB);
  const zadanie = tekst(env?.ZADANIE);
  const etykieta = tekst(env?.ETYKIETA);
  if (tryb !== 'odczyt' && tryb !== 'ustaw-jako-aplikacja') {
    throw new Error('TRYB musi być „odczyt” albo „ustaw-jako-aplikacja”.');
  }
  if (!zadanie || !etykieta) throw new Error('Wymagane są ZADANIE i ETYKIETA.');

  const konfiguracja = adapter ?? czytajAdapter(tekst(env?.ADAPTER) || 'docs/adapter-rdzenia.json');
  const token = await pobierzToken(env, fetchImpl);
  const viewerId = await pobierzWidok(token, fetchImpl);
  let werdykt = null;
  let zdjeta = false;
  if (tryb === 'ustaw-jako-aplikacja') {
    ({ zdjeta } = await ustawEtykiete(token, zadanie, etykieta, fetchImpl));
  } else {
    const historia = await pobierzHistorie(token, zadanie, etykieta, fetchImpl);
    werdykt = autorBramy(historia, etykieta, konfiguracja);
  }

  const linie = [
    '## Prototyp bramy',
    `- tryb: ${jednaLinia(tryb)}`,
    `- zadanie: ${jednaLinia(zadanie)}`,
    `- etykieta: ${jednaLinia(etykieta)}`,
    `- actor=app: ${jednaLinia(viewerId)}`,
  ];
  if (werdykt) linie.push(`- werdykt: ${werdykt}`);
  if (tryb === 'ustaw-jako-aplikacja') {
    linie.push(`- zdjęta przed nałożeniem: ${zdjeta ? 'tak' : 'nie'}`);
    linie.push('- nałożona tokenem aplikacji: tak');
  }
  const tekstPodsumowania = `${linie.join('\n')}\n`;
  wypisz(tekstPodsumowania);
  dopiszPodsumowanie(tekstPodsumowania);
  return { viewerId, werdykt };
}

async function main() {
  try {
    await wykonaj({ env: process.env });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(msg);
    dopiszPodsumowanie(`\n**Błąd:** ${jednaLinia(msg)}\n`);
    process.exit(1);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
