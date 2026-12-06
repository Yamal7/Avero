import { describe, expect, it } from 'vitest';
import {
  orgPackagesSchema,
  resolvedExtensionsSchema,
  setOrgPackageSchema,
} from '@hvac/api-client';
import {
  allPackageManifests,
  dictionaryTerm,
  hasRule,
  packageEnabled,
  resolveExtensions,
} from '@/lib/extensions';

describe('M0.5 extension registry', () => {
  const manifests = allPackageManifests();

  it('registers HVACR without core importing package internals beyond catalog', () => {
    expect(manifests.map((m) => m.id)).toEqual(['hvacr']);
    expect(manifests[0]?.sections.some((s) => s.id === 'hvacr.device.fgas')).toBe(true);
    expect(manifests[0]?.rules.some((r) => r.code === 'hvacr.gwp_fresh_gt_2500')).toBe(true);
  });

  it('hides package contributions when disabled', () => {
    const off = resolveExtensions(manifests, []);
    expect(packageEnabled(off, 'hvacr')).toBe(false);
    expect(off.sections).toHaveLength(0);
    expect(off.rules).toHaveLength(0);
    expect(Object.keys(off.dictionary)).toHaveLength(0);
    expect(hasRule(off, 'hvacr.gwp_fresh_gt_2500')).toBe(false);
    expect(dictionaryTerm(off, 'vehicle', 'Pojazd')).toBe('Pojazd');
  });

  it('exposes F-gaz points when HVACR is enabled', () => {
    const on = resolveExtensions(manifests, ['hvacr']);
    expect(packageEnabled(on, 'hvacr')).toBe(true);
    expect(on.sections.map((s) => s.id)).toContain('hvacr.device.fgas');
    expect(on.sections.map((s) => s.id)).toContain('hvacr.stock.refrigerant');
    expect(on.columns.map((c) => c.id)).toContain('hvacr.objects.tco2e');
    expect(hasRule(on, 'hvacr.gwp_fresh_gt_2500')).toBe(true);
    expect(hasRule(on, 'hvacr.leak_check_interval')).toBe(true);
    expect(dictionaryTerm(on, 'refrigerant', 'czynnik')).toBe('Czynnik');
    expect(dictionaryTerm(on, 'vehicles', 'Busy')).toBe('Pojazdy');
    expect(on.widgets.some((w) => w.id === 'hvacr.widget.fgas_report')).toBe(true);
  });

  it('restores the same contributions after disable then enable', () => {
    const first = resolveExtensions(manifests, ['hvacr']);
    const hidden = resolveExtensions(manifests, []);
    const again = resolveExtensions(manifests, ['hvacr']);
    expect(hidden.sections).toHaveLength(0);
    expect(again.sections).toEqual(first.sections);
    expect(again.rules).toEqual(first.rules);
    expect(again.dictionary).toEqual(first.dictionary);
  });

  it('covers all extension point kinds from LAYERS.md', () => {
    const on = resolveExtensions(manifests, ['hvacr']);
    expect(on.recordTypes.length).toBeGreaterThan(0);
    expect(on.sections.length).toBeGreaterThan(0);
    expect(on.columns.length).toBeGreaterThan(0);
    expect(on.rules.length).toBeGreaterThan(0);
    expect(on.templates.length).toBeGreaterThan(0);
    expect(on.widgets.length).toBeGreaterThan(0);
    expect(Object.keys(on.dictionary).length).toBeGreaterThan(0);
    expect(on.permissions.length).toBeGreaterThan(0);
  });
});

describe('M0.5 extension API schemas', () => {
  it('requires confirm to disable a package', () => {
    expect(setOrgPackageSchema.safeParse({ packageId: 'hvacr', enabled: false }).success).toBe(false);
    expect(setOrgPackageSchema.parse({ packageId: 'hvacr', enabled: false, confirm: true })).toEqual({
      packageId: 'hvacr',
      enabled: false,
      confirm: true,
    });
    expect(setOrgPackageSchema.parse({ packageId: 'hvacr', enabled: true })).toEqual({
      packageId: 'hvacr',
      enabled: true,
    });
  });

  it('parses package list and resolved extensions payload', () => {
    const packages = orgPackagesSchema.parse([
      {
        packageId: 'hvacr',
        name: 'HVACR',
        version: '0.1.0',
        enabled: true,
        legalObligations: true,
        legalConfirmRequired: true,
        enabledAt: '2026-12-06T10:00:00+00:00',
        disabledAt: null,
      },
    ]);
    expect(packages[0]?.packageId).toBe('hvacr');
    const resolved = resolveExtensions(allPackageManifests(), ['hvacr']);
    expect(
      resolvedExtensionsSchema.parse({
        packages,
        sections: resolved.sections,
        columns: resolved.columns,
        rules: resolved.rules,
        widgets: resolved.widgets,
        dictionary: resolved.dictionary,
        recordTypeIds: resolved.recordTypes.map((t) => t.id),
        templateIds: resolved.templates.map((t) => t.id),
        permissionIds: resolved.permissions.map((p) => p.id),
      }).rules[0]?.code,
    ).toMatch(/^hvacr\./);
  });
});
