/** Logika F-gaz / CRO (P:HVACR) — wspólna dla UI i testów Vitest; progi wg DECISIONS / (UE) 2024/573. */

export const NATURAL_REFRIGERANTS = ['R290', 'R600A', 'R744', 'R717'] as const;

export function normalizeRefrigerantCode(raw: string): string {
  const t = raw.trim().toUpperCase().replace(/\s+/g, '');
  if (!t) return '';
  return t.startsWith('R') ? t : `R${t}`;
}

export function isNaturalRefrigerant(raw: string): boolean {
  return (NATURAL_REFRIGERANTS as readonly string[]).includes(normalizeRefrigerantCode(raw));
}

export function tCo2eKg(chargeKg: number, gwp: number): number {
  if (!Number.isFinite(chargeKg) || !Number.isFinite(gwp) || chargeKg <= 0 || gwp <= 0) return 0;
  return Math.round((chargeKg * gwp) / 1000 * 10_000) / 10_000;
}

/** Częstotliwość kontroli szczelności w miesiącach; null = nie dotyczy. */
export function leakCheckIntervalMonths(
  tCo2e: number,
  opts: { natural?: boolean; leakDetection?: boolean } = {},
): number | null {
  if (opts.natural || tCo2e < 5) return null;
  let base: number;
  if (tCo2e < 50) base = 12;
  else if (tCo2e < 500) base = 6;
  else base = 3;
  if (opts.leakDetection) base *= 2;
  return base;
}

export function leakCheckIntervalForRefrigerant(
  chargeKg: number,
  gwp: number,
  refrigerant: string,
  leakDetection = false,
): number | null {
  const natural = isNaturalRefrigerant(refrigerant);
  const t = tCo2eKg(chargeKg, gwp);
  return leakCheckIntervalMonths(t, { natural, leakDetection });
}

export function installationIsHeatPump(installationType: string): boolean {
  const t = installationType.trim().toLowerCase();
  return /pomp|ciepł/.test(t);
}

export type CroEval = { applicable: boolean; reason: string };

export function evaluateCro(
  chargeKg: number,
  gwp: number,
  refrigerant: string,
  hermetic: boolean,
  installationType: string,
): CroEval {
  if (isNaturalRefrigerant(refrigerant)) {
    return { applicable: false, reason: 'Czynnik naturalny — rejestracja w CRO nie dotyczy.' };
  }
  const heatPump = installationIsHeatPump(installationType);
  if (!heatPump) {
    return {
      applicable: false,
      reason: 'CRO dotyczy głównie pomp ciepła — dla tej instalacji nie wymaga rejestracji.',
    };
  }
  const t = tCo2eKg(chargeKg, gwp);
  const threshold = hermetic ? 10 : 5;
  if (t < threshold) {
    return {
      applicable: false,
      reason: hermetic
        ? `Poniżej ${threshold} t CO₂e dla monobloku hermetycznego — CRO nie dotyczy.`
        : `Poniżej ${threshold} t CO₂e dla pompy split — CRO nie dotyczy.`,
    };
  }
  return {
    applicable: true,
    reason: `Ładunek ≥ ${threshold} t CO₂e — wymagana rejestracja w Centralnym Rejestrze Operatorów.`,
  };
}

export function formatLeakCheckLabel(intervalMonths: number | null | undefined): string {
  if (intervalMonths == null) return 'Kontrola szczelności: nie dotyczy';
  return `co ${intervalMonths} mies.`;
}

/** Serwis: świeży GWP > 2500 zabroniony; regenerowany dozwolony do 2029-12-31 włącznie. */
export function gwpServiceAllowed(
  gwp: number | null | undefined,
  grade: 'fresh' | 'reclaimed' | '' | undefined,
  asOf: string | Date = new Date(),
): boolean {
  if (gwp == null || gwp <= 2500) return true;
  const resolved = grade === 'reclaimed' ? 'reclaimed' : 'fresh';
  if (resolved !== 'reclaimed') return false;
  const iso =
    typeof asOf === 'string'
      ? asOf.slice(0, 10)
      : new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit' }).format(asOf);
  return iso <= '2029-12-31';
}