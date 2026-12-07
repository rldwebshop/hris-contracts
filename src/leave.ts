import { z } from 'zod';
import { isoDateSchema, paginationQuerySchema, uuidSchema } from './common';

/* ------------------------------- Leave type ------------------------------ */

export const leaveTypeCreateSchema = z.object({
  code: z.string().min(1).max(32),
  name: z.string().min(1).max(150),
  paid: z.boolean().default(true),
  requiresAttachment: z.boolean().default(false),
  requiresApproval: z.boolean().default(true),
  statutory: z.boolean().default(false),
  maxCarryover: z.coerce.number().min(0).optional().nullable(),
});
export type LeaveTypeCreateInput = z.infer<typeof leaveTypeCreateSchema>;

export const leaveTypeUpdateSchema = leaveTypeCreateSchema.partial().extend({
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
});
export type LeaveTypeUpdateInput = z.infer<typeof leaveTypeUpdateSchema>;

/* ------------------------------ Leave policy ----------------------------- */

export const leavePolicyCreateSchema = z.object({
  leaveTypeId: uuidSchema,
  name: z.string().min(1).max(150),
  effectiveDate: isoDateSchema,
  accrualMethod: z.enum(['ANNUAL_GRANT', 'MONTHLY_ACCRUAL']).default('ANNUAL_GRANT'),
  entitlementPerYear: z.coerce.number().min(0).max(365).default(0),
  accrualRatePerMonth: z.coerce.number().min(0).max(31).default(0),
  prorateFirstYear: z.boolean().default(true),
  maxBalance: z.coerce.number().min(0).optional().nullable(),
  allowNegative: z.boolean().default(false),
});
export type LeavePolicyCreateInput = z.infer<typeof leavePolicyCreateSchema>;

/* ------------------------------ Leave request ---------------------------- */

export const leaveRequestCreateSchema = z.object({
  leaveTypeId: uuidSchema,
  startDate: isoDateSchema,
  endDate: isoDateSchema,
  startPortion: z.enum(['FULL_DAY', 'HALF_DAY_AM', 'HALF_DAY_PM']).default('FULL_DAY'),
  endPortion: z.enum(['FULL_DAY', 'HALF_DAY_AM', 'HALF_DAY_PM']).default('FULL_DAY'),
  reason: z.string().max(1000).optional().nullable(),
  attachmentId: uuidSchema.optional().nullable(),
  employeeId: uuidSchema.optional(),
});
export type LeaveRequestCreateInput = z.infer<typeof leaveRequestCreateSchema>;

export const leaveRequestDecisionSchema = z.object({
  decision: z.enum(['APPROVED', 'REJECTED', 'RETURNED']),
  remarks: z.string().max(1000).optional().nullable(),
});
export type LeaveRequestDecisionInput = z.infer<typeof leaveRequestDecisionSchema>;

export const leaveRequestQuerySchema = paginationQuerySchema.extend({
  employeeId: uuidSchema.optional(),
  leaveTypeId: uuidSchema.optional(),
  status: z.enum(['DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'RETURNED', 'CANCELLED']).optional(),
  from: isoDateSchema.optional(),
  to: isoDateSchema.optional(),
});
export type LeaveRequestQuery = z.infer<typeof leaveRequestQuerySchema>;

/* ----------------------------- Leave balance ----------------------------- */

export const leaveBalanceAdjustSchema = z.object({
  employeeId: uuidSchema,
  leaveTypeId: uuidSchema,
  amount: z.coerce.number(),
  effectiveDate: isoDateSchema,
  remarks: z.string().min(3).max(500),
});
export type LeaveBalanceAdjustInput = z.infer<typeof leaveBalanceAdjustSchema>;

export const leaveBalanceQuerySchema = z.object({
  employeeId: uuidSchema.optional(),
  leaveTypeId: uuidSchema.optional(),
  branchId: uuidSchema.optional(),
});
export type LeaveBalanceQuery = z.infer<typeof leaveBalanceQuerySchema>;

export interface LeaveBalanceView {
  employeeId: string;
  leaveTypeId: string;
  leaveTypeName: string;
  balance: string;
  used: string;
  pending: string;
  available: string;
}

export interface LeaveCalendarEntry {
  employeeId: string;
  employeeName: string;
  leaveTypeName: string;
  startDate: string;
  endDate: string;
  days: string;
  status: string;
}

/** Holiday shown on the employee leave calendar. */
export interface LeaveCalendarHoliday {
  id: string;
  name: string;
  date: string;
  type: 'REGULAR' | 'SPECIAL_NON_WORKING' | 'SPECIAL_WORKING';
}

/** Combined view of the employee's own leave and company holidays for a date range. */
export interface LeaveMeCalendarView {
  requests: LeaveCalendarEntry[];
  holidays: LeaveCalendarHoliday[];
}
