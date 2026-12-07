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
  /**
   * Ready-to-use, device-scoped enrollment URL. Opening it on the terminal
   * auto-configures and bootstraps that exact device/tenant/branch — no manual
   * settings entry. It embeds the device secret, which can be re-displayed at
   * any time via `GET /kiosks/:id/enrollment`.
   */
  enrollmentUrl: string;
}

/**
 * A device's enrollment URL, retrievable at any time (not just once at
 * registration). The terminal opens it to auto-configure itself.
 */
export interface KioskEnrollment {
  deviceId: string;
  deviceCode: string;
  enrollmentUrl: string;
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

/* --------------------------- Tenant kiosk settings -------------------------- */

/**
 * Per-tenant / per-branch kiosk configuration, part of the KIOSK_ATTENDANCE
 * add-on. Omitting `branchId` targets the tenant-wide default; supplying one
 * targets a branch override.
 */
export const kioskSettingUpdateSchema = z.object({
  branchId: uuidSchema.optional().nullable(),
  displayName: z.string().max(150).optional().nullable(),
  qrEnabled: z.boolean().optional(),
  faceEnabled: z.boolean().optional(),
  /** Minimum cosine similarity for a face match (0..1). */
  faceThreshold: z.number().min(0).max(1).optional().nullable(),
  duplicateThresholdSeconds: z.number().int().min(0).max(3600).optional().nullable(),
  config: z.record(z.string(), z.unknown()).optional().nullable(),
});
export type KioskSettingUpdateInput = z.infer<typeof kioskSettingUpdateSchema>;

export const kioskSettingQuerySchema = z.object({
  branchId: uuidSchema.optional(),
});
export type KioskSettingQuery = z.infer<typeof kioskSettingQuerySchema>;

/** Effective kiosk configuration resolved for a branch (or the tenant default). */
export interface KioskSettingView {
  id: string | null;
  branchId: string | null;
  displayName: string | null;
  /** Signed URL — kiosk logo falls back to the company logo when unset. */
  logoUrl: string | null;
  qrEnabled: boolean;
  faceEnabled: boolean;
  faceThreshold: number | null;
  duplicateThresholdSeconds: number | null;
  config: Record<string, unknown> | null;
  /** Which level the effective values came from. */
  scope: 'BRANCH' | 'TENANT';
}

/**
 * Bootstrap query sent by a terminal on start-up to fetch its configuration.
 * A terminal identifies itself either with its `deviceCode` (legacy) or with the
 * `token` embedded in its unique enrollment URL — exactly one is required.
 */
export const kioskBootstrapQuerySchema = z
  .object({
    deviceCode: z.string().min(1).max(64).optional(),
    /** Enrollment token from the per-device enrollment URL (the device secret). */
    token: z.string().min(10).max(500).optional(),
  })
  .refine((value) => Boolean(value.token) || Boolean(value.deviceCode), {
    message: 'Provide either a token or a deviceCode',
    path: ['token'],
  });
export type KioskBootstrapQuery = z.infer<typeof kioskBootstrapQuerySchema>;

/**
 * Everything a kiosk terminal needs at start-up: its tenant branding, branch,
 * effective settings and the tenant's enabled features. Public route — the
 * device identifies itself with its device code or enrollment token.
 */
export interface KioskBootstrap {
  deviceId: string;
  deviceCode: string;
  deviceName: string;
  company: {
    id: string;
    name: string;
    brandColor: string | null;
    logoUrl: string | null;
  };
  branch: { id: string; name: string } | null;
  settings: KioskSettingView;
  /** Enabled add-on features for the tenant (e.g. QR_CREDENTIALS). */
  features: string[];
}
