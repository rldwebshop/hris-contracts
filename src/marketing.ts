import { z } from 'zod';

/* --------------------------------- Leads ---------------------------------- */

/**
 * "Request a demo" lead captured by the public marketing website. Submitted to
 * the unauthenticated POST /marketing/leads endpoint. `employees` is a free-text
 * band (e.g. "1-10", "51-200") so the marketing site can evolve its options
 * without an API change.
 */
export const marketingLeadCreateSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  company: z.string().trim().min(1).max(160),
  employees: z.string().max(40),
  message: z.string().max(2000).optional(),
});
export type MarketingLeadCreateInput = z.infer<typeof marketingLeadCreateSchema>;

/* --------------------------------- Plans ---------------------------------- */

/**
 * Marketing-facing pricing plan rendered by the public website's pricing page.
 * `priceMonthly` is the flat list price per month in the base currency (USD);
 * null marks a "custom"/enterprise plan that is quoted on request. Capacity is
 * expressed as an included-employee allowance (null = unlimited).
 */
export const marketingPlanSchema = z.object({
  id: z.string(),
  name: z.string(),
  priceMonthly: z.number().nullable(),
  priceAnnual: z.number().nullable(),
  currency: z.string(),
  unit: z.string(),
  description: z.string(),
  employeeLimit: z.number().nullable(),
  trialDays: z.number().int().nonnegative().nullable(),
  supportLevel: z.string().nullable(),
  featured: z.boolean(),
  features: z.array(z.string()),
  cta: z.string(),
});
export type MarketingPlan = z.infer<typeof marketingPlanSchema>;
