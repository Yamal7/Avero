/** Ładowanie aktywnych pakietów organizacji (RPC) i złożenie rejestru. */

import { z } from 'zod';
import type { SupabaseClient } from '@supabase/supabase-js';
import { allPackageManifests } from './catalog';
import { resolveExtensions } from './registry';
import type { ExtensionPackageId, ResolvedExtensions } from './types';

const orgPackageRowSchema = z.object({
  packageId: z.enum(['hvacr']),
  enabled: z.boolean(),
  legalConfirmRequired: z.boolean(),
}).strict();

const orgPackagesSchema = z.array(orgPackageRowSchema).max(20);

export async function extensionsForOrg(db: SupabaseClient): Promise<ResolvedExtensions> {
  const r = await db.rpc('list_org_packages');
  if (r.error) throw r.error;
  const rows = orgPackagesSchema.parse(r.data ?? []);
  const enabled = rows.filter((row) => row.enabled).map((row) => row.packageId as ExtensionPackageId);
  return resolveExtensions(allPackageManifests(), enabled);
}

export async function orgPackageEnabled(db: SupabaseClient, id: ExtensionPackageId): Promise<boolean> {
  const resolved = await extensionsForOrg(db);
  return resolved.packages.some((p) => p.id === id && p.enabled);
}
