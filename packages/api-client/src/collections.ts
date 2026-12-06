import { z } from 'zod';
/* M0.4 Silnik widoku kolekcji (KRA-31): wartości parametrów list przyjmowane przez funkcje RPC
   (customer_directory, people_directory, stock_item_list, maintenance_schedule) i schematy parametrów wywołań.
   Konfiguracje kolekcji w src/lib/collection/specs.ts korzystają tylko z tych wartości (test tests/collection.test.ts). */
export const customerDirectorySorts=['name','last_contact','devices','revenue'] as const;
export const customerDirectoryGroups=['none','category','city'] as const;
export const customerDirectoryViews=['all','no_contact_30'] as const;
export const peopleDirectorySorts=['name','last_contact'] as const;
export const peopleDirectoryViews=['all','decision','individual','no_contact_30'] as const;
export const stockListViews=['all','refrigerant','below'] as const;
export const stockListSorts=['code','name','available','last_move'] as const;
export const stockListGroups=['category','none'] as const;
export const stockListCategories=['refrigerant','parts','materials','other'] as const;

const page=z.number().int().min(1).max(100000);
const search=z.string().max(200).refine(v=>!/[\u0000-\u001f\u007f]/.test(v));
const category=z.string().trim().min(1).max(40).refine(v=>!/[\u0000-\u001f\u007f]/.test(v));
export const customerDirectoryParamsSchema=z.object({p_search:search,p_archived:z.boolean(),p_kind:z.enum(['company','individual']),p_page:page,p_categories:z.array(category).max(20),p_mode:z.enum(['any','all','none']),p_view:z.enum(customerDirectoryViews),p_sort:z.enum(customerDirectorySorts),p_group:z.enum(customerDirectoryGroups)}).strict();
export const peopleDirectoryParamsSchema=z.object({p_search:search,p_view:z.enum(peopleDirectoryViews),p_page:page,p_sort:z.enum(peopleDirectorySorts)}).strict();
export const stockItemListParamsSchema=z.object({p_view:z.enum(stockListViews),p_search:search,p_categories:z.array(z.enum(stockListCategories)).max(4),p_sort:z.enum(stockListSorts),p_group:z.enum(stockListGroups),p_page:page}).strict();
export const maintenanceScheduleParamsSchema=z.object({p_search:search,p_view:z.enum(['attention','overdue','upcoming','all','paused']),p_page:page,p_installation:z.string().uuid().nullable(),p_sort:z.enum(['due','customer','title'])}).strict();

export const objectDirectoryViews = ['all', 'archived'] as const;
export const objectDirectorySorts = ['name', 'customer', 'devices', 'city'] as const;
export const objectDirectoryGroups = ['none', 'kind', 'city'] as const;
export const objectKinds = ['hotel', 'restaurant', 'office', 'retail', 'residential', 'industrial', 'healthcare', 'other'] as const;
export const objectKindLabels = {
  hotel: 'Hotel',
  restaurant: 'Restauracja',
  office: 'Biuro',
  retail: 'Handel',
  residential: 'Mieszkalny',
  industrial: 'Przemysł',
  healthcare: 'Ochrona zdrowia',
  other: 'Inny',
} as const;

export const objectDirectoryParamsSchema = z.object({
  p_search: search,
  p_view: z.enum(objectDirectoryViews),
  p_page: page,
  p_sort: z.enum(objectDirectorySorts),
  p_group: z.enum(objectDirectoryGroups),
  p_kinds: z.array(z.enum(objectKinds)).max(20),
}).strict();

export const objectDirectoryItemSchema = z.object({
  id: z.string().uuid(),
  number: z.number().int().positive(),
  code: z.string(),
  name: z.string(),
  kind: z.enum(objectKinds),
  address: z.string(),
  city: z.string(),
  postalCode: z.string().nullable(),
  customerId: z.string().uuid(),
  customerName: z.string(),
  deviceCount: z.number().int().nonnegative(),
  installationCount: z.number().int().nonnegative(),
  openTickets: z.number().int().nonnegative(),
  archivedAt: z.string().nullable(),
  tCo2e: z.number().nullable(),
  group: z.string().nullable(),
}).strict();

export const objectDirectorySchema = z.object({
  total: z.number().int().nonnegative(),
  groups: z.array(z.object({ key: z.string(), label: z.string().nullable(), count: z.number().int().nonnegative() }).strict()),
  items: z.array(objectDirectoryItemSchema).max(25),
}).strict();

export const objectDetailSchema = z.object({
  id: z.string().uuid(),
  number: z.number().int().positive(),
  code: z.string(),
  name: z.string(),
  kind: z.enum(objectKinds),
  address: z.string(),
  city: z.string(),
  postalCode: z.string().nullable(),
  accessNotes: z.string(),
  archivedAt: z.string().nullable(),
  customerId: z.string().uuid(),
  customerName: z.string(),
  tCo2e: z.number().nullable(),
  installations: z.array(z.object({
    id: z.string().uuid(),
    type: z.string(),
    status: z.string(),
    installedOn: z.string().nullable(),
    devices: z.array(z.object({
      id: z.string().uuid(),
      manufacturer: z.string(),
      model: z.string().nullable(),
      serialNumber: z.string().nullable(),
      warrantyUntil: z.string().nullable(),
    }).strict()),
  }).strict()),
  openTickets: z.array(z.object({
    id: z.string().uuid(),
    number: z.number().int(),
    code: z.string(),
    subject: z.string(),
    status: z.string(),
    priority: z.string(),
    createdAt: z.string(),
  }).strict()),
}).strict();

export type ObjectDirectoryItem = z.infer<typeof objectDirectoryItemSchema>;
export type ObjectDetail = z.infer<typeof objectDetailSchema>;
export const serviceTicketDirectoryViews=['open','unassigned','from_contracts','closed'] as const;
export const serviceTicketDirectorySorts=['created','priority','reaction','customer'] as const;
export const serviceTicketDirectoryGroups=['status','none'] as const;
export const serviceTicketPriorities=['low','normal','high'] as const;

const ticketState=z.enum(['new','in_progress','waiting','closed']);
const ticketPriority=z.enum(serviceTicketPriorities);

export const serviceTicketDirectoryItemSchema=z.object({
  id:z.string().uuid(),number:z.number().int(),code:z.string(),subject:z.string(),status:ticketState,priority:ticketPriority,
  createdAt:z.string(),customerId:z.string().uuid(),customerName:z.string(),address:z.string(),city:z.string(),objectName:z.string(),
  installationType:z.string(),assignedTo:z.string().uuid().nullable(),assignedLabel:z.string().nullable(),
  visitAt:z.string().nullable(),visitId:z.string().uuid().nullable(),reactionHours:z.number().int().nonnegative(),
  hasContract:z.literal(false),source:z.literal('internal'),group:z.string(),
}).strict();

export const serviceTicketDirectorySchema=z.object({
  total:z.number().int().nonnegative(),
  counts:z.object({open:z.number().int().nonnegative(),unassigned:z.number().int().nonnegative(),from_contracts:z.number().int().nonnegative(),closed:z.number().int().nonnegative()}).strict(),
  groups:z.array(z.object({key:z.string(),label:z.string(),count:z.number().int().nonnegative()}).strict()),
  items:z.array(serviceTicketDirectoryItemSchema).max(25),
}).strict();

export const serviceTicketDirectoryParamsSchema=z.object({
  p_search:search,p_view:z.enum(serviceTicketDirectoryViews),p_page:page,p_sort:z.enum(serviceTicketDirectorySorts),
  p_group:z.enum(serviceTicketDirectoryGroups),p_priorities:z.array(ticketPriority).max(3),
}).strict();

export const serviceTicketStatusStepSchema=z.object({key:z.string(),label:z.string(),done:z.boolean(),at:z.string().optional().nullable()}).strict();

export const serviceTicketPreviewSchema=z.object({
  id:z.string().uuid(),number:z.number().int(),code:z.string(),subject:z.string(),description:z.string(),
  status:ticketState,priority:ticketPriority,createdAt:z.string(),customerId:z.string().uuid(),customerName:z.string(),
  address:z.string(),city:z.string(),objectName:z.string(),installationType:z.string(),
  assignedTo:z.string().uuid().nullable(),assignedLabel:z.string().nullable(),reactionHours:z.number().int().nonnegative(),
  hasContract:z.literal(false),source:z.literal('internal'),statusLabel:z.string(),
  statusPath:z.array(serviceTicketStatusStepSchema),
  suggestedTechnician:z.object({id:z.string().uuid(),label:z.string()}).nullable(),
  suggestedLocalStart:z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/),
  visit:z.object({id:z.string().uuid(),scheduledAt:z.string(),status:z.string()}).nullable(),
  protocolPublished:z.boolean(),
}).strict();

export type ServiceTicketDirectory=z.infer<typeof serviceTicketDirectorySchema>;
export type ServiceTicketDirectoryItem=z.infer<typeof serviceTicketDirectoryItemSchema>;
export type ServiceTicketPreview=z.infer<typeof serviceTicketPreviewSchema>;
