import { z } from 'zod';
import { decimalToHundredths, hundredthsToDecimal } from './catalog';

export const serviceContractStatusSchema = z.enum(['draft', 'active', 'cancelled', 'expired']);
export const serviceContractStatuses = {
  draft: 'Szkic',
  active: 'Aktywna',
  cancelled: 'Anulowana',
  expired: 'Wygasła',
} as const;

const text = (max: number, min = 0) =>
  z.string().trim().min(min).max(max).refine((value) => !/[\u0000-\u001f\u007f]/.test(value), 'Usuń znaki sterujące.');
const date = z.string().date().refine((value) => value >= '1900-01-01' && value <= '2199-12-31');

const serviceContractObjectSchema = z
  .object({
    customerId: z.string().uuid(),
    title: text(160, 1),
    startsOn: date,
    endsOn: date,
    annualFeeCents: z.number().int().min(0).max(999999999),
    reactionHours: z.number().int().min(1).max(168),
    intervalMonths: z.number().int().min(1).max(120),
    scopeNote: z
      .string()
      .trim()
      .max(4000)
      .refine((value) => !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value))
      .default(''),
    installationIds: z.array(z.string().uuid()).min(1).max(50),
  })
  .strict();

export const serviceContractFieldsSchema = serviceContractObjectSchema.superRefine((value, ctx) => {
  if (value.endsOn < value.startsOn) {
    ctx.addIssue({ code: 'custom', message: 'Data końca nie może być wcześniejsza niż początek.', path: ['endsOn'] });
  }
  if (new Set(value.installationIds).size !== value.installationIds.length) {
    ctx.addIssue({ code: 'custom', message: 'Lista instalacji zawiera duplikaty.', path: ['installationIds'] });
  }
});

export const serviceContractSaveSchema = serviceContractObjectSchema
  .extend({ id: z.string().uuid(), version: z.number().int().min(0).max(2147483646).nullable() })
  .strict()
  .superRefine((value, ctx) => {
    if (value.endsOn < value.startsOn) {
      ctx.addIssue({ code: 'custom', message: 'Data końca nie może być wcześniejsza niż początek.', path: ['endsOn'] });
    }
    if (new Set(value.installationIds).size !== value.installationIds.length) {
      ctx.addIssue({ code: 'custom', message: 'Lista instalacji zawiera duplikaty.', path: ['installationIds'] });
    }
  });

export const serviceContractQuerySchema = z
  .object({
    search: z.string().trim().max(200).default(''),
    status: z.enum(['open', 'draft', 'active', 'cancelled', 'expired', 'all']).default('open'),
    page: z.coerce.number().int().min(1).max(100000).default(1),
    customerId: z.string().uuid().optional(),
  })
  .strict();

export const serviceContractRowSchema = z.object({
  id: z.string().uuid(),
  contractNumber: z.number().int().positive(),
  code: z.string(),
  customerId: z.string().uuid(),
  customerName: z.string(),
  title: z.string(),
  status: serviceContractStatusSchema,
  startsOn: date,
  endsOn: date,
  annualFeeCents: z.number().int().nonnegative(),
  reactionHours: z.number().int().positive(),
  intervalMonths: z.number().int().positive(),
  scopeNote: z.string(),
  version: z.number().int().nonnegative(),
  installationCount: z.number().int().nonnegative(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const serviceContractListSchema = z.object({
  apiVersion: z.literal('1'),
  today: date,
  total: z.number().int().nonnegative(),
  summary: z.object({
    draft: z.number().int().nonnegative(),
    active: z.number().int().nonnegative(),
    expired: z.number().int().nonnegative(),
    cancelled: z.number().int().nonnegative(),
  }),
  items: z.array(serviceContractRowSchema),
  page: z.number().int().positive(),
  pageSize: z.literal(25),
});

export const serviceContractSavedSchema = z.object({ apiVersion: z.literal('1'), contractId: z.string().uuid() });
export const serviceContractActivatedSchema = z.object({
  apiVersion: z.literal('1'),
  contractId: z.string().uuid(),
  status: z.literal('active'),
  plansCreated: z.number().int().nonnegative(),
});
export const serviceContractCancelledSchema = z.object({ apiVersion: z.literal('1'), contractId: z.string().uuid() });

export const serviceContractDetailSchema = z.object({
  apiVersion: z.literal('1'),
  today: date,
  contract: serviceContractRowSchema.omit({ installationCount: true }).extend({
    daysRemaining: z.number().int().nonnegative(),
  }),
  installations: z.array(
    z.object({
      id: z.string().uuid(),
      type: z.string(),
      status: z.string(),
      address: z.string(),
      city: z.string(),
    }),
  ),
  plans: z.array(
    z.object({
      id: z.string().uuid(),
      installationId: z.string().uuid(),
      title: z.string(),
      intervalMonths: z.number().int().positive(),
      nextDueOn: date,
      active: z.boolean(),
    }),
  ),
});

export type ServiceContractSave = z.infer<typeof serviceContractSaveSchema>;
export type ServiceContractQuery = z.input<typeof serviceContractQuerySchema>;
export type ServiceContractRow = z.infer<typeof serviceContractRowSchema>;
export type ServiceContractDetail = z.infer<typeof serviceContractDetailSchema>;

export function serviceContractCode(number: number, startsOn: string) {
  return `UM-${startsOn.slice(0, 4)}-${String(number).padStart(3, '0')}`;
}

export { decimalToHundredths, hundredthsToDecimal };
