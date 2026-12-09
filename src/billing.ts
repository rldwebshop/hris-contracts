import { z } from 'zod';
import { uuidSchema } from './common';
import { featureCodeSchema, type FeatureCode } from './tenant';

/* ------------------------------- Subscriptions ------------------------------ */

export const billingIntervalSchema = z.enum(['MONTHLY', 'ANNUAL']);
export type BillingInterval = z.infer<typeof billingIntervalSchema>;

/**
 * Lifecycle of a tenant subscription. GRACE_PERIOD follows a failed renewal
 * (the tenant keeps access until `graceEndsAt`); SUSPENDED revokes access;
 * EXPIRED is terminal for a lapsed subscription.
 */
export const subscriptionStatusSchema = z.enum([
  'TRIALING',
  'ACTIVE',
  'PAST_DUE',
  'GRACE_PERIOD',
  'SUSPENDED',
  'PAUSED',
  'CANCELED',
  'EXPIRED',
]);
export type SubscriptionStatus = z.infer<typeof subscriptionStatusSchema>;

/** Statuses under which a subscription still entitles the tenant to features. */
export const ENTITLING_SUBSCRIPTION_STATUSES: SubscriptionStatus[] = [
  'TRIALING',
  'ACTIVE',
  'PAST_DUE',
  'GRACE_PERIOD',
];

/**
 * Payment provider that holds the subscription. MANUAL is the built-in
 * provider: the product owner invoices the tenant out-of-band and records the
 * subscription directly. The hosted payment gateways are pluggable adapters
 * that activate only when their credentials are configured.
 */
export const billingProviderSchema = z.enum([
  'MANUAL',
  'STRIPE',
  'PAYMONGO',
  'PAYPAL',
  'NOWPAYMENTS',
]);
export type BillingProviderCode = z.infer<typeof billingProviderSchema>;

/**
 * Payment methods the self-service checkout can present. CARD is a card
 * payment (Stripe, or PayMongo when Stripe is not configured); EWALLET is a
 * single PayMongo-hosted method that offers GCash, Maya and card on its page
 * so the payer picks the e-wallet there. PAYPAL and CRYPTO use PayPal Checkout
 * and NOWPayments hosted invoices.
 */
export const paymentMethodSchema = z.enum(['CARD', 'EWALLET', 'PAYPAL', 'CRYPTO']);
export type PaymentMethod = z.infer<typeof paymentMethodSchema>;

/** Canonical payment-method list, in the order checkout presents them. */
export const paymentMethods: readonly PaymentMethod[] = paymentMethodSchema.options;

/** A payment option the checkout can offer, with the provider that fulfils it. */
export interface PaymentMethodOption {
  method: PaymentMethod;
  provider: BillingProviderCode;
}

/**
 * A payment method as shown in the platform console. `provider` is the gateway
 * that fulfils the method once it holds credentials (null when unconfigured),
 * and `enabled` is whether the platform owner has switched it on. Checkout only
 * offers a method when it is enabled and its provider is configured.
 */
export interface PaymentMethodConfigView {
  method: PaymentMethod;
  provider: BillingProviderCode | null;
  enabled: boolean;
}

/** Body for switching a single payment method on or off. */
export const paymentMethodConfigUpdateSchema = z.object({
  enabled: z.boolean(),
});
export type PaymentMethodConfigUpdateInput = z.infer<typeof paymentMethodConfigUpdateSchema>;

/** Body for starting a hosted checkout: which method the tenant chose. */
export const checkoutRequestSchema = z.object({
  method: paymentMethodSchema.default('CARD'),
});
export type CheckoutRequestInput = z.infer<typeof checkoutRequestSchema>;

/** Body for a paid self-service upgrade checkout. */
export const upgradeCheckoutRequestSchema = z.object({
  planId: uuidSchema,
  method: paymentMethodSchema,
});
export type UpgradeCheckoutRequestInput = z.infer<typeof upgradeCheckoutRequestSchema>;

/* ---------------------------------- Plans ---------------------------------- */

/**
 * A plan is a flat-priced commercial package. Published prices are global list
 * prices in the base currency (USD); the tenant is charged in its own currency
 * after an FX conversion at payment time. Capacity limits (employee/branch/
 * kiosk/admin) are enforced server-side — null means unlimited (custom plans).
 */
export const planUpsertSchema = z.object({
  code: z.string().trim().min(1).max(40),
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(400).optional().nullable(),
  currency: z.string().length(3).default('USD'),
  /** Flat list price per month in the base currency; null = "contact sales". */
  basePriceMonthly: z.number().nonnegative().nullable().optional(),
  /** Flat list price per year in the base currency; null = no annual option. */
  basePriceAnnual: z.number().nonnegative().nullable().optional(),
  /** Advertised annual saving, e.g. 16.67 for ~2 months free. */
  annualDiscountPct: z.number().min(0).max(100).nullable().optional(),
  /** Included employee capacity; null = unlimited. */
  employeeLimit: z.number().int().nonnegative().nullable().optional(),
  branchLimit: z.number().int().nonnegative().nullable().optional(),
  kioskLimit: z.number().int().nonnegative().nullable().optional(),
  adminLimit: z.number().int().nonnegative().nullable().optional(),
  /** Support tier label (e.g. "Email", "Priority", "Dedicated"). */
  supportLevel: z.string().trim().max(60).nullable().optional(),
  /** Free-trial length offered on self-service signup, in days. */
  trialDays: z.number().int().nonnegative().nullable().optional(),
  /** Feature codes bundled in the plan, granted to the tenant on subscribe. */
  features: z.array(featureCodeSchema).default([]),
  isActive: z.boolean().default(true),
  isArchived: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
});
export type PlanUpsertInput = z.infer<typeof planUpsertSchema>;

export const planPatchSchema = planUpsertSchema.partial();
export type PlanPatchInput = z.infer<typeof planPatchSchema>;

export interface PlanView {
  id: string;
  code: string;
  name: string;
  description: string | null;
  /** Base listing currency — global USD. */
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
  features: FeatureCode[];
  isActive: boolean;
  isArchived: boolean;
  /** Monotonic version, bumped on each published pricing change. */
  version: number;
  sortOrder: number;
  /** Number of tenants currently subscribed to this plan. */
  subscriberCount: number;
  createdAt: string;
  updatedAt: string;
}

/* ------------------------------ Subscription ------------------------------- */

export const subscriptionUpsertSchema = z.object({
  planId: uuidSchema,
  /** Contracted employee capacity; null = use the plan's default cap. */
  seats: z.number().int().nonnegative().nullable().optional(),
  status: subscriptionStatusSchema.optional(),
  provider: billingProviderSchema.optional(),
  billingInterval: billingIntervalSchema.optional(),
  /** Currency the tenant is billed in (FX-converted from the USD list price). */
  chargedCurrency: z.string().length(3).optional(),
  trialEndsAt: z.string().datetime().nullable().optional(),
  currentPeriodStart: z.string().datetime().nullable().optional(),
  currentPeriodEnd: z.string().datetime().nullable().optional(),
  graceEndsAt: z.string().datetime().nullable().optional(),
  /** Whether the subscription recharges each period (default on). */
  autoRenew: z.boolean().optional(),
  cancelAtPeriodEnd: z.boolean().optional(),
});
export type SubscriptionUpsertInput = z.infer<typeof subscriptionUpsertSchema>;

/** Body for the tenant's own auto-renew switch and period-end cancellation. */
export const subscriptionAutoRenewSchema = z.object({
  autoRenew: z.boolean(),
});
export type SubscriptionAutoRenewInput = z.infer<typeof subscriptionAutoRenewSchema>;

export interface SubscriptionView {
  id: string;
  companyId: string;
  planId: string;
  planCode: string;
  planName: string;
  status: SubscriptionStatus;
  /** Contracted employee capacity, or null when the plan cap applies. */
  seats: number | null;
  billingInterval: BillingInterval;
  provider: BillingProviderCode;
  /** True when the selected provider has the credentials it needs. */
  providerConfigured: boolean;
  providerSubscriptionId: string | null;
  /** Currency the tenant is billed in (base pricing is USD). */
  chargedCurrency: string;
  /** List price for the term in base USD, before add-ons/discounts. */
  baseAmountUsd: number;
  addonAmountUsd: number;
  discountAmountUsd: number;
  trialEndsAt: string | null;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  /** End of the collection grace window when PAST_DUE / GRACE_PERIOD. */
  graceEndsAt: string | null;
  /** Whether the subscription recharges each period (default on). */
  autoRenew: boolean;
  cancelAtPeriodEnd: boolean;
  canceledAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * A hosted checkout session the browser is redirected to so the tenant can
 * enter payment details. `url` points at the payment provider's hosted page;
 * the subscription is only flipped to ACTIVE once the provider's webhook
 * confirms payment.
 */
export interface CheckoutSessionView {
  provider: BillingProviderCode;
  method: PaymentMethod;
  url: string;
}

/**
 * Tenant-facing billing overview: the contracted plan, capacity usage against
 * the plan limits, and the period total quoted in both the base currency (USD)
 * and the tenant's charged currency. The USD list price is converted at the
 * current FX rate; the actual amount is authoritative on the provider record.
 */
export interface TenantBillingView {
  planId: string | null;
  planCode: string | null;
  planName: string | null;
  /** Base listing currency — global USD. */
  currency: string;
  billingInterval: BillingInterval;
  status: SubscriptionStatus | 'NONE';
  /** Plan employee capacity; null = unlimited. */
  employeeLimit: number | null;
  branchLimit: number | null;
  kioskLimit: number | null;
  adminLimit: number | null;
  /** Active employees — usage against `employeeLimit`. */
  activeEmployeeCount: number;
  /** USD list price for the current term, before add-ons/discounts. */
  baseAmountUsd: number;
  addonAmountUsd: number;
  discountAmountUsd: number;
  /** Net period total in base USD (base + add-ons − discount). */
  periodTotalUsd: number;
  /** Currency the tenant is charged in. */
  chargedCurrency: string;
  /** FX rate used (charged currency per 1 USD); null = same as base. */
  fxRate: number | null;
  /** Period total converted into the tenant's charged currency. */
  periodTotalCharged: number;
  features: FeatureCode[];
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  graceEndsAt: string | null;
  /** Whether the subscription recharges each period (default on). */
  autoRenew: boolean;
  cancelAtPeriodEnd: boolean;
  /** True when a payment provider is configured, so self-service checkout is offered. */
  paymentConfigured: boolean;
  /** Payment options currently available for self-service checkout. */
  paymentMethods: PaymentMethodOption[];
}

/* --------------------------- Configurable catalog -------------------------- */

/** Feature catalogue entry, used by the plan editor and entitlements UI. */
export interface FeatureCatalogView {
  id: string;
  code: FeatureCode;
  name: string;
  description: string | null;
  category: string | null;
  /** Whether the feature is metered by a numeric limit. */
  hasLimit: boolean;
  defaultLimit: number | null;
  sortOrder: number;
  isActive: boolean;
}

/** A purchasable add-on available to tenants on top of their plan. */
export interface AddonCatalogView {
  id: string;
  code: string;
  name: string;
  description: string | null;
  currency: string;
  priceMonthly: number;
  priceAnnual: number | null;
  billingInterval: BillingInterval;
  /** Feature codes unlocked by this add-on. */
  featureCodes: FeatureCode[];
  isActive: boolean;
  sortOrder: number;
}

export const discountTypeSchema = z.enum(['PERCENTAGE', 'FLAT']);
export type DiscountType = z.infer<typeof discountTypeSchema>;

/**
 * A configurable discount rule. `maxSelfServePct` is the largest percentage a
 * sales rep may apply without approval; a higher discount requires approval.
 */
export interface DiscountRuleView {
  id: string;
  code: string;
  name: string;
  type: DiscountType;
  /** Percent (e.g. 15) or flat base-currency amount, per `type`. */
  value: number;
  maxSelfServePct: number | null;
  isActive: boolean;
  validFrom: string | null;
  validUntil: string | null;
}

export interface DiscountRuleUpsertInput {
  code: string;
  name: string;
  type: DiscountType;
  value: number;
  maxSelfServePct?: number | null;
  isActive?: boolean;
  validFrom?: string | null;
  validUntil?: string | null;
}

/** FX rate used to convert the global USD list price into a tenant currency. */
export interface CurrencyRateView {
  id: string;
  code: string;
  /** Units of this currency per 1 USD. */
  ratePerUsd: number;
  isActive: boolean;
}

/**
 * Result of refreshing the FX catalogue from a live rates provider. `updated`
 * carries the curated rows that were refreshed (with their new rates);
 * `skipped` lists curated currencies the provider did not return, left as-is.
 */
export interface CurrencyRateSyncResult {
  /** Provider endpoint the rates were pulled from. */
  source: string;
  /** When the sync ran (server clock). */
  fetchedAt: string;
  /** The provider's own last-refresh timestamp, when it reports one. */
  providerUpdatedAt: string | null;
  /** Curated currencies refreshed from the provider. */
  updated: CurrencyRateView[];
  /** Curated currencies the provider did not return (left unchanged). */
  skipped: string[];
}

export interface CurrencyRateUpsertInput {
  code: string;
  ratePerUsd: number;
  isActive?: boolean;
}

/* --------------------------- Subscription details -------------------------- */

/** A purchased add-on on a tenant subscription. */
export interface SubscriptionAddonView {
  id: string;
  addonId: string;
  addonCode: string;
  addonName: string;
  quantity: number;
  /** Locked unit price at purchase, in base USD. */
  unitPrice: number;
  status: string;
  activatedAt: string;
  canceledAt: string | null;
}

/** A single line item on a subscription (plan fee, add-on, or discount). */
export interface SubscriptionItemView {
  id: string;
  /** PLAN | ADDON | DISCOUNT */
  kind: string;
  code: string;
  description: string | null;
  quantity: number;
  unitAmount: number;
  amount: number;
  currency: string;
}

/** Point-in-time snapshot of a tenant's usage against plan limits. */
export interface SubscriptionUsageSnapshotView {
  id: string;
  periodStart: string;
  periodEnd: string;
  activeEmployees: number;
  totalUsers: number;
  branchCount: number;
  kioskCount: number;
  createdAt: string;
}

/** An immutable subscription lifecycle event for a tenant. */
export interface SubscriptionHistoryView {
  id: string;
  /** CREATED | UPGRADED | DOWNGRADED | RENEWED | SUSPENDED | ... */
  eventType: string;
  fromPlanId: string | null;
  toPlanId: string | null;
  summary: string | null;
  actorUserId: string | null;
  createdAt: string;
}

/** A line item on an invoice-style billing record. */
export interface BillingLineItem {
  kind: string;
  code: string;
  description: string | null;
  quantity: number;
  unitAmount: number;
  amount: number;
}

/** An invoice-style billing record for a tenant. */
export interface BillingRecordView {
  id: string;
  number: string;
  /** DRAFT | ISSUED | PAID | VOID */
  status: string;
  subtotalUsd: number;
  discountUsd: number;
  totalUsd: number;
  chargedCurrency: string;
  chargedTotal: number;
  fxRate: number | null;
  periodStart: string | null;
  periodEnd: string | null;
  issuedAt: string | null;
  paidAt: string | null;
  dueAt: string | null;
  lineItems: BillingLineItem[];
  createdAt: string;
}

/** A recorded payment against a billing record (manual or gateway). */
export interface PaymentRecordView {
  id: string;
  billingRecordId: string | null;
  provider: BillingProviderCode;
  amount: number;
  currency: string;
  status: string;
  reference: string | null;
  paidAt: string;
}
