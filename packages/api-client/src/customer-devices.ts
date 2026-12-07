import { z } from 'zod';
import { objectKinds } from './collections';

const search = z.string().trim().max(200).default('');
const page = z.coerce.number().int().min(1).max(100000).default(1);

export const deviceOperationalStatusSchema = z.enum(['ok', 'fault', 'off']);
export const deviceOperationalStatuses = {
  ok: 'Sprawne',
  fault: 'Awaria',
  off: 'Wyłączone',
} as const;

export const customerDeviceDirectoryQuerySchema = z
  .object({
    search: search,
    status: z.enum(['all', 'ok', 'fault', 'off']).default('all'),
    type: z.string().trim().max(80).default(''),
    page,
  })
  .strict();

export const customerDeviceDirectoryItemSchema = z.object({
  id: z.string().uuid(),
  number: z.string(),
  manufacturer: z.string(),
  model: z.string(),
  serialNumber: z.string(),
  status: deviceOperationalStatusSchema,
  installationId: z.string().uuid(),
  installationType: z.string(),
  locationId: z.string().uuid(),
  locationCode: z.string(),
  locationName: z.string(),
  locationCity: z.string(),
  group: z.string().uuid(),
});

export const customerDeviceDirectorySchema = z.object({
  total: z.number().int().nonnegative(),
  groups: z.array(
    z.object({
      key: z.string().uuid(),
      label: z.string(),
      count: z.number().int().nonnegative(),
    }),
  ),
  items: z.array(customerDeviceDirectoryItemSchema),
  types: z.array(
    z.object({
      type: z.string(),
      count: z.number().int().nonnegative(),
    }),
  ),
});

export const customerLocationRowSchema = z.object({
  id: z.string().uuid(),
  number: z.number().int().positive(),
  code: z.string(),
  name: z.string(),
  kind: z.enum(objectKinds),
  address: z.string(),
  city: z.string(),
  postalCode: z.string().nullable(),
  installationCount: z.number().int().nonnegative(),
  deviceCount: z.number().int().nonnegative(),
  archivedAt: z.string().nullable(),
});

export const customerLocationListSchema = z.object({
  total: z.number().int().nonnegative(),
  items: z.array(customerLocationRowSchema),
});

export const customerContractExpiringSchema = z
  .object({
    id: z.string().uuid(),
    code: z.string(),
    title: z.string(),
    endsOn: z.string().date(),
    daysRemaining: z.number().int().nonnegative(),
  })
  .nullable();

export type CustomerDeviceDirectory = z.infer<typeof customerDeviceDirectorySchema>;
export type CustomerDeviceDirectoryItem = z.infer<typeof customerDeviceDirectoryItemSchema>;
export type CustomerLocationRow = z.infer<typeof customerLocationRowSchema>;