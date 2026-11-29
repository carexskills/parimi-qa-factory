import { createHmac } from 'node:crypto';

// RFC 6238 TOTP, 30-second step, 6 digits, SHA-1, built with Node crypto (no new package).
// The secret comes from the environment's PARIMIPRACTICE_TOTP_SECRET and is never printed.
// The app validates codes against real time, so never freeze the Playwright clock on login.

const STEP_SECONDS = 30;
const DIGITS = 6;
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function base32Decode(input: string): Buffer {
  const clean = input.toUpperCase().replace(/=+$/u, '').replace(/\s+/gu, '');
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const char of clean) {
    const index = BASE32_ALPHABET.indexOf(char);
    if (index === -1) throw new Error('PARIMIPRACTICE_TOTP_SECRET is not valid base32.');
    value = (value << 5) | index;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

function totpAt(secret: Buffer, counter: number): string {
  const message = Buffer.alloc(8);
  message.writeBigUInt64BE(BigInt(counter));
  const digest = createHmac('sha1', secret).update(message).digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const binary = digest.readUInt32BE(offset) & 0x7fffffff;
  return String(binary % 10 ** DIGITS).padStart(DIGITS, '0');
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * The current 6-digit code for the given base32 secret.
 * When fewer than 3 seconds remain in the 30-second step, waits for the next
 * step so the code does not expire while it is being typed.
 */
export async function currentTotpCode(secretBase32: string, now: Date = new Date()): Promise<string> {
  const secret = base32Decode(secretBase32);
  let seconds = Math.floor(now.getTime() / 1000);
  const remaining = STEP_SECONDS - (seconds % STEP_SECONDS);
  if (remaining < 3) {
    await sleep((remaining + 1) * 1000);
    seconds = Math.floor(Date.now() / 1000);
  }
  return totpAt(secret, Math.floor(seconds / STEP_SECONDS));
}
