import { z } from 'zod';
import { isoDateSchema, paginationQuerySchema, uuidSchema } from './common';

export const auditLogQuerySchema = paginationQuerySchema.extend({
  actorId: uuidSchema.optional(),
  entityType: z.string().max(64).optional(),
  entityId: z.string().max(64).optional(),
  action: z.string().max(128).optional(),
  from: isoDateSchema.optional(),
  to: isoDateSchema.optional(),
});
export type AuditLogQuery = z.infer<typeof auditLogQuerySchema>;
