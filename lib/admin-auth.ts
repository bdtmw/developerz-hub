import { createHmac, timingSafeEqual } from 'crypto';

const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

function secret() {
  return process.env.ADMIN_SECRET ?? process.env.OTP_SECRET ?? 'dev-admin-secret';
}

export function createAdminToken(): string {
  const ts = Date.now().toString();
  const sig = createHmac('sha256', secret()).update(ts).digest('hex');
  return Buffer.from(`${ts}|${sig}`).toString('base64url');
}

export function verifyAdminToken(token: string): boolean {
  try {
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const [ts, sig] = decoded.split('|');
    if (!ts || !sig) return false;
    if (Date.now() - Number(ts) > SESSION_TTL_MS) return false;
    const expected = createHmac('sha256', secret()).update(ts).digest('hex');
    return timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(expected, 'hex'));
  } catch {
    return false;
  }
}

export function checkAdminPassword(input: string): boolean {
  const stored = process.env.ADMIN_PASSWORD;
  if (!stored) return false;
  try {
    return timingSafeEqual(Buffer.from(input), Buffer.from(stored));
  } catch {
    return false;
  }
}
