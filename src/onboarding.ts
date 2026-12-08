import { z } from 'zod';
import type { AuthUser } from './auth';
import type { PaymentMethodOption } from './billing';

/* ---------------------------- Company onboarding --------------------------- */

/** A plan as shown in the public registration flow (no sensitive fields). */
export interface PublicPlanView {
  id: string;
  code: string;
  name: string;
  description: string | null;
  /** Base listing currency — global USD. */
  currency: string;
  /** Flat list price per month in base USD; null = "contact sales". */
  basePriceMonthly: number | null;
  basePriceAnnual: number | null;
  annualDiscountPct: number | null;
  employeeLimit: number | null;
  branchLimit: number | null;
  kioskLimit: number | null;
  adminLimit: number | null;
  supportLevel: string | null;
  trialDays: number | null;
  /** Active feature names, read from the platform feature catalogue. */
  features: string[];
  sortOrder: number;
}

/**
 * Public onboarding configuration, read before the visitor commits. Tells the
 * registration wizard which payment options to present: the configured
 * providers' methods when available. The Free plan trial is independent of
 * payment-provider availability; paid plans require checkout.
 */
export interface OnboardingConfigView {
  /** True when at least one payment provider is configured for checkout. */
  paymentConfigured: boolean;
  /** Payment options to offer; empty means only plans with a trial can proceed. */
  methods: PaymentMethodOption[];
}

/**
 * Public self-service company registration. A visitor signs up a new tenant:
 * the API provisions the Company, its first company-administrator user and a
 * default branch, starts a trial only if the selected plan offers one, and
 * signs the administrator in. Paid plans remain suspended until payment.
 * The password policy mirrors {@link resetPasswordSchema}.
 */
export const companyRegistrationSchema = z
  .object({
    companyName: z.string().trim().min(2).max(160),
    companyContactEmail: z.string().email().max(200),
    country: z.string().trim().length(2).toUpperCase().default('PH'),
    timezone: z.string().trim().min(1).max(64).default('Asia/Manila'),
    currency: z.string().trim().length(3).toUpperCase().default('PHP'),
    adminFullName: z.string().trim().min(2).max(120),
    adminEmail: z.string().email().max(255),
    password: z
      .string()
      .min(10, 'Password must be at least 10 characters')
      .max(200)
      .regex(/[A-Z]/, 'Must include an uppercase letter')
      .regex(/[a-z]/, 'Must include a lowercase letter')
      .regex(/[0-9]/, 'Must include a number'),
    confirmPassword: z.string(),
    /** The plan the tenant is subscribing to. */
    planId: z.string().uuid(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
export type CompanyRegistrationInput = z.infer<typeof companyRegistrationSchema>;

/** Result of a successful company registration. */
export interface CompanyRegistrationResult {
  company: { id: string; code: string; name: string };
  user: AuthUser;
}
