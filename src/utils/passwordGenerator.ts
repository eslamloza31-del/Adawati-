export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

export type PasswordStrengthLevel = 'weak' | 'fair' | 'good' | 'strong';

export interface PasswordResult {
  password: string;
  entropyBits: number;
  strength: PasswordStrengthLevel;
}

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const NUMS = '0123456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{}|;:,.<>?';
const AMBIGUOUS = new Set(['0', 'O', 'o', '1', 'l', 'I']);

function filterAmbiguous(chars: string, exclude: boolean): string {
  if (!exclude) return chars;
  return Array.from(chars)
    .filter((ch) => !AMBIGUOUS.has(ch))
    .join('');
}

function secureRandomIndex(max: number): number {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error('Web Crypto API is unavailable');
  }
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  while (true) {
    cryptoObj.getRandomValues(buf);
    if (buf[0] < limit) {
      return buf[0] % max;
    }
  }
}

export function generateSecurePassword(options: PasswordOptions): PasswordResult {
  const length = Math.max(4, Math.min(64, Math.floor(options.length)));

  const activePools: string[] = [];
  if (options.uppercase) activePools.push(filterAmbiguous(UPPER, options.excludeAmbiguous));
  if (options.lowercase) activePools.push(filterAmbiguous(LOWER, options.excludeAmbiguous));
  if (options.numbers) activePools.push(filterAmbiguous(NUMS, options.excludeAmbiguous));
  if (options.symbols) activePools.push(filterAmbiguous(SYMBOLS, options.excludeAmbiguous));

  const validPools = activePools.filter((p) => p.length > 0);
  if (validPools.length === 0) {
    return { password: '', entropyBits: 0, strength: 'weak' };
  }

  const fullPool = validPools.join('');
  const chars: string[] = [];

  for (const pool of validPools) {
    if (chars.length < length) {
      chars.push(pool[secureRandomIndex(pool.length)]);
    }
  }

  while (chars.length < length) {
    chars.push(fullPool[secureRandomIndex(fullPool.length)]);
  }

  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureRandomIndex(i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }

  const entropyBits = Math.round(length * Math.log2(fullPool.length));
  const strength = classifyEntropy(entropyBits);

  return {
    password: chars.join(''),
    entropyBits,
    strength,
  };
}

export function classifyEntropy(entropyBits: number): PasswordStrengthLevel {
  if (entropyBits < 45) return 'weak';
  if (entropyBits < 65) return 'fair';
  if (entropyBits < 90) return 'good';
  return 'strong';
}
