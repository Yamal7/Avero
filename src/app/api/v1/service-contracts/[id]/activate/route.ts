import { revalidatePath } from 'next/cache';
import { serviceContractActivatedSchema } from '@hvac/api-client';
import { ApiFault, authenticate, databaseError, endpoint, json, preflight, readBody } from '@/lib/api/http';
import { z } from 'zod';

const bodySchema = z.object({ version: z.number().int().min(0).max(2147483646) }).strict();
const idSchema = z.string().uuid();

export function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return endpoint(request, async () => {
    const { db, role } = await authenticate(request);
    if (!['admin', 'office'].includes(role)) throw new ApiFault(403, 'ACCESS_DENIED', 'Aktywacja umowy wymaga uprawnień administratora lub biura.');
    const id = idSchema.parse((await context.params).id);
    const body = bodySchema.parse(await readBody(request));
    const result = await db.rpc('activate_service_contract', { p_id: id, p_version: body.version });
    databaseError(result.error);
    revalidatePath('/dashboard', 'layout');
    revalidatePath('/portal', 'layout');
    return json(request, serviceContractActivatedSchema, { apiVersion: '1', ...result.data });
  });
}

export function OPTIONS(request: Request) {
  return preflight(request, ['POST']);
}
