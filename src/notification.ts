import { z } from 'zod';
import { paginationQuerySchema } from './common';

export const notificationQuerySchema = paginationQuerySchema.extend({
  status: z.enum(['QUEUED', 'SENT', 'FAILED', 'READ']).optional(),
  unreadOnly: z.coerce.boolean().optional(),
});
export type NotificationQuery = z.infer<typeof notificationQuerySchema>;

export interface NotificationView {
  id: string;
  type: string;
  title: string;
  body: string | null;
  data: Record<string, unknown> | null;
  channel: string;
  status: string;
  readAt: string | null;
  createdAt: string;
}
