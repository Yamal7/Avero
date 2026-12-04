import { serviceContractDetailSchema } from '@hvac/api-client';
import { ApiFault, authenticate, databaseError, endpoint, json, preflight } from '@/lib/api/http';
import { z } from 'zod';

const idSchema = z.string().uuid();

export function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  return endpoint(request, async () => {
    const { db, role } = await authenticate(request);
    if (!['admin', 'office'].includes(role)) throw new ApiFault(403, 'ACCESS_DENIED', 'Umowy są dostępne dla administratora i biura.');
    const id = idSchema.parse((await context.params).id);
    const result = await db.rpc('get_service_contract', { p_id: id });
    databaseError(result.error);
    return json(request, serviceContractDetailSchema, { ...result.data, apiVersion: '1' });
  });
}

export function OPTIONS(request: Request) {
  return preflight(request, ['GET']);
}
