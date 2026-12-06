/**
 * Warstwa aplikacji: jedyne miejsce, które zna pakiety branżowe.
 * Rdzeń (`registry.ts`, ekrany) dostaje tylko `ExtensionPackageManifest` / `ResolvedExtensions`.
 */

import { hvacrPackage } from '@/packages/hvacr';
import type { ExtensionPackageId, ExtensionPackageManifest } from './types';

const packages: Record<ExtensionPackageId, ExtensionPackageManifest> = {
  hvacr: hvacrPackage,
};

export const knownPackageIds = Object.keys(packages) as ExtensionPackageId[];

export function allPackageManifests(): ExtensionPackageManifest[] {
  return knownPackageIds.map((id) => packages[id]);
}

export function packageManifest(id: ExtensionPackageId): ExtensionPackageManifest | undefined {
  return packages[id];
}
