import { z } from 'zod';
import { isoDateSchema, paginationQuerySchema, uuidSchema } from './common';

/* ------------------------------ Payroll period --------------------------- */

export const payrollPeriodCreateSchema = z.object({
  name: z.string().min(1).max(150),
  frequency: z.enum(['MONTHLY', 'SEMI_MONTHLY']),
  jurisdictionCode: z
    .string()
    .trim()
    .min(2)
    .max(64)
    .regex(/^[A-Z]{2}(?::[A-Z0-9_-]+)*$/)
    .optional(),
  currency: z.string().trim().length(3).regex(/^[A-Z]{3}$/).optional(),
  startDate: isoDateSchema,
  endDate: isoDateSchema,
  payDate: isoDateSchema,
});
export type PayrollPeriodCreateInput = z.infer<typeof payrollPeriodCreateSchema>;

export const payrollPeriodListQuerySchema = paginationQuerySchema.extend({
  status: z.enum(['OPEN', 'CLOSED']).optional(),
  frequency: z.enum(['MONTHLY', 'SEMI_MONTHLY']).optional(),
});
export type PayrollPeriodListQuery = z.infer<typeof payrollPeriodListQuerySchema>;

/* -------------------------------- Payroll run ---------------------------- */

export const payrollRunCreateSchema = z.object({
  periodId: uuidSchema,
  employeeIds: z.array(uuidSchema).optional(),
  branchId: uuidSchema.optional(),
});
export type PayrollRunCreateInput = z.infer<typeof payrollRunCreateSchema>;

export const payrollRunReverseSchema = z.object({
  reason: z.string().min(3).max(500),
});
export type PayrollRunReverseInput = z.infer<typeof payrollRunReverseSchema>;

export const payrollRunApproveSchema = z.object({
  remarks: z.string().max(1000).optional().nullable(),
});
export type PayrollRunApproveInput = z.infer<typeof payrollRunApproveSchema>;

export const payrollRunListQuerySchema = paginationQuerySchema.extend({
  periodId: uuidSchema.optional(),
  status: z
    .enum(['DRAFT', 'CALCULATING', 'FOR_REVIEW', 'APPROVED', 'FINALIZED', 'REVERSED'])
    .optional(),
});
export type PayrollRunListQuery = z.infer<typeof payrollRunListQuerySchema>;

export interface PayrollLineView {
  type: 'EARNING' | 'DEDUCTION';
  code: string;
  name: string;
  quantity: string | null;
  rate: string | null;
  amount: string;
  taxable: boolean;
}

export interface PayrollRunEmployeeView {
  employeeId: string;
  employeeNumber: string;
  employeeName: string;
  basicPay: string;
  grossPay: string;
  totalDeductions: string;
  netPay: string;
  withholdingTax: string;
  lines: PayrollLineView[];
  exceptions: string[];
}

/* ------------------------------- Statutory ------------------------------- */

export const statutoryRateVersionCreateSchema = z.object({
  code: z.string().trim().min(1).max(64).regex(/^[A-Z0-9][A-Z0-9_-]*$/),
  name: z.string().trim().min(1).max(120).optional(),
  jurisdictionCode: z
    .string()
    .trim()
    .min(2)
    .max(64)
    .regex(/^[A-Z]{2}(?::[A-Z0-9_-]+)*$/)
    .default('PH'),
  effectiveDate: isoDateSchema,
  endDate: isoDateSchema.optional().nullable(),
  employeeRate: z.coerce.number().min(0).max(1).optional().nullable(),
  employerRate: z.coerce.number().min(0).max(1).optional().nullable(),
  reducesTaxableIncome: z.boolean().default(false),
  minSalary: z.coerce.number().min(0).optional().nullable(),
  maxSalary: z.coerce.number().min(0).optional().nullable(),
  salaryBrackets: z
    .array(
      z.object({
        from: z.coerce.number().min(0),
        to: z.coerce.number().min(0).nullable(),
        employeeRate: z.coerce.number().min(0).max(1),
        employerRate: z.coerce.number().min(0).max(1),
        employeeFixed: z.coerce.number().min(0).optional(),
        employerFixed: z.coerce.number().min(0).optional(),
      }),
    )
    .optional(),
  config: z.record(z.string(), z.unknown()).optional(),
});
export type StatutoryRateVersionCreateInput = z.infer<typeof statutoryRateVersionCreateSchema>;

export const taxTableVersionCreateSchema = z.object({
  code: z.string().min(1).max(64).default('WITHHOLDING_TAX'),
  name: z.string().trim().min(1).max(120).optional(),
  jurisdictionCode: z
    .string()
    .trim()
    .min(2)
    .max(64)
    .regex(/^[A-Z]{2}(?::[A-Z0-9_-]+)*$/)
    .default('PH'),
  effectiveDate: isoDateSchema,
  endDate: isoDateSchema.optional().nullable(),
  frequency: z.enum(['MONTHLY', 'SEMI_MONTHLY']),
  brackets: z
    .array(
      z.object({
        from: z.coerce.number().min(0),
        to: z.coerce.number().min(0).nullable(),
        baseTax: z.coerce.number().min(0),
        rate: z.coerce.number().min(0).max(1),
      }),
    )
    .min(1),
});
export type TaxTableVersionCreateInput = z.infer<typeof taxTableVersionCreateSchema>;

/* --------------------------------- Loans --------------------------------- */

export const loanCreateSchema = z.object({
  employeeId: uuidSchema,
  code: z.string().min(1).max(64),
  principal: z.coerce.number().positive(),
  amortization: z.coerce.number().positive(),
  frequency: z.enum(['MONTHLY', 'SEMI_MONTHLY']),
  startDate: isoDateSchema,
});
export type LoanCreateInput = z.infer<typeof loanCreateSchema>;

/* ------------------------------ Compensation ----------------------------- */

export const compensationSchema = z.object({
  effectiveDate: isoDateSchema,
  payBasis: z.enum(['MONTHLY', 'DAILY', 'HOURLY']).default('MONTHLY'),
  basicRate: z.coerce.number().positive(),
  currency: z.string().length(3).default('PHP'),
  remarks: z.string().max(500).optional().nullable(),
});
export type CompensationInput = z.infer<typeof compensationSchema>;

/* ------------------------------ Payslips --------------------------------- */

export const payslipQuerySchema = paginationQuerySchema.extend({
  employeeId: uuidSchema.optional(),
  from: isoDateSchema.optional(),
  to: isoDateSchema.optional(),
});
export type PayslipQuery = z.infer<typeof payslipQuerySchema>;
