import { z } from 'zod';
import { paginationQuerySchema } from './common';

/* --------------------------- Feature entitlements --------------------------- */

/**
 * Add-on features a tenant can be entitled to. None of these are part of the
 * base HRIS plan: the kiosk attendance suite is sold on top. Gating is
 * server-authoritative — the API exposes the tenant's enabled features on
 * /auth/me and enforces them per-route with @RequiresFeature(); the frontend
 * only uses the list to hide controls the tenant has not paid for.
 */
export const FEATURE_CODES = {
  KIOSK_ATTENDANCE: 'KIOSK_ATTENDANCE',
  QR_CREDENTIALS: 'QR_CREDENTIALS',
  FACE_RECOGNITION: 'FACE_RECOGNITION',
} as const;

export type FeatureCode = (typeof FEATURE_CODES)[keyof typeof FEATURE_CODES];

export const ALL_FEATURES: FeatureCode[] = Object.values(FEATURE_CODES);

export const FEATURE_DESCRIPTIONS: Record<FeatureCode, string> = {
  [FEATURE_CODES.KIOSK_ATTENDANCE]:
    'Kiosk attendance suite — device management and punch capture',
  [FEATURE_CODES.QR_CREDENTIALS]: 'Employee QR credentials for kiosk punch-in',
  [FEATURE_CODES.FACE_RECOGNITION]: 'Employee face recognition for kiosk punch-in',
};

export const featureCodeSchema = z.enum([
  FEATURE_CODES.KIOSK_ATTENDANCE,
  FEATURE_CODES.QR_CREDENTIALS,
  FEATURE_CODES.FACE_RECOGNITION,
]);

export const featureSourceSchema = z.enum(['MANUAL', 'SUBSCRIPTION', 'TRIAL', 'DEFAULT']);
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
