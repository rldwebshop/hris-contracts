import { z } from 'zod';
import { isoDateSchema, paginationQuerySchema, uuidSchema } from './common';

/* ------------------------------ Punch actions ---------------------------- */

/**
 * The kinds of punches a terminal can record within a work date. An employee
 * clocks in (TIME_IN), optionally breaks for lunch (LUNCH_START / LUNCH_END),
 * then clocks out (TIME_OUT). Lunch punches mark the unpaid meal break so the
 * derived worked minutes exclude it explicitly instead of assuming a fixed
 * meal-break deduction.
 */
export const ATTENDANCE_ACTIONS = ['TIME_IN', 'TIME_OUT', 'LUNCH_START', 'LUNCH_END'] as const;
export type AttendanceAction = (typeof ATTENDANCE_ACTIONS)[number];
export const attendanceActionSchema = z.enum(ATTENDANCE_ACTIONS);

/* --------------------------- Raw event queries --------------------------- */

export const attendanceEventQuerySchema = paginationQuerySchema.extend({
  employeeId: uuidSchema.optional(),
  branchId: uuidSchema.optional(),
  kioskDeviceId: uuidSchema.optional(),
  action: attendanceActionSchema.optional(),
  status: z.enum(['RECEIVED', 'ACCEPTED', 'REJECTED', 'DUPLICATE']).optional(),
  from: isoDateSchema.optional(),
  to: isoDateSchema.optional(),
});
export type AttendanceEventQuery = z.infer<typeof attendanceEventQuerySchema>;

/* ----------------------------- DTR queries ------------------------------- */

export const dtrQuerySchema = z.object({
  employeeId: uuidSchema.optional(),
  branchId: uuidSchema.optional(),
  departmentId: uuidSchema.optional(),
  from: isoDateSchema,
  to: isoDateSchema,
});
export type DtrQuery = z.infer<typeof dtrQuerySchema>;

export interface DtrSegment {
  timeIn: string | null;
  timeOut: string | null;
}

export interface DtrDay {
  workDate: string;
  status: string;
  segments: DtrSegment[];
  workedMinutes: number;
  lateMinutes: number;
  undertimeMinutes: number;
  overtimeMinutes: number;
  nightDiffMinutes: number;
  isRestDay: boolean;
  holidayName: string | null;
  exceptionSummary: string | null;
}

export interface DtrResult {
  employeeId: string;
  employeeName: string;
  employeeNumber: string;
  from: string;
  to: string;
  days: DtrDay[];
  totals: {
    workedMinutes: number;
    lateMinutes: number;
    undertimeMinutes: number;
    overtimeMinutes: number;
    nightDiffMinutes: number;
  };
}

/* ---------------------- Correction requests (employee) ------------------- */

export const correctionRequestCreateSchema = z.object({
  workDate: isoDateSchema,
  requestedTimeIn: z.string().datetime().optional().nullable(),
  requestedTimeOut: z.string().datetime().optional().nullable(),
  reason: z.string().min(3).max(1000),
});
export type CorrectionRequestCreateInput = z.infer<typeof correctionRequestCreateSchema>;

export const correctionRequestReviewSchema = z.object({
  decision: z.enum(['APPROVED', 'REJECTED']),
  remarks: z.string().max(1000).optional().nullable(),
});
export type CorrectionRequestReviewInput = z.infer<typeof correctionRequestReviewSchema>;

export const correctionRequestQuerySchema = paginationQuerySchema.extend({
  employeeId: uuidSchema.optional(),
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']).optional(),
});
export type CorrectionRequestQuery = z.infer<typeof correctionRequestQuerySchema>;

/* --------------------------- Adjustments (HR) ---------------------------- */

export const adjustmentCreateSchema = z.object({
  attendanceRecordId: uuidSchema.optional(),
  employeeId: uuidSchema,
  workDate: isoDateSchema,
  field: z.enum([
    'firstTimeIn',
    'lastTimeOut',
    'workedMinutes',
    'lateMinutes',
    'undertimeMinutes',
    'overtimeMinutes',
    'nightDiffMinutes',
    'status',
  ]),
  newValue: z.string().min(1).max(64),
  reason: z.string().min(3).max(1000),
});
export type AdjustmentCreateInput = z.infer<typeof adjustmentCreateSchema>;

export const adjustmentApproveSchema = z.object({
  decision: z.enum(['APPROVED', 'REJECTED']),
  remarks: z.string().max(1000).optional().nullable(),
});
export type AdjustmentApproveInput = z.infer<typeof adjustmentApproveSchema>;

export const adjustmentQuerySchema = paginationQuerySchema.extend({
  employeeId: uuidSchema.optional(),
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED']).optional(),
});
export type AdjustmentQuery = z.infer<typeof adjustmentQuerySchema>;

/* -------------------------------- Policy --------------------------------- */

export const attendancePolicySchema = z.object({
  name: z.string().min(1).max(150),
  branchId: uuidSchema.optional().nullable(),
  effectiveDate: isoDateSchema,
  gracePeriodMinutes: z.coerce.number().int().min(0).max(240).default(0),
  roundingMinutes: z.coerce.number().int().min(0).max(60).default(0),
  duplicateThresholdSeconds: z.coerce.number().int().min(0).max(3600).default(60),
  mealBreakMinutes: z.coerce.number().int().min(0).max(240).default(60),
  nightDiffStart: z.string().regex(/^\d{2}:\d{2}$/).default('22:00'),
  nightDiffEnd: z.string().regex(/^\d{2}:\d{2}$/).default('06:00'),
  overnightCutoverHour: z.coerce.number().int().min(0).max(12).default(6),
  overtimeRequiresApproval: z.boolean().default(true),
});
export type AttendancePolicyInput = z.infer<typeof attendancePolicySchema>;

/* ---------------------------- Recalculate -------------------------------- */

export const recalculateSchema = z.object({
  employeeIds: z.array(uuidSchema).optional(),
  from: isoDateSchema,
  to: isoDateSchema,
});
export type RecalculateInput = z.infer<typeof recalculateSchema>;
