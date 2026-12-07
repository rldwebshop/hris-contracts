import { z } from 'zod';
import { uuidSchema } from './common';
import { featureCodeSchema, type FeatureCode } from './tenant';

/* ------------------------------- Subscriptions ------------------------------ */

export const billingIntervalSchema = z.enum(['MONTHLY', 'ANNUAL']);
export type BillingInterval = z.infer<typeof billingIntervalSchema>;

export const subscriptionStatusSchema = z.enum([
  'TRIALING',
  'ACTIVE',
  'PAST_DUE',
  'PAUSED',
  'CANCELED',
]);
export type SubscriptionStatus = z.infer<typeof subscriptionStatusSchema>;

/**
 * Payment provider that holds the subscription. MANUAL is the built-in
 * provider: the product owner invoices the tenant out-of-band and records the
 * subscription directly. STRIPE and PAYMONGO are pluggable adapters that only
 * activate when their credentials are configured.
 */
export const billingProviderSchema = z.enum(['MANUAL', 'STRIPE', 'PAYMONGO']);
export type BillingProviderCode = z.infer<typeof billingProviderSchema>;

/**
 * Payment methods the self-service checkout can present. CARD is a card
 * payment (Stripe, or PayMongo when Stripe is not configured); GCASH and MAYA
 * are Philippine e-wallets fulfilled through PayMongo.
 */
export const paymentMethodSchema = z.enum(['CARD', 'GCASH', 'MAYA']);
export type PaymentMethod = z.infer<typeof paymentMethodSchema>;

/** A payment option the checkout can offer, with the provider that fulfils it. */
export interface PaymentMethodOption {
  method: PaymentMethod;
  provider: BillingProviderCode;
}

/** Body for starting a hosted checkout: which method the tenant chose. */
export const checkoutRequestSchema = z.object({
  method: paymentMethodSchema.default('CARD'),
});
export type CheckoutRequestInput = z.infer<typeof checkoutRequestSchema>;

/* ---------------------------------- Plans ---------------------------------- */

export const planUpsertSchema = z.object({
  code: z.string().trim().min(1).max(40),
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(400).optional().nullable(),
  currency: z.string().length(3).default('PHP'),
  /** Base price charged per active-employee seat for the billing interval. */
  pricePerSeat: z.number().nonnegative(),
  billingInterval: billingIntervalSchema.default('MONTHLY'),
  /** Add-on features included in the plan, granted to the tenant on subscribe. */
  features: z.array(featureCodeSchema).default([]),
  isActive: z.boolean().default(true),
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
  currency: string;
  pricePerSeat: number;
  billingInterval: BillingInterval;
  features: FeatureCode[];
  isActive: boolean;
  sortOrder: number;
  /** Number of tenants currently subscribed to this plan. */
  subscriberCount: number;
  createdAt: string;
  updatedAt: string;
}

/* ------------------------------ Subscription ------------------------------- */

export const subscriptionUpsertSchema = z.object({
  planId: uuidSchema,
  /** Contracted seats; null means metered — bill the active-employee count. */
  seats: z.number().int().nonnegative().nullable().optional(),
  status: subscriptionStatusSchema.optional(),
  provider: billingProviderSchema.optional(),
  billingInterval: billingIntervalSchema.optional(),
  trialEndsAt: z.string().datetime().nullable().optional(),
  currentPeriodStart: z.string().datetime().nullable().optional(),
  currentPeriodEnd: z.string().datetime().nullable().optional(),
  cancelAtPeriodEnd: z.boolean().optional(),
});
export type SubscriptionUpsertInput = z.infer<typeof subscriptionUpsertSchema>;

export interface SubscriptionView {
  id: string;
  companyId: string;
  planId: string;
  planCode: string;
  planName: string;
  status: SubscriptionStatus;
  /** Contracted seats, or null when the plan is billed on actual usage. */
  seats: number | null;
  billingInterval: BillingInterval;
  provider: BillingProviderCode;
  /** True when the selected provider has the credentials it needs. */
  providerConfigured: boolean;
  providerSubscriptionId: string | null;
  trialEndsAt: string | null;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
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
 * Tenant-facing billing overview: the contracted plan, the metered seat count
 * and an estimated amount for the current period. Estimates are informational —
 * the product owner invoices on the authoritative provider record.
 */
export interface TenantBillingView {
  planId: string | null;
  planCode: string | null;
  planName: string | null;
  currency: string;
  pricePerSeat: number;
  billingInterval: BillingInterval;
  status: SubscriptionStatus | 'NONE';
  /** Contracted seats, or null when billed on metered usage. */
  seats: number | null;
  /** Active employees — the seat basis the tenant is metered on. */
  activeEmployeeCount: number;
  /** Seats actually billed this period: contracted seats, else active count. */
  billableSeats: number;
  /** Informational estimate: billableSeats × pricePerSeat. */
  estimatedPeriodTotal: number;
  features: FeatureCode[];
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  /** True when a payment provider is configured, so self-service checkout is offered. */
  paymentConfigured: boolean;
  /** Payment options currently available for self-service checkout. */
  paymentMethods: PaymentMethodOption[];
}
