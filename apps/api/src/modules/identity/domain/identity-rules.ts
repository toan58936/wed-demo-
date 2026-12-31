import { createHash, randomBytes } from 'node:crypto';

export const INVITATION_TTL_MS = 24 * 60 * 60 * 1000;
export const MIN_PASSWORD_LENGTH = 15;
export const MAX_PASSWORD_LENGTH = 128;

export function normalizeEmail(rawEmail: string): string {
  return rawEmail.trim().toLowerCase();
}

export function isValidEmailFormat(rawEmail: string): boolean {
  const email = normalizeEmail(rawEmail);
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidPasswordLength(password: string): boolean {
  return (
    password.length >= MIN_PASSWORD_LENGTH &&
    password.length <= MAX_PASSWORD_LENGTH
  );
}

export function generateInvitationToken(): string {
  return randomBytes(32).toString('base64url');
}

export function hashInvitationToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function isInvitationUsable(
  invitation: { expiresAt: Date; usedAt: Date | null },
  now: Date = new Date(),
): boolean {
  if (invitation.usedAt !== null) {
    return false;
  }
  return now.getTime() < invitation.expiresAt.getTime();
}
