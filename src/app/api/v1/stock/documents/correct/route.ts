import { revalidatePath } from 'next/cache';
import { stockCorrectionInputSchema, stockCorrectionResultSchema } from '@hvac/api-client';
import { authenticate, databaseError, endpoint, json, preflight, readBody } from '@/lib/api/http';

export function POST(request: Request) {
  return endpoint(request, async () => {
    const { db } = await authenticate(request);
    const body = stockCorrectionInputSchema.parse(await readBody(request));
    const r = await db.rpc('correct_stock_document', {
      p_original_id: body.originalId,
      p_id: body.id,
    });
    databaseError(r.error);
    revalidatePath('/dashboard/stock');
    return json(request, stockCorrectionResultSchema, r.data);
  });
}

export function OPTIONS(request: Request) {
  return preflight(request, ['POST']);
}
