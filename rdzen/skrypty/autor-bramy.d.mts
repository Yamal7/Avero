export type WerdyktBramy = 'wlasciciel' | 'inny' | 'nierozstrzygalny';

export type WpisHistorii = {
  id?: string;
  createdAt?: string;
  actor?: { id?: string | null } | null;
  botActor?: { id?: string | null } | null;
  addedLabels?: Array<{ id?: string; name?: string } | null> | null;
};

export type AdapterBramy = {
  wlasciciel?: { linear_id?: string | null };
  aktor_aplikacji?: { linear_id?: string | null };
};

export function wpisDodajeEtykiete(wpis: WpisHistorii | null | undefined, etykieta: string): boolean;

export function autorBramy(
  historia: readonly (WpisHistorii | null)[] | null | undefined,
  etykieta: string,
  adapter: AdapterBramy | null | undefined,
): WerdyktBramy;
