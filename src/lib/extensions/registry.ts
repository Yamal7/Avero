/** M0.5: rejestr punktów rozszerzeń. Rdzeń składa wynik z manifestów — bez importu pakietów. */

import {
  emptyResolvedExtensions,
  type ExtensionPackageId,
  type ExtensionPackageManifest,
  type ResolvedExtensions,
} from './types';

export function resolveExtensions(
  manifests: readonly ExtensionPackageManifest[],
  enabledIds: readonly ExtensionPackageId[],
): ResolvedExtensions {
  const enabled = new Set(enabledIds);
  const packages = manifests.map((m) => ({
    id: m.id,
    name: m.name,
    version: m.version,
    enabled: enabled.has(m.id),
    legalObligations: m.legalObligations,
  }));

  const active = manifests.filter((m) => enabled.has(m.id));
  if (!active.length) return emptyResolvedExtensions(packages);

  const dictionary: Record<string, string> = {};
  for (const m of active) {
    for (const entry of m.dictionary) dictionary[entry.key] = entry.term;
  }

  return {
    packages,
    recordTypes: active.flatMap((m) => [...m.recordTypes]),
    sections: active.flatMap((m) => [...m.sections]),
    columns: active.flatMap((m) => [...m.columns]),
    rules: active.flatMap((m) => [...m.rules]),
    templates: active.flatMap((m) => [...m.templates]),
    widgets: active.flatMap((m) => [...m.widgets]),
    dictionary,
    permissions: active.flatMap((m) => [...m.permissions]),
  };
}

export function hasRule(resolved: ResolvedExtensions, code: string): boolean {
  return resolved.rules.some((r) => r.code === code);
}

export function dictionaryTerm(resolved: ResolvedExtensions, key: string, fallback: string): string {
  return resolved.dictionary[key] ?? fallback;
}

export function packageEnabled(resolved: ResolvedExtensions, id: ExtensionPackageId): boolean {
  return resolved.packages.some((p) => p.id === id && p.enabled);
}
