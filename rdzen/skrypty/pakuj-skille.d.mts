export function sumaCrc32(dane: Buffer): number;
export function nazwaSkilla(nazwa: string): string;
export function zbudujZip(wpisy: Array<{ nazwa: string; dane: Buffer; katalog?: boolean }>): Buffer;
export function listaWpisow(zip: Buffer): string[];
export function czytajWpis(zip: Buffer, nazwa: string): Buffer;
export function pakujKatalog(katalog: string, nazwaFolderu: string): Buffer;
export function nazwyZAdaptera(adapter: { skille_fazy_czatu?: unknown }): string[];
export function pakujSkille(opcje?: {
  korzen?: string;
  nazwy?: string[];
  katalogZrodel?: string;
  katalogWyjsciowy?: string;
}): string[];
