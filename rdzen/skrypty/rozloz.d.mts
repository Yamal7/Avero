export type WpisManifestu = {
  tryb: 'dosłowna' | 'podstawienie';
  zrodlo?: string;
  cel?: string;
  sciezka?: string;
};

export type Manifest = {
  podstawienia: Record<string, string>;
  pliki: WpisManifestu[];
};

export function czytajManifest(korzen?: string): Manifest;
export function komentarzGeneracji(zrodlo: string): string;
export function dolaczKomentarz(tresc: string, zrodlo: string): string;
export function podstaw(tresc: string, adapter: object, mapa?: Record<string, string>): string;
export function przygotuj(korzen?: string, opcje?: { adapter?: object; manifest?: Manifest }): Array<{
  wpis: WpisManifestu;
  cel: string;
  tresc: string;
}>;
export function porownaj(korzen?: string, opcje?: { adapter?: object; manifest?: Manifest }): string[];
export function zapisz(korzen?: string, opcje?: { adapter?: object; manifest?: Manifest }): string[];
