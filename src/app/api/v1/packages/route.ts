import {
  orgPackagesSchema,
  resolvedExtensionsSchema,
  setOrgPackageSchema,
} from '@hvac/api-client';
import { ApiFault, authenticate, databaseError, endpoint, json, preflight, readBody } from '@/lib/api/http';
import { allPackageManifests, resolveExtensions } from '@/lib/extensions';
import type { ExtensionPackageId } from '@/lib/extensions';

export const dynamic = 'force-dynamic';

function toDto(list: unknown) {
  const rows = orgPackagesSchema.parse(
    (Array.isArray(list) ? list : []).map((row: {
      packageId: string;
      enabled: boolean;
      legalConfirmRequired?: boolean;
      enabledAt?: string | null;
      disabledAt?: string | null;
    }) => {
      const manifest = allPackageManifests().find((m) => m.id === row.packageId);
      return {
        packageId: row.packageId,
        name: manifest?.name ?? row.packageId,
        version: manifest?.version ?? '0.0.0',
        enabled: row.enabled,
        legalObligations: manifest?.legalObligations ?? false,
        legalConfirmRequired: Boolean(row.legalConfirmRequired),
        enabledAt: row.enabledAt ?? null,
        disabledAt: row.disabledAt ?? null,
      };
    }),
  );
  return rows;
}

export function GET(request: Request) {
  return endpoint(request, async () => {
    const { db, role } = await authenticate(request);
    if (!['admin', 'office', 'technician'].includes(role)) {
      throw new ApiFault(403, 'ACCESS_DENIED', 'Brak dostępu do listy pakietów.');
    }
    const url = new URL(request.url);
    const view = url.searchParams.get('view') ?? 'packages';
    if (view !== 'packages' && view !== 'extensions') {
      throw new ApiFault(400, 'INVALID_INPUT', 'Nieobsługiwany widok pakietów.');
    }
    for (const key of url.searchParams.keys()) {
      if (key !== 'view') throw new ApiFault(400, 'INVALID_INPUT', 'Nieobsługiwane parametry zapytania.');
    }
    const r = await db.rpc('list_org_packages');
    databaseError(r.error);
    const packages = toDto(r.data);
    if (view === 'extensions') {
      const enabled = packages.filter((p) => p.enabled).map((p) => p.packageId as ExtensionPackageId);
      const resolved = resolveExtensions(allPackageManifests(), enabled);
      return json(request, resolvedExtensionsSchema, {
        packages,
        sections: resolved.sections,
        columns: resolved.columns,
        rules: resolved.rules,
        widgets: resolved.widgets,
        dictionary: resolved.dictionary,
        recordTypeIds: resolved.recordTypes.map((t) => t.id),
        templateIds: resolved.templates.map((t) => t.id),
        permissionIds: resolved.permissions.map((p) => p.id),
      });
    }
    return json(request, orgPackagesSchema, packages);
  });
}

export function PUT(request: Request) {
  return endpoint(request, async () => {
    const { db, role } = await authenticate(request);
    if (role !== 'admin') {
      throw new ApiFault(403, 'ACCESS_DENIED', 'Pakiety może zmieniać tylko administrator.');
    }
    if ([...new URL(request.url).searchParams.keys()].length) {
      throw new ApiFault(400, 'INVALID_INPUT', 'Nieobsługiwane parametry zapytania.');
    }
    const input = setOrgPackageSchema.parse(await readBody(request, 2048));
    const r = await db.rpc('set_org_package', {
      p_package: input.packageId,
      p_enabled: input.enabled,
      p_confirm: input.confirm ?? false,
    });
    databaseError(r.error);
    return json(request, orgPackagesSchema, toDto(r.data));
  });
}

export function OPTIONS(request: Request) {
  return preflight(request, ['GET', 'PUT']);
}
