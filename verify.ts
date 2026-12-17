import crypto from 'node:crypto';

export const CROCKFORD_ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

/**
 * Normalizes a spoken 6-character Crockford Base32 code:
 * - Uppercases and strips spaces/hyphens
 * - Maps ambiguous spoken/visual characters: I/L -> 1, O -> 0
 */
export function normalizeCrockfordCode(raw: string): string {
  const cleaned = raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .replace(/[IL]/g, '1')
    .replace(/O/g, '0');
  if (cleaned.length !== 6) {
    throw new Error(`Expected 6 Crockford Base32 characters, got ${cleaned.length}`);
  }
  for (const ch of cleaned) {
    if (!CROCKFORD_ALPHABET.includes(ch)) {
      throw new Error(`Invalid Crockford Base32 character: ${ch}`);
    }
  }
  return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}`;
}

/**
 * Generates a single 30-bit Crockford Base32 verification code (XXX-XXX) using CSPRNG.
 */
export function generateVerificationCode(): string {
  const bytes = crypto.randomBytes(6);
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += CROCKFORD_ALPHABET[bytes[i] % CROCKFORD_ALPHABET.length];
  }
  return `${out.slice(0, 3)}-${out.slice(3, 6)}`;
}

/**
 * Derives KMS-peppered domain-separated input material prior to Argon2id hashing.
 * Binds each code strictly to its card_id and box_number to prevent cross-card or cross-box substitution.
 */
export function derivePepperedInput(params: {
  kmsPepper: Buffer;
  cardId: string;
  boxNumber: number;
  spokenCode: string;
}): Buffer {
  const normalized = normalizeCrockfordCode(params.spokenCode);
  const message = `${params.cardId}:${String(params.boxNumber).padStart(2, '0')}:${normalized}`;
  return crypto.createHmac('sha256', params.kmsPepper).update(message).digest();
}
