import 'server-only';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import type { NextRequest, NextResponse } from 'next/server';

export const GUEST_COOKIE = 'ga_guest_wishlist';
const COOKIE_AGE = 60 * 60 * 24 * 365;

function secret() {
  const value = process.env.WISHLIST_GUEST_SECRET;
  if (!value || value.length < 32) throw new Error('WISHLIST_GUEST_SECRET must be at least 32 characters.');
  return value;
}

function sign(id: string) {
  return createHmac('sha256', secret()).update(id).digest('hex');
}

export function readGuestId(request: NextRequest): string | null {
  const raw = request.cookies.get(GUEST_COOKIE)?.value;
  if (!raw) return null;
  const [id, signature] = raw.split('.');
  if (!id || !signature || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  const expected = sign(id);
  const a = Buffer.from(signature, 'hex');
  const b = Buffer.from(expected, 'hex');
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return id;
}

export function ensureGuestId(request: NextRequest, response: NextResponse): string {
  const existing = readGuestId(request);
  if (existing) return existing;
  const id = randomUUID();
  response.cookies.set(GUEST_COOKIE, `${id}.${sign(id)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: COOKIE_AGE,
  });
  return id;
}

export function clearGuestCookie(response: NextResponse) {
  response.cookies.set(GUEST_COOKIE, '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 });
}
