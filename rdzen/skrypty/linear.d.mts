import type { AdapterBramy, WerdyktBramy } from './autor-bramy.mjs';

export type Srodowisko = Record<string, string | undefined>;

export const KOMUNIKAT_401: string;

export function pobierzToken(env: Srodowisko, fetchImpl?: typeof fetch): Promise<string>;

export function zapytanie(
  token: string,
  query: string,
  variables: Record<string, unknown> | undefined,
  fetchImpl?: typeof fetch,
): Promise<unknown>;

export function czytajAdapter(sciezka: string): AdapterBramy;

export function wykonaj(opcje?: {
  env?: Srodowisko;
  fetchImpl?: typeof fetch;
  adapter?: AdapterBramy;
  wypisz?: (tekst: string) => void;
}): Promise<{ viewerId: string; werdykt: WerdyktBramy | null }>;
