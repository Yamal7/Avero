export const ROOT: string;
export const ADAPTER_REL: string;
export const PLACEHOLDER_MODELU: string;

export type Adapter = {
  galaz_zadania_prefiks: string;
  menedzer_pakietow: string;
  plik_promptu_wykonawcy: string;
  zespol_linear: { klucz: string };
  polecenia_weryfikacji: { instalacja: string; szybka: string; pelna: string };
  zakazane_w_rdzeniu: string[];
};

export type WyjsciaAdaptera = {
  branch_prefix: string;
  branch_name_template: string;
  menedzer_pakietow: string;
  instalacja: string;
  plik_promptu: string;
  prompt: string;
};

export function loadAdapter(sciezka?: string): Adapter;
export function wartosc(adapter: object, klucz: string): unknown;
export function wyjsciaAdaptera(adapter: object, opcje?: { korzen?: string; model?: string }): WyjsciaAdaptera;
export function formatGithubOutput(wyjscia: Record<string, string>): string;
