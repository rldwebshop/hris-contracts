import { z } from 'zod';
import { paginationQuerySchema, uuidSchema } from './common';
import { attendanceActionSchema, type AttendanceAction } from './attendance';

export const kioskCreateSchema = z.object({
  deviceCode: z.string().min(1).max(64),
  name: z.string().min(1).max(150),
  branchId: uuidSchema.optional().nullable(),
  provider: z.string().max(64).default('generic'),
  model: z.string().max(120).optional().nullable(),
  serialNumber: z.string().max(120).optional().nullable(),
  firmwareVersion: z.string().max(64).optional().nullable(),
  config: z.record(z.string(), z.unknown()).optional(),
});
export type KioskCreateInput = z.infer<typeof kioskCreateSchema>;

export const kioskUpdateSchema = kioskCreateSchema.partial().extend({
  status: z.enum(['PENDING', 'ACTIVE', 'INACTIVE', 'DECOMMISSIONED']).optional(),
});
export type KioskUpdateInput = z.infer<typeof kioskUpdateSchema>;

export const kioskListQuerySchema = paginationQuerySchema.extend({
  branchId: uuidSchema.optional(),
  status: z.enum(['PENDING', 'ACTIVE', 'INACTIVE', 'DECOMMISSIONED']).optional(),
});
export type KioskListQuery = z.infer<typeof kioskListQuerySchema>;

export interface KioskRegisteredResult {
  deviceId: string;
  deviceCode: string;
  /** Device secret returned ONCE at registration; only its hash is stored. */
  deviceSecret: string;
}

/** Payload sent by a physical/simulated kiosk to POST /attendance/kiosk-events. */
export const kioskEventSchema = z.object({
  deviceCode: z.string().min(1).max(64).optional(),
  action: attendanceActionSchema,
  credentialToken: z.string().min(10).max(500),
  deviceEventTime: z.string().datetime(),
  /**
   * LIVE    - sent while the terminal is online; the server timestamp is
   *           authoritative and the device timestamp is kept for audit only.
   * OFFLINE - captured without connectivity and flushed later; the device
   *           timestamp is authoritative because the server only observes the
   *           upload moment.
   */
  captureMode: z.enum(['LIVE', 'OFFLINE']).default('LIVE'),
  providerEventId: z.string().max(128).optional(),
  idempotencyKey: z.string().min(8).max(128),
  metadata: z.record(z.string(), z.unknown()).optional(),
});
export type KioskEventInput = z.infer<typeof kioskEventSchema>;

/** Offline flush: many captured events delivered in one device-authenticated request. */
export const kioskEventBatchSchema = z.object({
  events: z.array(kioskEventSchema).min(1).max(100),
});
export type KioskEventBatchInput = z.infer<typeof kioskEventBatchSchema>;

export interface KioskEventBatchResult {
  results: Array<{ index: number; idempotencyKey: string; result: KioskEventResult }>;
}

export interface KioskEventResult {
  accepted: boolean;
  status: 'ACCEPTED' | 'REJECTED' | 'DUPLICATE';
  action?: AttendanceAction;
  employeeName?: string;
  employeeNumber?: string;
  message: string;
  occurredAt?: string;
  rejectionCode?: string;
  /** How the employee was identified: QR credential or face (1:N). */
  verificationMethod?: 'QR' | 'FACE';
  /** Cosine similarity for a face match (face punches only). */
  similarity?: number;
}

/** Provider-agnostic terminal adapter contract (Section 6.5). */
export interface DeviceHealth {
  online: boolean;
  latencyMs?: number;
  firmwareVersion?: string;
  checkedAt: string;
}
export interface DeviceInfo {
  deviceCode: string;
  provider: string;
  model?: string;
  serialNumber?: string;
  firmwareVersion?: string;
}
export interface NormalizedKioskEvent {
  deviceCode?: string;
  action: AttendanceAction;
  credentialToken: string;
  deviceEventTime: Date;
  providerEventId?: string;
  idempotencyKey: string;
  metadata?: Record<string, unknown>;
}
export interface AttendanceTerminalProvider {
  verifyConnection(): Promise<DeviceHealth>;
  parseIncomingEvent(payload: unknown): NormalizedKioskEvent;
  getDeviceInfo?(): Promise<DeviceInfo>;
}
