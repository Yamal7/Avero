export function wezlyNode(tresc: string): string[];
export function odwolaniaPlikow(tresc: string): string[];
export function sprawdzTresc(
  tresc: string,
  korzen?: string,
  opcje?: { adapter?: object },
): { kod: number; braki: string[] };
export function sprawdz(korzen?: string): { kod: number; braki: string[]; ostrzezenia: string[] };
