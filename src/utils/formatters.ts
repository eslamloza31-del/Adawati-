export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / 1024 ** idx;
  return `${idx === 0 ? Math.round(value) : value.toFixed(value >= 100 ? 0 : 1)} ${units[idx]}`;
}

export function calculateSavingsPercent(originalBytes: number, compressedBytes: number): number {
  if (!Number.isFinite(originalBytes) || originalBytes <= 0) return 0;
  const diff = originalBytes - compressedBytes;
  return Math.round((diff / originalBytes) * 100);
}

export function validateEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length >= 5 && trimmed.length <= 254 && /^[^\s@]{1,64}@[a-zA-Z0-9.-]{3,190}\.[a-zA-Z]{2,24}$/.test(trimmed);
}

export const CONTACT_LIMITS = {
  nameMin: 2,
  nameMax: 100,
  emailMax: 254,
  subjectMin: 2,
  subjectMax: 150,
  messageMin: 10,
  messageMax: 3000,
} as const;

export type ContactInputErrorType = 'required' | 'email' | 'tooShort' | 'tooLong';

export function validateContactInput(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): { ok: boolean; errorType?: ContactInputErrorType } {
  const name = input.name.trim();
  const email = input.email.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  if (!name || !email || !subject || !message) {
    return { ok: false, errorType: 'required' };
  }
  if (
    name.length > CONTACT_LIMITS.nameMax ||
    email.length > CONTACT_LIMITS.emailMax ||
    subject.length > CONTACT_LIMITS.subjectMax ||
    message.length > CONTACT_LIMITS.messageMax
  ) {
    return { ok: false, errorType: 'tooLong' };
  }
  if (!validateEmail(email)) {
    return { ok: false, errorType: 'email' };
  }
  if (
    name.length < CONTACT_LIMITS.nameMin ||
    subject.length < CONTACT_LIMITS.subjectMin ||
    message.length < CONTACT_LIMITS.messageMin
  ) {
    return { ok: false, errorType: 'tooShort' };
  }
  return { ok: true };
}
