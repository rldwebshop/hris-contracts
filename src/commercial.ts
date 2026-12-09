/**
 * Configurable SaaS commercial platform (Phase 8.2+): catalogue administration,
 * capacity/entitlement views, subscription lifecycle, per-tenant custom pricing
 * and quotations.
 *
 * Prices are published globally in the base currency (USD); a tenant is charged
 * in its own currency after an FX conversion at payment time. Capacity limits
 * (employee/branch/kiosk/admin) are enforced server-side; `null` means unlimited.
 */

import { z } from 'zod';
import { uuidSchema } from './common';
import {
  billingIntervalSchema,
  discountTypeSchema,
  type BillingInterval,
  type SubscriptionStatus,
} from './billing';
import { featureCodeSchema, type FeatureCode } from './tenant';

/* ------------------------------- Add-on catalogue -------------------------- */

/** Create/update body for a purchasable add-on in the catalogue. */
export const addonCatalogUpsertSchema = z.object({
  code: z.string().trim().min(1).max(40),
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(400).nullable().optional(),
  currency: z.string().length(3).default('USD'),
  priceMonthly: z.number().nonnegative(),
  priceAnnual: z.number().nonnegative().nullable().optional(),
  billingInterval: billingIntervalSchema.default('MONTHLY'),
  featureCodes: z.array(featureCodeSchema).default([]),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});
export type AddonCatalogUpsertInput = z.infer<typeof addonCatalogUpsertSchema>;
export const addonCatalogPatchSchema = addonCatalogUpsertSchema.partial();
export type AddonCatalogPatchInput = z.infer<typeof addonCatalogPatchSchema>;

/* ----------------------------- Discount catalogue -------------------------- */

/** Create/update body for a configurable discount rule. */
export const discountRuleUpsertSchema = z.object({
  code: z.string().trim().min(1).max(40),
  name: z.string().trim().min(1).max(120),
  type: discountTypeSchema,
  /** Percent (e.g. 15) or flat base-currency amount, by `type`. */
  value: z.number().nonnegative(),
  /** Max percent a sales rep may apply without approval (null = no self-serve). */
  maxSelfServePct: z.number().min(0).max(100).nullable().optional(),
  isActive: z.boolean().default(true),
  validFrom: z.string().datetime().nullable().optional(),
  validUntil: z.string().datetime().nullable().optional(),
});
export type DiscountRuleUpsertSchemaInput = z.infer<typeof discountRuleUpsertSchema>;
export const discountRulePatchSchema = discountRuleUpsertSchema.partial();
export type DiscountRulePatchInput = z.infer<typeof discountRulePatchSchema>;

/* -------------------------------- FX catalogue ----------------------------- */

/** Create/update body for an FX rate converting base USD into a currency. */
export const currencyRateUpsertSchema = z.object({
  code: z.string().trim().length(3).transform((value) => value.toUpperCase()),
  /** Units of this currency per 1 USD (e.g. 56.5 for PHP). */
  ratePerUsd: z.number().positive(),
  isActive: z.boolean().default(true),
});
export type CurrencyRateUpsertSchemaInput = z.infer<typeof currencyRateUpsertSchema>;

/* ----------------------------- Feature catalogue --------------------------- */

/** Editable metadata for a fixed feature code in the catalogue. */
export const featureCatalogPatchSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  description: z.string().trim().max(400).nullable().optional(),
  category: z.string().trim().max(60).nullable().optional(),
  hasLimit: z.boolean().optional(),
  defaultLimit: z.number().int().nonnegative().nullable().optional(),
  sortOrder: z.number().int().optional(),
  isActive: z.boolean().optional(),
});
export type FeatureCatalogPatchInput = z.infer<typeof featureCatalogPatchSchema>;

/* ------------------------------- Plan versions ----------------------------- */

/** Immutable snapshot of a plan's published pricing/entitlements. */
export interface PlanVersionView {
  id: string;
  planId: string;
  version: number;
  name: string;
  currency: string;
  basePriceMonthly: number | null;
  basePriceAnnual: number | null;
  annualDiscountPct: number | null;
  employeeLimit: number | null;
  branchLimit: number | null;
  kioskLimit: number | null;
  adminLimit: number | null;
  supportLevel: string | null;
  trialDays: number | null;
  featureCodes: FeatureCode[];
  createdByUserId: string | null;
  createdAt: string;
}

/* -------------------------------- Capacity --------------------------------- */

/** A metered resource whose usage is capped by the tenant's plan. */
export const capacityResourceSchema = z.enum(['EMPLOYEE', 'BRANCH', 'KIOSK', 'ADMIN']);
export type CapacityResource = z.infer<typeof capacityResourceSchema>;

/** Usage of one capacity resource against the plan ceiling. */
export interface CapacityUsageView {
  resource: CapacityResource;
  used: number;
  /** Plan ceiling; null = unlimited. */
  limit: number | null;
  /** How many more may be added; null = unlimited. */
  remaining: number | null;
  exceeded: boolean;
}

/** Server-authoritative entitlement + capacity summary for a tenant. */
export interface TenantEntitlementsView {
  companyId: string;
  planCode: string | null;
  planName: string | null;
  status: SubscriptionStatus | 'NONE';
  features: FeatureCode[];
  capacity: CapacityUsageView[];
}

/* ---------------------------- Per-tenant pricing --------------------------- */

/** Per-tenant commercial override (enterprise custom pricing). */
export const tenantPricingOverrideSchema = z.object({
  /** Replaces the plan list price for the term in base USD; null clears it. */
  customBasePriceUsd: z.number().nonnegative().nullable().optional(),
  /** Explicit base amount override for the current term (base USD). */
  baseAmountUsd: z.number().nonnegative().optional(),
  addonAmountUsd: z.number().nonnegative().optional(),
  discountAmountUsd: z.number().nonnegative().optional(),
  chargedCurrency: z.string().length(3).optional(),
});
export type TenantPricingOverrideInput = z.infer<typeof tenantPricingOverrideSchema>;

/* ------------------------------ Subscription lifecycle --------------------- */

/** Upgrade/downgrade a tenant to another plan with an optional proration preview. */
export const subscriptionChangeSchema = z.object({
  planId: uuidSchema,
  billingInterval: billingIntervalSchema.optional(),
  seats: z.number().int().nonnegative().nullable().optional(),
  /** Apply proration to the switch (informational; recorded on the history row). */
  prorate: z.boolean().default(true),
  note: z.string().trim().max(300).nullable().optional(),
});
export type SubscriptionChangeInput = z.infer<typeof subscriptionChangeSchema>;

/** A proration quote for a prospective plan switch. */
export interface ProrationPreviewView {
  fromPlanCode: string;
  fromPlanName: string;
  toPlanCode: string;
  toPlanName: string;
  interval: BillingInterval;
  daysInPeriod: number;
  daysRemaining: number;
  currentAmountUsd: number;
  newAmountUsd: number;
  proratedCreditUsd: number;
  proratedChargeUsd: number;
  amountDueUsd: number;
}

/** Cancel a subscription at period end (default) or immediately. */
export const subscriptionCancelSchema = z.object({
  immediate: z.boolean().default(false),
  reason: z.string().trim().max(300).nullable().optional(),
});
export type SubscriptionCancelInput = z.infer<typeof subscriptionCancelSchema>;

/** Manually transition a subscription's lifecycle status (operator action). */
export const subscriptionTransitionSchema = z.object({
  status: z.enum(['ACTIVE', 'GRACE_PERIOD', 'SUSPENDED', 'PAST_DUE', 'EXPIRED']),
  graceDays: z.number().int().min(0).max(90).nullable().optional(),
  note: z.string().trim().max(300).nullable().optional(),
});
export type SubscriptionTransitionInput = z.infer<typeof subscriptionTransitionSchema>;

/* -------------------------------- Quotations ------------------------------- */

export const quotationStatusSchema = z.enum([
  'DRAFT',
  'PENDING_APPROVAL',
  'APPROVED',
  'REJECTED',
  'SENT',
  'ACCEPTED',
  'EXPIRED',
  'CANCELED',
]);
export type QuotationStatus = z.infer<typeof quotationStatusSchema>;

/** A line on a quotation (plan fee, add-on or discount). */
export const quotationLineSchema = z.object({
  kind: z.enum(['PLAN', 'ADDON', 'DISCOUNT']).default('PLAN'),
  code: z.string().trim().min(1).max(60),
  description: z.string().trim().max(300).nullable().optional(),
  quantity: z.number().positive().default(1),
  /** Unit amount in base USD (for DISCOUNT this is the amount to subtract). */
  unitAmount: z.number().nonnegative(),
});
export type QuotationLineInput = z.infer<typeof quotationLineSchema>;

/** Create/update body for a quotation. */
export const quotationUpsertSchema = z.object({
  companyId: uuidSchema.nullable().optional(),
  prospectName: z.string().trim().min(1).max(160),
  prospectEmail: z.string().email().nullable().optional(),
  planId: uuidSchema.nullable().optional(),
  billingInterval: billingIntervalSchema.default('MONTHLY'),
  currency: z.string().length(3).default('USD'),
  validUntil: z.string().datetime().nullable().optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
  /** Optional catalogue discount rule; its max self-serve pct gates approval. */
  discountRuleCode: z.string().trim().max(60).nullable().optional(),
  /** Ad-hoc discount percentage applied to the subtotal. */
  discountPct: z.number().min(0).max(100).nullable().optional(),
  lines: z.array(quotationLineSchema).min(1),
});
export type QuotationUpsertInput = z.infer<typeof quotationUpsertSchema>;

/** Approve or reject a quotation awaiting a decision. */
export const quotationDecisionSchema = z.object({
  decision: z.enum(['APPROVE', 'REJECT']),
  note: z.string().trim().max(500).nullable().optional(),
});
export type QuotationDecisionInput = z.infer<typeof quotationDecisionSchema>;

/** A rendered line on a quotation. */
export interface QuotationLineView {
  kind: string;
  code: string;
  description: string | null;
  quantity: number;
  unitAmount: number;
  amount: number;
}

export interface QuotationView {
  id: string;
  number: string;
  /** DRAFT | PENDING_APPROVAL | APPROVED | REJECTED | SENT | ACCEPTED | EXPIRED | CANCELED */
  status: QuotationStatus;
  companyId: string | null;
  prospectName: string;
  prospectEmail: string | null;
  planId: string | null;
  planCode: string | null;
  planName: string | null;
  billingInterval: BillingInterval;
  currency: string;
  subtotalUsd: number;
  discountUsd: number;
  totalUsd: number;
  chargedCurrency: string;
  fxRate: number | null;
  chargedTotal: number;
  discountPct: number | null;
  discountRuleCode: string | null;
  /** True when the discount exceeds the self-serve threshold and needs approval. */
  requiresApproval: boolean;
  approvalNote: string | null;
  validUntil: string | null;
  notes: string | null;
  lines: QuotationLineView[];
  createdByUserId: string | null;
  approvedByUserId: string | null;
  createdAt: string;
  updatedAt: string;
}

/* --------------------------- Platform dashboard ---------------------------- */

/** A count grouped by a categorical key (subscription status, quotation status). */
export interface DashboardGroupView {
  key: string;
  count: number;
}

/** Per-plan subscriber count with the monthly-equivalent base-USD value. */
export interface DashboardPlanGroupView {
  planId: string;
  planCode: string;
  planName: string;
  count: number;
  mrrUsd: number;
}

/** A recent tenant signup on the platform. */
export interface DashboardTenantView {
  id: string;
  code: string;
  name: string;
  createdAt: string;
}

/** A recent tenant lifecycle event (plan change, renewal, signup, payment). */
export interface DashboardActivityView {
  id: string;
  companyId: string;
  companyName: string;
  eventType: string;
  summary: string | null;
  createdAt: string;
}

/** A recent sales quotation in the pipeline. */
export interface DashboardQuotationView {
  id: string;
  number: string;
  status: QuotationStatus;
  prospectName: string;
  totalUsd: number;
  requiresApproval: boolean;
  createdAt: string;
}

/** A recent marketing lead captured from the public website. */
export interface DashboardLeadView {
  id: string;
  name: string;
  company: string;
  email: string;
  status: string;
  createdAt: string;
}

/**
 * Product-owner (platform) sales & activity dashboard: revenue collected, the
 * subscription book (by status and plan), recent plan changes, tenant signups,
 * the quotation pipeline and marketing leads.
 *
 * All totals are base-currency USD. Tenants are charged in their own currency
 * after an FX conversion at payment time, so collected revenue is derived from
 * the USD invoice totals, not from per-payment amounts.
 */
export interface PlatformDashboardView {
  generatedAt: string;
  revenue: {
    /** Lifetime collected revenue (paid invoices), base USD. */
    collectedTotalUsd: number;
    /** Collected in the current calendar month, base USD. */
    collectedThisMonthUsd: number;
    /** Issued invoices still awaiting payment, base USD. */
    outstandingUsd: number;
    /** Monthly recurring revenue across entitling subscriptions, base USD. */
    mrrUsd: number;
    /** Annualised recurring revenue (MRR × 12), base USD. */
    arrUsd: number;
  };
  /** Collected counts and USD amounts grouped by payment provider. */
  paymentsByProvider: Array<{ provider: string; count: number; collectedUsd: number }>;
  tenants: {
    total: number;
    newThisMonth: number;
  };
  subscriptions: {
    /** Subscriptions in an entitling state (trial, active, past due, grace). */
    active: number;
    byStatus: DashboardGroupView[];
    byPlan: DashboardPlanGroupView[];
  };
  quotations: {
    total: number;
    pendingApproval: number;
    /** Open pipeline value (draft → sent), base USD. */
    openValueUsd: number;
    byStatus: DashboardGroupView[];
  };
  leads: {
    total: number;
    newCount: number;
  };
  recentPlanChanges: DashboardActivityView[];
  recentTenants: DashboardTenantView[];
  recentQuotations: DashboardQuotationView[];
  recentLeads: DashboardLeadView[];
  recentActivity: DashboardActivityView[];
}
