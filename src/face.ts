import { z } from 'zod';
import { attendanceActionSchema } from './attendance';

/**
 * Face recognition contracts (approved change request — biometric attendance).
 *
 * Design: the terminal computes the face embedding on-device; live camera frames
 * are never streamed. The descriptor vector (and, at enrollment, an optional
 * small face crop kept so the employee can review the image on file) travels
 * over the wire and the server stores both encrypted at rest (AES-256-GCM). A
 * face-only punch is a 1:N identification, while QR remains an independent
 * alternative credential.
 */

/** Embedding model identifier. Must match between enrolment and verification. */
export const FACE_EMBEDDING_MODEL = 'face-api.facerecognition.v1';

/** Dimensionality of the descriptor produced by {@link FACE_EMBEDDING_MODEL}. */
export const FACE_EMBEDDING_DIMENSIONS = 128;

/**
 * A face descriptor: a fixed-length float vector. Bounded so a malformed or
 * hostile payload cannot exhaust the server.
 */
export const faceEmbeddingSchema = z
  .array(z.number().finite().min(-1_000).max(1_000))
  .min(64)
  .max(2048);
export type FaceEmbedding = z.infer<typeof faceEmbeddingSchema>;

/* ------------------------------ Enrollment ------------------------------ */

export const faceEnrollSchema = z.object({
  embedding: faceEmbeddingSchema,
  model: z.string().min(1).max(64).default(FACE_EMBEDDING_MODEL),
  /** 0..1 detector quality score; audit only. */
  quality: z.number().min(0).max(1).optional(),
  /** Active-liveness challenge must have passed before a template is stored. */
  livenessPassed: z.literal(true),
  /** Explicit Data Privacy Act consent to store a biometric template. */
  consentAccepted: z.literal(true),
});
export type FaceEnrollInput = z.infer<typeof faceEnrollSchema>;

export type FaceTemplateState = 'NONE' | 'ACTIVE' | 'REVOKED';

/** Self-service enrolment status for the authenticated employee. */
export interface FaceEnrollmentStatus {
  enrolled: boolean;
  state: FaceTemplateState;
  model?: string | null;
  dimensions?: number | null;
  quality?: number | null;
  consentAcceptedAt?: string | null;
  enrolledAt?: string | null;
  lastVerifiedAt?: string | null;
}

export interface FaceRevokeResult {
  revoked: boolean;
  employeeId: string;
}

/* ---------------------------- Kiosk ingress ----------------------------- */

/**
 * A face-only punch: the terminal captured a face, computed the embedding on
 * device, and asks the API to identify the employee (1:N) and record the punch.
 * No credential token is supplied — QR is an alternative, not a prerequisite.
 */
export const kioskFaceEventSchema = z.object({
  deviceCode: z.string().min(1).max(64).optional(),
  action: attendanceActionSchema,
  embedding: faceEmbeddingSchema,
  model: z.string().min(1).max(64).default(FACE_EMBEDDING_MODEL),
  livenessPassed: z.boolean(),
  deviceEventTime: z.string().datetime(),
  captureMode: z.enum(['LIVE', 'OFFLINE']).default('LIVE'),
  providerEventId: z.string().max(128).optional(),
  idempotencyKey: z.string().min(8).max(128),
  metadata: z.record(z.string(), z.unknown()).optional(),
});
export type KioskFaceEventInput = z.infer<typeof kioskFaceEventSchema>;

/** Offline flush for face captures, mirroring the QR batch endpoint. */
export const kioskFaceEventBatchSchema = z.object({
  events: z.array(kioskFaceEventSchema).min(1).max(100),
});
export type KioskFaceEventBatchInput = z.infer<typeof kioskFaceEventBatchSchema>;

/** Rejection codes surfaced for face-specific failures (in KioskEventResult). */
export const FACE_REJECTION_CODES = {
  NO_FACE_DETECTED: 'NO_FACE_DETECTED',
  LIVENESS_FAILED: 'LIVENESS_FAILED',
  FACE_NOT_ENROLLED: 'FACE_NOT_ENROLLED',
  FACE_MISMATCH: 'FACE_MISMATCH',
  FACE_AMBIGUOUS: 'FACE_AMBIGUOUS',
  EMBEDDING_MODEL_MISMATCH: 'EMBEDDING_MODEL_MISMATCH',
  /** Face punches require an activated terminal (QR-gated activation). */
  KIOSK_NOT_ACTIVATED: 'KIOSK_NOT_ACTIVATED',
} as const;
export type FaceRejectionCode = (typeof FACE_REJECTION_CODES)[keyof typeof FACE_REJECTION_CODES];

/** 1:N identification outcome returned by the matching engine. */
export type FaceIdentifyOutcome = 'MATCH' | 'NO_MATCH' | 'AMBIGUOUS' | 'NOT_ENROLLED' | 'MODEL_MISMATCH';

export interface FaceIdentifyResult {
  outcome: FaceIdentifyOutcome;
  employeeId?: string;
  templateId?: string;
  /** Cosine similarity of the winning candidate (0..1). */
  similarity?: number;
  candidateCount: number;
}
