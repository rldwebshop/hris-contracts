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
