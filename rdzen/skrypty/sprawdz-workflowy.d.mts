export const ACTIONLINT_WERSJA: string;
export const ACTIONLINT_SUMY: Record<string, string>;

export function trojkaPlatformy(platforma?: string, architektura?: string): string;
export function sumaSha256(bufor: Buffer): string;
export function urlActionlint(wersja: string, trojka: string): string;
export function pobierzActionlint(opcje?: {
  wersja?: string;
  sumy?: Record<string, string>;
  platforma?: string;
  architektura?: string;
  katalog?: string;
  fetchImpl?: (url: string, init?: { headers?: Record<string, string> }) => Promise<{
    ok: boolean;
    status?: number;
    arrayBuffer: () => Promise<ArrayBuffer>;
  }>;
  wypakuj?: (bufor: Buffer, katalog: string) => Promise<string>;
}): Promise<string>;
export function workflowyManifestu(korzen?: string): { istniejace: string[]; ostrzezenia: string[] };
export function sprawdzWorkflowy(
  korzen?: string,
  opcje?: {
    zapewnijActionlint?: () => Promise<string>;
    uruchom?: (bin: string, pliki: string[]) => Promise<{ kod: number; wyjscie: string }>;
  },
): Promise<{ kod: number; ostrzezenia: string[]; bledy: string[] }>;
