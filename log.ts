import 'server-only';

// Events that are important enough to push to ALERT_WEBHOOK_URL (if you set one).
const ALERT_EVENTS = new Set([
  'payment_failed',
  'payment_verification_failed',
  'payment_amount_mismatch',
  'webhook_bad_signature',
  'admin_access_denied',
]);

/**
 * Writes one structured line to the server logs (visible in Vercel > Logs, searchable by "security")
 * and optionally posts important events to ALERT_WEBHOOK_URL. Never put passwords, keys or card data in details.
 */
export async function securityEvent(event: string, details: Record<string, unknown> = {}, level: 'warn' | 'error' = 'warn') {
  console[level](JSON.stringify({ tag: 'security', event, at: new Date().toISOString(), ...details }));
  const hook = process.env.ALERT_WEBHOOK_URL;
  if (!hook || !ALERT_EVENTS.has(event)) return;
  try {
    const summary = `[Glamorous and Classy Apparel] ${event} ${JSON.stringify(details)}`;
    await fetch(hook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // "text" suits Slack and most no-code tools, "content" suits Discord.
      body: JSON.stringify({ text: summary, content: summary, event, ...details }),
      cache: 'no-store',
    });
  } catch {
    // An alert failure must never break the request that triggered it.
  }
}
