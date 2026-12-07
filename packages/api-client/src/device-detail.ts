import { z } from 'zod';
import { deviceOperationalStatusSchema } from './customer-devices';

const deviceInstallationSchema = z.object({
  id: z.string().uuid(),
  type: z.string(),
  installedOn: z.string().date().nullable(),
});

const deviceLocationSchema = z.object({
  id: z.string().uuid(),
  code: z.string(),
  name: z.string(),
  city: z.string(),
  address: z.string(),
});

const deviceCustomerSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
});

export const deviceFgasSchema = z.object({
  refrigerant: z.string(),
  chargeKg: z.coerce.number(),
  gwp: z.coerce.number().int().nonnegative(),
  tCo2e: z.coerce.number(),
  hermetic: z.boolean(),
  leakDetection: z.boolean(),
  intervalMonths: z.number().int().positive().nullable(),
  nextDue: z.string().date().nullable(),
  croApplicable: z.boolean(),
  croReason: z.string(),
  leakCheckApplies: z.boolean(),
  updatedAt: z.string().datetime().nullable(),
});

export const deviceDetailSchema = z.object({
  id: z.string().uuid(),
  number: z.number().int().positive().nullable(),
  code: z.string().nullable(),
  manufacturer: z.string(),
  model: z.string(),
  serialNumber: z.string(),
  status: deviceOperationalStatusSchema,
  statusLabel: z.string(),
  warrantyUntil: z.string().date().nullable(),
  installedOn: z.union([z.string().date(), z.null()]),
  installation: deviceInstallationSchema,
  location: deviceLocationSchema,
  customer: deviceCustomerSchema,
  fgas: deviceFgasSchema.nullable(),
});

export type DeviceDetail = z.infer<typeof deviceDetailSchema>;
export type DeviceFgas = z.infer<typeof deviceFgasSchema>;