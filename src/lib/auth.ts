// Password login for /admin. There is a single admin (you). The password lives
// in the ADMIN_PASSWORD environment variable on Vercel; the session is a signed
// cookie that lasts 7 days. Changing the password logs out every session.

import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

const COOKIE = 'kos_admin';
const SESSION_DAYS = 7;

export const adminConfigured = () => (process.env.ADMIN_PASSWORD ?? '').length >= 8;

function sign(value: string): string {
  return createHmac('sha256', `kos-admin:${process.env.ADMIN_PASSWORD}`).update(value).digest('hex');
}

function sameText(a: string, b: string): boolean {
  // Hash first so the comparison takes the same time whatever the lengths.
  const ha = createHash('sha256').update(a).digest();
  const hb = createHash('sha256').update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function checkPassword(password: string): boolean {
  return adminConfigured() && sameText(password, process.env.ADMIN_PASSWORD!);
}

export async function startSession(): Promise<void> {
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const value = `${expires}.${sign(String(expires))}`;
  (await cookies()).set(COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    expires: new Date(expires),
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  if (!adminConfigured()) return false;
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  const [expires, signature = ''] = value.split('.');
  if (!(Number(expires) > Date.now())) return false;
  return sameText(signature, sign(expires));
}

/** Throws unless the request comes from a logged-in admin. Use in every admin action. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) throw new Error('Not logged in.');
}
