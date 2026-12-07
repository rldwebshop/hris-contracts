import { z } from 'zod';
import { paginationQuerySchema, uuidSchema } from './common';

const statusEnum = z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']);

/* -------------------------------- Company -------------------------------- */

export const companyUpdateSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  legalName: z.string().max(250).optional().nullable(),
  tin: z.string().max(32).optional().nullable(),
  address: z.string().max(500).optional().nullable(),
  contactEmail: z.string().email().max(255).optional().nullable().or(z.literal('')),
  contactPhone: z.string().max(50).optional().nullable(),
  timezone: z.string().max(64).optional(),
  currency: z.string().length(3).optional(),
  /** Tenant brand accent colour as a hex value, e.g. "#0ea5e9". */
  brandColor: z
    .string()
    .regex(/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'Expected a hex colour such as #0ea5e9')
    .optional()
    .nullable(),
});
export type CompanyUpdateInput = z.infer<typeof companyUpdateSchema>;

/**
 * The tenant's resolved branding for authenticated surfaces (dashboard, portal
 * and kiosk). The global login/signup pages never call this — they always show
 * the platform brand. All fields are nullable so a caller can fall back to the
 * platform defaults.
 */
export interface TenantBranding {
  name: string | null;
  logoUrl: string | null;
  brandColor: string | null;
}

/* -------------------------------- Branch --------------------------------- */

export const branchCreateSchema = z.object({
  code: z.string().min(1).max(32),
  name: z.string().min(1).max(200),
  address: z.string().max(500).optional().nullable(),
  timezone: z.string().max(64).optional(),
  contactName: z.string().max(150).optional().nullable(),
  contactPhone: z.string().max(50).optional().nullable(),
  contactEmail: z.string().email().max(255).optional().nullable().or(z.literal('')),
});
export type BranchCreateInput = z.infer<typeof branchCreateSchema>;

export const branchUpdateSchema = branchCreateSchema.partial().extend({
  status: statusEnum.optional(),
});
export type BranchUpdateInput = z.infer<typeof branchUpdateSchema>;

export const branchListQuerySchema = paginationQuerySchema.extend({
  status: statusEnum.optional(),
});
export type BranchListQuery = z.infer<typeof branchListQuerySchema>;

/* ------------------------------ Department ------------------------------- */

export const departmentCreateSchema = z.object({
  code: z.string().min(1).max(32),
  name: z.string().min(1).max(200),
  branchId: uuidSchema.optional().nullable(),
  parentId: uuidSchema.optional().nullable(),
});
export type DepartmentCreateInput = z.infer<typeof departmentCreateSchema>;

export const departmentUpdateSchema = departmentCreateSchema.partial().extend({
  status: statusEnum.optional(),
});
export type DepartmentUpdateInput = z.infer<typeof departmentUpdateSchema>;

export const departmentListQuerySchema = paginationQuerySchema.extend({
  branchId: uuidSchema.optional(),
  status: statusEnum.optional(),
});
export type DepartmentListQuery = z.infer<typeof departmentListQuerySchema>;

/* -------------------------------- Position ------------------------------- */

export const positionCreateSchema = z.object({
  code: z.string().min(1).max(32),
  title: z.string().min(1).max(200),
  description: z.string().max(1000).optional().nullable(),
  branchId: uuidSchema.optional().nullable(),
  departmentId: uuidSchema.optional().nullable(),
});
export type PositionCreateInput = z.infer<typeof positionCreateSchema>;

export const positionUpdateSchema = positionCreateSchema.partial().extend({
  status: statusEnum.optional(),
});
export type PositionUpdateInput = z.infer<typeof positionUpdateSchema>;

export const positionListQuerySchema = paginationQuerySchema.extend({
  branchId: uuidSchema.optional(),
  departmentId: uuidSchema.optional(),
  status: statusEnum.optional(),
});
export type PositionListQuery = z.infer<typeof positionListQuerySchema>;

/* ------------------------------ Cost Center ------------------------------ */

export const costCenterCreateSchema = z.object({
  code: z.string().min(1).max(32),
  name: z.string().min(1).max(200),
});
export type CostCenterCreateInput = z.infer<typeof costCenterCreateSchema>;
