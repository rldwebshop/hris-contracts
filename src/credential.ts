import { z } from 'zod';
import { uuidSchema } from './common';

export const credentialIssueSchema = z.object({
  employeeId: uuidSchema,
  label: z.string().max(120).optional().nullable(),
  expiresAt: z.string().datetime().optional().nullable(),
});
export type CredentialIssueInput = z.infer<typeof credentialIssueSchema>;

export const credentialRevokeSchema = z.object({
  reason: z.string().min(1).max(500),
});
export type CredentialRevokeInput = z.infer<typeof credentialRevokeSchema>;

export const credentialReissueSchema = z.object({
  label: z.string().max(120).optional().nullable(),
  expiresAt: z.string().datetime().optional().nullable(),
  reason: z.string().min(1).max(500),
});
export type CredentialReissueInput = z.infer<typeof credentialReissueSchema>;

export interface CredentialIssuedResult {
  credentialId: string;
  employeeId: string;
  /** Stable printable QR token. Returned only at issue/reissue time; its hash is stored. */
  token: string;
  status: string;
  issuedAt: string;
  expiresAt: string | null;
}

export interface CredentialSummary {
  id: string;
  employeeId: string;
  status: string;
  label: string | null;
  issuedAt: string;
  expiresAt: string | null;
  revokedAt: string | null;
  lastUsedAt: string | null;
  /** Whether a stable printable QR token has been generated for this credential. */
  hasPrintableToken: boolean;
}
