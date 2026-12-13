export function uruchomNode(args: string[], opcje?: { cwd?: string }): Promise<{ kod: number }>;
export function polecenia(korzen?: string): Array<{ nazwa: string; args: string[] }>;
export function sprawdzWszystko(
  korzen?: string,
  opcje?: {
    uruchom?: (args: string[], opcje?: { cwd?: string }) => Promise<{ kod: number }>;
    wypisz?: (tekst: string) => void;
  },
): Promise<{ kod: number; wyniki: Array<{ nazwa: string; kod: number }> }>;
