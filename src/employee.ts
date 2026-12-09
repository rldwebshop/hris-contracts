import { z } from 'zod';
import { isoDateSchema, paginationQuerySchema, uuidSchema } from './common';

export const employmentTypeSchema = z.enum([
  'REGULAR',
  'PROBATIONARY',
  'CONTRACTUAL',
  'PROJECT_BASED',
  'PART_TIME',
  'SEASONAL',
  'INTERN',
]);

export const employeeStatusSchema = z.enum([
  'ACTIVE',
  'ON_LEAVE',
  'SUSPENDED',
  'SEPARATED',
  'RESIGNED',
  'TERMINATED',
  'RETIRED',
  'END_OF_CONTRACT',
]);

export const employeeCreateSchema = z.object({
  employeeNumber: z.string().min(1).max(32).optional(),
  firstName: z.string().min(1).max(120),
  middleName: z.string().max(120).optional().nullable(),
  lastName: z.string().min(1).max(120),
  preferredName: z.string().max(120).optional().nullable(),
  suffix: z.string().max(20).optional().nullable(),
  email: z.string().email().max(255).optional().nullable().or(z.literal('')),
  personalEmail: z.string().email().max(255).optional().nullable().or(z.literal('')),
  mobileNumber: z.string().max(50).optional().nullable(),
  birthDate: isoDateSchema.optional().nullable(),
  gender: z.string().max(32).optional().nullable(),
  civilStatus: z.string().max(32).optional().nullable(),
  addressLine1: z.string().max(250).optional().nullable(),
  addressLine2: z.string().max(250).optional().nullable(),
  city: z.string().max(120).optional().nullable(),
  province: z.string().max(120).optional().nullable(),
  postalCode: z.string().max(20).optional().nullable(),
  payrollJurisdictionCode: z
    .string()
    .trim()
    .min(2)
    .max(64)
    .regex(/^[A-Z]{2}(?::[A-Z0-9_-]+)*$/)
    .optional(),
  payrollCurrency: z.string().trim().length(3).regex(/^[A-Z]{3}$/).optional(),
  branchId: uuidSchema.optional().nullable(),
  departmentId: uuidSchema.optional().nullable(),
  positionId: uuidSchema.optional().nullable(),
  costCenterId: uuidSchema.optional().nullable(),
  managerId: uuidSchema.optional().nullable(),
  employmentType: employmentTypeSchema.default('REGULAR'),
  hireDate: isoDateSchema,
  regularizationDate: isoDateSchema.optional().nullable(),
  emergencyContact: z
    .object({
      name: z.string().min(1).max(150),
      relationship: z.string().max(80).optional().nullable(),
      phone: z.string().min(1).max(50),
      email: z.string().email().max(255).optional().nullable().or(z.literal('')),
      address: z.string().max(500).optional().nullable(),
    })
    .optional(),
  compensation: z
    .object({
      effectiveDate: isoDateSchema,
      payBasis: z.enum(['MONTHLY', 'DAILY', 'HOURLY']).default('MONTHLY'),
      basicRate: z.coerce.number().positive(),
      currency: z.string().length(3).default('PHP'),
      remarks: z.string().max(500).optional().nullable(),
    })
    .optional(),
  government: z
    .object({
      sssNumber: z.string().max(32).optional().nullable(),
      philhealthNumber: z.string().max(32).optional().nullable(),
      pagibigNumber: z.string().max(32).optional().nullable(),
      tinNumber: z.string().max(32).optional().nullable(),
      bankName: z.string().max(120).optional().nullable(),
      bankAccountNumber: z.string().max(64).optional().nullable(),
    })
    .optional(),
  createPortalAccount: z.boolean().default(false),
  /**
   * Role codes to grant the self-service portal account created when
   * `createPortalAccount` is true. The EMPLOYEE role (self-service access) is
   * always granted; supply additional codes (e.g. ['HR_ADMIN']) so an employee
   * hire that is also a system user is one action.
   */
  portalRoleCodes: z.array(z.string().min(1).max(64)).optional(),
});
export type EmployeeCreateInput = z.infer<typeof employeeCreateSchema>;

export const employeeUpdateSchema = employeeCreateSchema
  .omit({ createPortalAccount: true, compensation: true, government: true })
  .partial()
  .extend({
    status: employeeStatusSchema.optional(),
    separationDate: isoDateSchema.optional().nullable(),
    separationReason: z.string().max(500).optional().nullable(),
  });
export type EmployeeUpdateInput = z.infer<typeof employeeUpdateSchema>;

export const employeeListQuerySchema = paginationQuerySchema.extend({
  branchId: uuidSchema.optional(),
  departmentId: uuidSchema.optional(),
  positionId: uuidSchema.optional(),
  status: employeeStatusSchema.optional(),
  employmentType: employmentTypeSchema.optional(),
  managerId: uuidSchema.optional(),
});
export type EmployeeListQuery = z.infer<typeof employeeListQuerySchema>;

export const employeeSeparateSchema = z.object({
  separationDate: isoDateSchema,
  reason: z.string().min(1).max(500),
  status: z.enum(['SEPARATED', 'RESIGNED', 'TERMINATED', 'RETIRED', 'END_OF_CONTRACT']),
});
export type EmployeeSeparateInput = z.infer<typeof employeeSeparateSchema>;

export const employeeRehireSchema = z.object({
  hireDate: isoDateSchema,
  branchId: uuidSchema.optional().nullable(),
  departmentId: uuidSchema.optional().nullable(),
  positionId: uuidSchema.optional().nullable(),
  employmentType: employmentTypeSchema.optional(),
  remarks: z.string().max(500).optional().nullable(),
});
export type EmployeeRehireInput = z.infer<typeof employeeRehireSchema>;

/**
 * Provisions a portal login for an existing employee (the Users module's
 * "Add user from employee" action). The EMPLOYEE role is always granted; supply
 * additional codes so an employee who is also a system user (e.g. HR) gets the
 * right modules in one action.
 */
export const employeePortalAccountSchema = z.object({
  portalRoleCodes: z.array(z.string().min(1).max(64)).optional(),
});
export type EmployeePortalAccountInput = z.infer<typeof employeePortalAccountSchema>;

/* --------------------------- Compensation --------------------------------- */

export const compensationCreateSchema = z.object({
  effectiveDate: isoDateSchema,
  payBasis: z.enum(['MONTHLY', 'DAILY', 'HOURLY']).default('MONTHLY'),
  basicRate: z.coerce.number().positive(),
  currency: z.string().length(3).default('PHP'),
  remarks: z.string().max(500).optional().nullable(),
});
export type CompensationCreateInput = z.infer<typeof compensationCreateSchema>;

/* ------------------------------ Import ------------------------------------ */

export const importPreviewSchema = z.object({
  csv: z.string().min(1).max(5_000_000),
});
export type ImportPreviewInput = z.infer<typeof importPreviewSchema>;

export const importCommitSchema = z.object({
  rows: z.array(z.record(z.string(), z.string())).min(1).max(5000),
  skipDuplicates: z.boolean().default(true),
});
export type ImportCommitInput = z.infer<typeof importCommitSchema>;

export interface ImportRowResult {
  row: number;
  employeeNumber?: string;
  status: 'VALID' | 'ERROR' | 'DUPLICATE' | 'IMPORTED' | 'SKIPPED';
  errors: string[];
}

export interface ImportPreviewResult {
  totalRows: number;
  validRows: number;
  errorRows: number;
  duplicateRows: number;
  columns: string[];
  rows: ImportRowResult[];
}

/* ------------------------------ Documents --------------------------------- */

export const documentUploadSchema = z.object({
  category: z.string().min(1).max(64),
  title: z.string().min(1).max(200),
  expiresAt: isoDateSchema.optional().nullable(),
});
export type DocumentUploadInput = z.infer<typeof documentUploadSchema>;
