import { z } from 'zod';

export const extensionPackageIdSchema = z.enum(['hvacr']);
export type ExtensionPackageId = z.infer<typeof extensionPackageIdSchema>;

export const orgPackageSchema = z.object({
  packageId: extensionPackageIdSchema,
  name: z.string().min(1).max(80),
  version: z.string().min(1).max(32),
  enabled: z.boolean(),
  legalObligations: z.boolean(),
  legalConfirmRequired: z.boolean(),
  enabledAt: z.string().min(1).nullable(),
  disabledAt: z.string().min(1).nullable(),
}).strict();

export const orgPackagesSchema = z.array(orgPackageSchema).max(20);

export const setOrgPackageSchema = z.object({
  packageId: extensionPackageIdSchema,
  enabled: z.boolean(),
  /** Wymagane przy wyłączeniu pakietu z obowiązkami prawnymi. */
  confirm: z.boolean().optional(),
}).strict().superRefine((v, ctx) => {
  if (v.enabled === false && v.confirm !== true) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Wyłączenie pakietu z obowiązkami prawnymi wymaga potwierdzenia.',
      path: ['confirm'],
    });
  }
});

export const extensionSectionSchema = z.object({
  id: z.string(),
  target: z.enum(['device', 'customer', 'maintenance', 'stock_item', 'user', 'company']),
  after: z.string().optional(),
  label: z.string(),
  fields: z.array(z.string()).max(40),
}).strict();

export const extensionRuleSchema = z.object({
  id: z.string(),
  kind: z.enum(['validation', 'schedule', 'permission']),
  label: z.string(),
  code: z.string(),
}).strict();

export const extensionColumnSchema = z.object({
  id: z.string(),
  collection: z.string(),
  key: z.string(),
  label: z.string(),
}).strict();

export const extensionWidgetSchema = z.object({
  id: z.string(),
  surface: z.enum(['my_day', 'reports']),
  label: z.string(),
}).strict();

export const resolvedExtensionsSchema = z.object({
  packages: orgPackagesSchema,
  sections: z.array(extensionSectionSchema).max(100),
  columns: z.array(extensionColumnSchema).max(100),
  rules: z.array(extensionRuleSchema).max(100),
  widgets: z.array(extensionWidgetSchema).max(50),
  dictionary: z.record(z.string(), z.string()),
  recordTypeIds: z.array(z.string()).max(100),
  templateIds: z.array(z.string()).max(100),
  permissionIds: z.array(z.string()).max(100),
}).strict();

export type OrgPackage = z.infer<typeof orgPackageSchema>;
export type SetOrgPackage = z.infer<typeof setOrgPackageSchema>;
export type ResolvedExtensionsDto = z.infer<typeof resolvedExtensionsSchema>;
