import { describe, expect, it } from 'vitest';
import {
  evaluateCro,
  gwpServiceAllowed,
  isNaturalRefrigerant,
  leakCheckIntervalForRefrigerant,
  leakCheckIntervalMonths,
  tCo2eKg,
} from '@/lib/hvacr/fgas';

describe('t CO₂e', () => {
  it('liczy ładunek × GWP / 1000', () => {
    expect(tCo2eKg(12.5, 3920)).toBe(49);
    expect(tCo2eKg(1.5, 675)).toBeCloseTo(1.0125, 4);
  });
});

describe('czynniki naturalne', () => {
  it('rozpoznaje R290, R600a, R744, R717', () => {
    expect(isNaturalRefrigerant('R290')).toBe(true);
    expect(isNaturalRefrigerant('r600a')).toBe(true);
    expect(isNaturalRefrigerant('R744')).toBe(true);
    expect(isNaturalRefrigerant('R717')).toBe(true);
    expect(isNaturalRefrigerant('R32')).toBe(false);
    expect(isNaturalRefrigerant('R404A')).toBe(false);
  });

  it('naturalny → brak interwału kontroli', () => {
    expect(leakCheckIntervalForRefrigerant(20, 3000, 'R290', false)).toBe(null);
  });
});

describe('progi kontroli szczelności (UE 2024/573)', () => {
  it('granice 4,99 / 5 / 50 / 500 t', () => {
    expect(leakCheckIntervalMonths(4.99, { natural: false })).toBe(null);
    expect(leakCheckIntervalMonths(5, { natural: false })).toBe(12);
    expect(leakCheckIntervalMonths(49.999, { natural: false })).toBe(12);
    expect(leakCheckIntervalMonths(50, { natural: false })).toBe(6);
    expect(leakCheckIntervalMonths(499.99, { natural: false })).toBe(6);
    expect(leakCheckIntervalMonths(500, { natural: false })).toBe(3);
  });

  it('wykrywanie wycieków podwaja okres (rzadsza kontrola)', () => {
    expect(leakCheckIntervalMonths(10, { natural: false, leakDetection: true })).toBe(24);
    expect(leakCheckIntervalMonths(100, { natural: false, leakDetection: true })).toBe(12);
  });
});

describe('CRO', () => {
  it('pompa split od 5 t CO₂e', () => {
    const below = evaluateCro(1.4, 675, 'R32', false, 'Pompa ciepła');
    expect(below.applicable).toBe(false);
    const at = evaluateCro(7.5, 675, 'R32', false, 'Pompa ciepła');
    expect(at.applicable).toBe(true);
  });

  it('monoblok hermetyczny od 10 t CO₂e', () => {
    const below = evaluateCro(9.9, 675, 'R32', true, 'Pompa ciepła');
    expect(below.applicable).toBe(false);
    const at = evaluateCro(15, 675, 'R32', true, 'Pompa ciepła');
    expect(at.applicable).toBe(true);
  });
});

describe('GWP w serwisie (M1.4)', () => {
  it('blokuje świeży GWP > 2500', () => {
    expect(gwpServiceAllowed(2500, 'fresh', '2026-06-01')).toBe(true);
    expect(gwpServiceAllowed(2501, 'fresh', '2026-06-01')).toBe(false);
    expect(gwpServiceAllowed(3922, '', '2026-06-01')).toBe(false);
  });

  it('regenerowany GWP > 2500 do 2029 włącznie', () => {
    expect(gwpServiceAllowed(3922, 'reclaimed', '2029-12-31')).toBe(true);
    expect(gwpServiceAllowed(3922, 'reclaimed', '2030-01-01')).toBe(false);
  });
});