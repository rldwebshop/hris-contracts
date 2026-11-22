import { z } from 'zod';
import { isoDateSchema, paginationQuerySchema, uuidSchema } from './common';

/* --------------------------------- Shift --------------------------------- */

export const shiftCreateSchema = z.object({
  code: z.string().min(1).max(32),
  name: z.string().min(1).max(150),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  crossMidnight: z.boolean().default(false),
  breakMinutes: z.coerce.number().int().min(0).max(240).default(60),
  lateGraceMinutes: z.coerce.number().int().min(0).max(240).default(0),
  breaks: z
    .array(
      z.object({
        label: z.string().max(80).optional().nullable(),
        startTime: z.string().regex(/^\d{2}:\d{2}$/),
        endTime: z.string().regex(/^\d{2}:\d{2}$/),
        paid: z.boolean().default(false),
      }),
    )
    .optional(),
});
export type ShiftCreateInput = z.infer<typeof shiftCreateSchema>;

export const shiftUpdateSchema = shiftCreateSchema.partial().extend({
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
});
export type ShiftUpdateInput = z.infer<typeof shiftUpdateSchema>;

export const shiftListQuerySchema = paginationQuerySchema.extend({
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
});
export type ShiftListQuery = z.infer<typeof shiftListQuerySchema>;

/* ----------------------------- Shift assignment -------------------------- */

export const shiftAssignmentCreateSchema = z.object({
  employeeIds: z.array(uuidSchema).min(1),
  shiftId: uuidSchema,
  effectiveFrom: isoDateSchema,
  effectiveTo: isoDateSchema.optional().nullable(),
  restDays: z.array(z.coerce.number().int().min(0).max(6)).default([0, 6]),
});
export type ShiftAssignmentCreateInput = z.infer<typeof shiftAssignmentCreateSchema>;

export const shiftAssignmentListQuerySchema = paginationQuerySchema.extend({
  employeeId: uuidSchema.optional(),
  shiftId: uuidSchema.optional(),
});
export type ShiftAssignmentListQuery = z.infer<typeof shiftAssignmentListQuerySchema>;

/* --------------------------------- Holiday ------------------------------- */

export const holidayCreateSchema = z.object({
  name: z.string().min(1).max(200),
  date: isoDateSchema,
  type: z.enum(['REGULAR', 'SPECIAL_NON_WORKING', 'SPECIAL_WORKING']).default('REGULAR'),
  branchId: uuidSchema.optional().nullable(),
  recurring: z.boolean().default(false),
});
export type HolidayCreateInput = z.infer<typeof holidayCreateSchema>;

export const holidayUpdateSchema = holidayCreateSchema.partial();
export type HolidayUpdateInput = z.infer<typeof holidayUpdateSchema>;

export const holidayListQuerySchema = paginationQuerySchema.extend({
  year: z.coerce.number().int().min(2000).max(2100).optional(),
  branchId: uuidSchema.optional(),
});
export type HolidayListQuery = z.infer<typeof holidayListQuerySchema>;
