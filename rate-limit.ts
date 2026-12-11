import 'server-only';
import type { NextRequest } from 'next/server';

export function clientIp(request: NextRequest): string {
  return request.headers.get('x-real-ip')
    ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    ?? 'unknown';
}

/**
 * Fixed-window rate limiter on Upstash Redis (REST API, no extra package needed).
 * If UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN are not set, or Upstash is unreachable,
 * requests are allowed so the shop keeps working.
 */
export async function rateLimit(key: string, limit: number, windowSeconds: number): Promise<{ ok: boolean; remaining: number }> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return { ok: true, remaining: limit };
  const redisKey = `gc:rl:${key}`;
  try {
    const response = await fetch(`${url}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify([['INCR', redisKey], ['EXPIRE', redisKey, String(windowSeconds), 'NX']]),
      cache: 'no-store',
    });
    if (!response.ok) return { ok: true, remaining: limit };
    const results = (await response.json()) as Array<{ result?: number }>;
    const count = Number(results[0]?.result ?? 0);
    return { ok: count <= limit, remaining: Math.max(0, limit - count) };
  } catch {
    return { ok: true, remaining: limit };
  }
}
