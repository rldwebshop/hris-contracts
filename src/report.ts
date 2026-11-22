import { z } from 'zod';
import { isoDateSchema, uuidSchema } from './common';

export const reportQuerySchema = z.object({
  type: z.enum([
    'employee-master',
    'headcount-movement',
    'attendance',
    'dtr',
    'late-undertime',
    'overtime',
    'absences-missing-scans',
    'leave-balance-usage',
    'payroll-register',
    'payslips',
    'statutory-summary',
    'thirteenth-month',
    'audit-logs',
    'kiosk-events',
  ]),
  from: isoDateSchema.optional(),
  to: isoDateSchema.optional(),
  branchId: uuidSchema.optional(),
  departmentId: uuidSchema.optional(),
  employeeId: uuidSchema.optional(),
  payrollRunId: uuidSchema.optional(),
  format: z.enum(['json', 'csv', 'xlsx']).default('json'),
});
export type ReportQuery = z.infer<typeof reportQuerySchema>;

export interface ReportTable {
  columns: { key: string; label: string }[];
  rows: Record<string, unknown>[];
  totals?: Record<string, unknown>;
}
