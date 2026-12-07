import { revalidatePath } from 'next/cache';
import {
  serviceContractListSchema,
  serviceContractQuerySchema,
  serviceContractSaveSchema,
  serviceContractSavedSchema,
} from '@hvac/api-client';
import { ApiFault, authenticate, databaseError, endpoint, json, preflight, readBody } from '@/lib/api/http';

export function GET(request: Request) {
  return endpoint(request, async () => {
    const { db, role } = await authenticate(request);
    if (!['admin', 'office'].includes(role)) throw new ApiFault(403, 'ACCESS_DENIED', 'Umowy są dostępne dla administratora i biura.');
    const input = serviceContractQuerySchema.parse(Object.fromEntries(new URL(request.url).searchParams));
    const result = await db.rpc('list_service_contracts', { p_search: input.search, p_status: input.status, p_page: input.page });
    databaseError(result.error);
    return json(request, serviceContractListSchema, { ...result.data, apiVersion: '1', page: input.page, pageSize: 25 });
  });
}

export function POST(request: Request) {
  return endpoint(request, async () => {
    const { db, role } = await authenticate(request);
    if (!['admin', 'office'].includes(role)) throw new ApiFault(403, 'ACCESS_DENIED', 'Zmiana umów wymaga uprawnień administratora lub biura.');
    const input = serviceContractSaveSchema.parse(await readBody(request));
    const { id, version, ...item } = input;
    const result = await db.rpc('save_service_contract', { p_id: id, p_item: item, p_version: version });
    databaseError(result.error);
    if (result.data !== id) throw new ApiFault(502, 'INVALID_RESPONSE', 'Nie udało się potwierdzić zapisu umowy.');
    revalidatePath('/dashboard', 'layout');
    return json(request, serviceContractSavedSchema, { apiVersion: '1', contractId: result.data }, version === null ? 201 : 200);
  });
}

export function OPTIONS(request: Request) {
  return preflight(request, ['GET', 'POST']);
}
