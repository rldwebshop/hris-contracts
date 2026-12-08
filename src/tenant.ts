import { z } from 'zod';
import { paginationQuerySchema } from './common';

/* --------------------------- Feature entitlements --------------------------- */

/**
 * Configurable entitlements a tenant can be granted by a plan, an add-on, or
 * manual platform grant. Gating is server-authoritative — the API exposes the
 * tenant's enabled features on /auth/me and enforces them per-route with
 * @RequireFeature(); the frontend only uses the list to hide controls the
 * tenant has not paid for.
 */
export const FEATURE_CODES = {
  // Core HR (bundled in paid plans)
  EMPLOYEE_MANAGEMENT: 'EMPLOYEE_MANAGEMENT',
  ATTENDANCE_TRACKING: 'ATTENDANCE_TRACKING',
  LEAVE_MANAGEMENT: 'LEAVE_MANAGEMENT',
  PAYROLL: 'PAYROLL',
  SELF_SERVICE_PORTAL: 'SELF_SERVICE_PORTAL',
  SCHEDULING: 'SCHEDULING',
  // Advanced
  ADVANCED_REPORTS: 'ADVANCED_REPORTS',
  AUDIT_LOG: 'AUDIT_LOG',
  OFFLINE_ATTENDANCE: 'OFFLINE_ATTENDANCE',
  MULTI_BRANCH: 'MULTI_BRANCH',
  // Kiosk capture / add-ons
  KIOSK_ATTENDANCE: 'KIOSK_ATTENDANCE',
  QR_CREDENTIALS: 'QR_CREDENTIALS',
  FACE_RECOGNITION: 'FACE_RECOGNITION',
  // Enterprise
  SSO: 'SSO',
  API_ACCESS: 'API_ACCESS',
  CUSTOM_BRANDING: 'CUSTOM_BRANDING',
  CUSTOM_DOMAIN: 'CUSTOM_DOMAIN',
  // Support tiers
  EMAIL_SUPPORT: 'EMAIL_SUPPORT',
  PRIORITY_SUPPORT: 'PRIORITY_SUPPORT',
  DEDICATED_MANAGER: 'DEDICATED_MANAGER',
} as const;

export type FeatureCode = (typeof FEATURE_CODES)[keyof typeof FEATURE_CODES];

export const ALL_FEATURES: FeatureCode[] = Object.values(FEATURE_CODES);

export const FEATURE_DESCRIPTIONS: Record<FeatureCode, string> = {
  [FEATURE_CODES.EMPLOYEE_MANAGEMENT]: 'Employee records, documents and org structure',
  [FEATURE_CODES.ATTENDANCE_TRACKING]: 'Attendance, shifts and daily time records',
  [FEATURE_CODES.LEAVE_MANAGEMENT]: 'Leave types, balances and requests',
  [FEATURE_CODES.PAYROLL]:
    'Payroll processing with configurable local rules; Philippine payroll is supported',
  [FEATURE_CODES.SELF_SERVICE_PORTAL]: 'Employee self-service portal',
  [FEATURE_CODES.SCHEDULING]: 'Scheduling, shifts and work calendars',
  [FEATURE_CODES.ADVANCED_REPORTS]: 'Advanced reports and analytics',
  [FEATURE_CODES.AUDIT_LOG]: 'Audit trail and compliance log',
  [FEATURE_CODES.OFFLINE_ATTENDANCE]: 'Offline attendance capture and sync',
  [FEATURE_CODES.MULTI_BRANCH]: 'Multi-branch and multi-company structure',
  [FEATURE_CODES.KIOSK_ATTENDANCE]:
    'Kiosk attendance suite — device management and punch capture',
  [FEATURE_CODES.QR_CREDENTIALS]: 'Employee QR credentials for kiosk punch-in',
  [FEATURE_CODES.FACE_RECOGNITION]: 'Employee face recognition for kiosk punch-in',
  [FEATURE_CODES.SSO]: 'Single sign-on',
  [FEATURE_CODES.API_ACCESS]: 'API access and integrations',
  [FEATURE_CODES.CUSTOM_BRANDING]: 'Custom branding (logo, colours)',
  [FEATURE_CODES.CUSTOM_DOMAIN]: 'Custom domain',
  [FEATURE_CODES.EMAIL_SUPPORT]: 'Email support',
  [FEATURE_CODES.PRIORITY_SUPPORT]: 'Priority support',
  [FEATURE_CODES.DEDICATED_MANAGER]: 'Dedicated account manager',
};

/**
 * Short, human-readable label for each feature. Used wherever an entitlement is
 * shown to a person — the marketing pricing page and the platform feature
 * catalogue — rather than the raw SCREAMING_CASE code.
 */
export const FEATURE_NAMES: Record<FeatureCode, string> = {
  [FEATURE_CODES.EMPLOYEE_MANAGEMENT]: 'Employee management',
  [FEATURE_CODES.ATTENDANCE_TRACKING]: 'Attendance tracking',
  [FEATURE_CODES.LEAVE_MANAGEMENT]: 'Leave management',
  [FEATURE_CODES.PAYROLL]: 'Philippine Payroll Supported',
  [FEATURE_CODES.SELF_SERVICE_PORTAL]: 'Self-service portal',
  [FEATURE_CODES.SCHEDULING]: 'Scheduling',
  [FEATURE_CODES.ADVANCED_REPORTS]: 'Advanced reports',
  [FEATURE_CODES.AUDIT_LOG]: 'Audit log',
  [FEATURE_CODES.OFFLINE_ATTENDANCE]: 'Offline attendance',
  [FEATURE_CODES.MULTI_BRANCH]: 'Multi-branch',
  [FEATURE_CODES.KIOSK_ATTENDANCE]: 'Kiosk attendance',
  [FEATURE_CODES.QR_CREDENTIALS]: 'QR credentials',
  [FEATURE_CODES.FACE_RECOGNITION]: 'Face recognition',
  [FEATURE_CODES.SSO]: 'Single sign-on (SSO)',
  [FEATURE_CODES.API_ACCESS]: 'API access',
  [FEATURE_CODES.CUSTOM_BRANDING]: 'Custom branding',
  [FEATURE_CODES.CUSTOM_DOMAIN]: 'Custom domain',
  [FEATURE_CODES.EMAIL_SUPPORT]: 'Email support',
  [FEATURE_CODES.PRIORITY_SUPPORT]: 'Priority support',
  [FEATURE_CODES.DEDICATED_MANAGER]: 'Dedicated account manager',
};

export const featureCodeSchema = z.enum([
  FEATURE_CODES.EMPLOYEE_MANAGEMENT,
  FEATURE_CODES.ATTENDANCE_TRACKING,
  FEATURE_CODES.LEAVE_MANAGEMENT,
  FEATURE_CODES.PAYROLL,
  FEATURE_CODES.SELF_SERVICE_PORTAL,
  FEATURE_CODES.SCHEDULING,
  FEATURE_CODES.ADVANCED_REPORTS,
  FEATURE_CODES.AUDIT_LOG,
  FEATURE_CODES.OFFLINE_ATTENDANCE,
  FEATURE_CODES.MULTI_BRANCH,
  FEATURE_CODES.KIOSK_ATTENDANCE,
  FEATURE_CODES.QR_CREDENTIALS,
  FEATURE_CODES.FACE_RECOGNITION,
  FEATURE_CODES.SSO,
  FEATURE_CODES.API_ACCESS,
  FEATURE_CODES.CUSTOM_BRANDING,
  FEATURE_CODES.CUSTOM_DOMAIN,
  FEATURE_CODES.EMAIL_SUPPORT,
  FEATURE_CODES.PRIORITY_SUPPORT,
  FEATURE_CODES.DEDICATED_MANAGER,
]);

export const featureSourceSchema = z.enum([
  'MANUAL',
  'SUBSCRIPTION',
  'TRIAL',
  'DEFAULT',
  'ADDON',
]);
export type FeatureSource = z.infer<typeof featureSourceSchema>;

export const tenantFeatureUpsertSchema = z.object({
  enabled: z.boolean(),
  source: featureSourceSchema.optional(),
  expiresAt: z.string().datetime().optional().nullable(),
  limits: z.record(z.string(), z.unknown()).optional().nullable(),
});
export type TenantFeatureUpsertInput = z.infer<typeof tenantFeatureUpsertSchema>;

export interface TenantFeatureSummary {
  featureCode: FeatureCode;
  enabled: boolean;
  source: FeatureSource;
  /** ISO timestamp, or null when the entitlement does not expire. */
  expiresAt: string | null;
}

/** Feature catalogue entry shown to platform operators. */
export interface FeatureCatalogEntry {
  featureCode: FeatureCode;
  description: string;
}

/* ----------------------------- Platform tenants ----------------------------- */

export const tenantStatusSchema = z.enum(['ACTIVE', 'TRIAL', 'SUSPENDED', 'ARCHIVED']);

export const tenantListQuerySchema = paginationQuerySchema.extend({
  status: tenantStatusSchema.optional(),
});
export type TenantListQuery = z.infer<typeof tenantListQuerySchema>;

export const tenantUpdateSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  legalName: z.string().max(250).optional().nullable(),
  tin: z.string().max(32).optional().nullable(),
  status: tenantStatusSchema.optional(),
  timezone: z.string().max(64).optional(),
  currency: z.string().length(3).optional(),
});
export type TenantUpdateInput = z.infer<typeof tenantUpdateSchema>;

/** Platform-operator view of a tenant. */
export interface TenantSummary {
  id: string;
  code: string;
  name: string;
  legalName: string | null;
  tin: string | null;
  contactEmail: string | null;
  country: string;
  status: string;
  timezone: string;
  currency: string;
  /** Signed URL of the tenant logo, or null when not set. */
  logoUrl: string | null;
  brandColor: string | null;
  /** Users who can sign in. */
  userCount: number;
  /** Active employees — the seat basis the tenant is billed on. */
  activeEmployeeCount: number;
  branchCount: number;
  kioskDeviceCount: number;
  features: TenantFeatureSummary[];
  createdAt: string;
  updatedAt: string;
}
