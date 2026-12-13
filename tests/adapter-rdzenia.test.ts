import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const czytaj = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
type Komorka = { narzedzie: string; tryb: string; model: string | null; rodzina: string };
type Rola = Record<string, Komorka | 'czeka'>;
type Adapter = {
  wlasciciel: { imie: string; github: string; linear_id: string };
  aktor_aplikacji: { linear_id: string | null };
  zespol_linear: { klucz: string; id: string };
  role_modele: Record<string, Rola> & { recenzent_kodu_ci: Record<string, Rola> };
  zakazane_w_rdzeniu: string[];
  polecenia_weryfikacji: Record<string, string>;
  pula_cursora: string[];
  skille_fazy_czatu: string[];
  [k: string]: unknown;
};
const adapter = JSON.parse(czytaj('docs/adapter-rdzenia.json')) as Adapter;
const POZIOMY = ['niska', 'srednia', 'wysoka'];

describe('adapter rdzenia', () => {
  it('ma wszystkie klucze z §2 procedury i z T1', () => {
    for (const k of [
      'wlasciciel', 'zespol_linear', 'katalog_planow', 'galaz_planowania_prefiks', 'galaz_zadania_prefiks',
      'katalog_skilli', 'katalog_etapow', 'plik_promptu_wykonawcy', 'menedzer_pakietow', 'polecenia_weryfikacji',
      'limit_rund_planu', 'limit_czasu_etapu', 'limit_czasu_recenzji', 'etykieta_sciezki_prefiks',
      'limit_rownoleglych_zadan', 'role_modele', 'trudnosc_domyslna', 'pula_cursora', 'zakazane_w_rdzeniu',
      'skille_fazy_czatu', 'wersja_rdzenia',
    ]) {
      expect(adapter, k).toHaveProperty(k);
    }
    expect(adapter.wlasciciel).toMatchObject({ imie: 'Pascal', github: 'Yamal7' });
    expect(adapter.zespol_linear.klucz).toBe('KRA');
    expect(adapter.galaz_zadania_prefiks).toBe('kra-');
    expect(adapter.menedzer_pakietow).toBe('pnpm');
    expect(adapter.trudnosc_domyslna).toBe('srednia');
    expect(adapter.limit_czasu_recenzji).toBeGreaterThan(0);
    expect(adapter.skille_fazy_czatu).toContain('przygotuj-brief');
  });

  it('identyfikatory Linear właściciela i zespołu to niepuste UUID', () => {
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    expect(adapter.wlasciciel.linear_id).toMatch(uuid);
    expect(adapter.zespol_linear.id).toMatch(uuid);
  });

  it('aktor aplikacji jest pusty do potwierdzenia w etapie 2', () => {
    // Po etapie 2 wstaw tu UUID z viewer.id i zaktualizuj asercję. Do tego czasu null → nierozstrzygalny.
    expect(adapter.aktor_aplikacji).toEqual({ linear_id: null });
  });

  it('role_modele: każda rola ma trzy poziomy trudności', () => {
    const role = adapter.role_modele;
    for (const r of ['planista', 'wykonawca', 'wykonawca_fallback', 'wykonawca_cursor', 'recenzent_briefu', 'recenzent_planu', 'recenzent_sesji_cursor']) {
      expect(Object.keys(role[r]).sort(), r).toEqual([...POZIOMY].sort());
    }
    for (const rodzina of ['claude', 'grok', 'composer']) {
      expect(Object.keys(role.recenzent_kodu_ci[rodzina]).sort(), rodzina).toEqual([...POZIOMY].sort());
    }
    expect(role.wykonawca_fallback.wysoka).toBe('czeka');
    expect((role.wykonawca.wysoka as Komorka).model).toBe('opus');
  });

  it('komórki role_modele mają narzedzie, tryb, model, rodzina', () => {
    const sprawdz = (nazwa: string, k: Komorka | 'czeka') => {
      if (k === 'czeka') return;
      expect(['claude-code', 'cursor-cli'], nazwa).toContain(k.narzedzie);
      expect(['wykonanie', 'tylko-odczyt'], nazwa).toContain(k.tryb);
      expect(k.rodzina, nazwa).toBeTruthy();
      if (nazwa.startsWith('wykonawca_fallback')) expect(k.model === null || typeof k.model === 'string', nazwa).toBe(true);
      else expect(typeof k.model, nazwa).toBe('string');
    };
    for (const [r, def] of Object.entries(adapter.role_modele)) {
      if (r === 'recenzent_kodu_ci') {
        for (const [rod, m] of Object.entries(def as Record<string, Rola>))
          for (const [p, k] of Object.entries(m)) sprawdz(`${r}.${rod}.${p}`, k);
      } else {
        for (const [p, k] of Object.entries(def as Rola)) sprawdz(`${r}.${p}`, k);
      }
    }
  });

  it('zakazane_w_rdzeniu ma co najmniej 8 słów', () => {
    expect(adapter.zakazane_w_rdzeniu.length).toBeGreaterThanOrEqual(8);
    for (const s of ['Avero', 'HVACR', 'KRA-', 'Kranz', 'Stachu', 'Ziutek', 'Pascal', 'Yamal7']) {
      expect(adapter.zakazane_w_rdzeniu).toContain(s);
    }
  });

  it('polecenia_weryfikacji mają trzy polecenia', () => {
    expect(Object.keys(adapter.polecenia_weryfikacji).sort()).toEqual(['instalacja', 'pelna', 'szybka']);
  });

  it('limit_rownoleglych_zadan to 2 albo 3', () => {
    expect([2, 3]).toContain(adapter.limit_rownoleglych_zadan);
  });

  it('pula_cursora zawiera grok-4.7 i composer-2.5', () => {
    expect(adapter.pula_cursora).toEqual(expect.arrayContaining(['grok-4.7', 'composer-2.5']));
  });

  it('AGENTS.md i §2 procedury linkują do pliku adaptera', () => {
    expect(czytaj('AGENTS.md')).toContain('docs/adapter-rdzenia.json');
    expect(czytaj('docs/procedury/proces-planowania.md')).toContain('docs/adapter-rdzenia.json');
  });
});
