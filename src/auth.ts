import { z } from 'zod';
import { paginationQuerySchema, uuidSchema } from './common';
import type { FeatureCode } from './tenant';

/* ------------------------------- Auth DTOs ------------------------------- */

export const loginSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(1).max(200),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().email().max(255),
});
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    token: z.string().min(20).max(500),
    password: z
      .string()
      .min(10, 'Password must be at least 10 characters')
      .max(200)
      .regex(/[A-Z]/, 'Must include an uppercase letter')
      .regex(/[a-z]/, 'Must include a lowercase letter')
      .regex(/[0-9]/, 'Must include a number'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(200),
    newPassword: z
      .string()
      .min(10, 'Password must be at least 10 characters')
      .max(200)
      .regex(/[A-Z]/, 'Must include an uppercase letter')
      .regex(/[a-z]/, 'Must include a lowercase letter')
      .regex(/[0-9]/, 'Must include a number'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const inviteUserSchema = z.object({
  email: z.string().email().max(255),
  displayName: z.string().min(1).max(150).optional(),
  roleCodes: z.array(z.string().min(1).max(64)).min(1),
  branchIds: z.array(uuidSchema).optional(),
  /**
   * Link the invited login to an existing employee record (sets
   * `Employee.userId`) so "HR user = employee + login + roles" is one action.
   * Must be an employee of the caller's company.
   */
  employeeId: uuidSchema.optional(),
});
export type InviteUserInput = z.infer<typeof inviteUserSchema>;

export const updateUserSchema = z.object({
  displayName: z.string().min(1).max(150).optional(),
  status: z.enum(['INVITED', 'ACTIVE', 'SUSPENDED', 'DISABLED']).optional(),
  roleCodes: z.array(z.string().min(1).max(64)).optional(),
  branchIds: z.array(uuidSchema).optional(),
});
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

export const userListQuerySchema = paginationQuerySchema.extend({
  status: z.enum(['INVITED', 'ACTIVE', 'SUSPENDED', 'DISABLED']).optional(),
});
export type UserListQuery = z.infer<typeof userListQuerySchema>;

/* ------------------------------ Response types --------------------------- */

export interface AuthUser {
  id: string;
  email: string;
  displayName: string | null;
  status: string;
  companyId: string | null;
  roles: string[];
  permissions: string[];
  branchIds: string[];
  employeeId: string | null;
  mustChangePassword: boolean;
  /** Signed URL of the user's profile picture, or null when not set. */
  avatarUrl: string | null;
  /**
   * Add-on features the user's tenant is entitled to. Empty for platform
   * accounts or tenants with no add-ons. Used by the UI to show/hide kiosk,
   * QR and face controls; the server enforces them independently.
   */
  features: FeatureCode[];
  /**
   * The tenant's default currency (e.g. PHP, USD, SGD, AUD). Null for platform
   * accounts without a company. Used by the UI to format money in lists that
   * don't carry a per-row currency (loans, statutory salary brackets).
   */
  companyCurrency: string | null;
}
