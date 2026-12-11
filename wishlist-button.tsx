'use client';

import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';

export function WishlistButton({ productId, initialCount = 0, compact = false }: { productId: string; initialCount?: number; compact?: boolean }) {
  const [saved, setSaved] = useState(false);
  const [count, setCount] = useState(initialCount);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(`/api/wishlist?productId=${encodeURIComponent(productId)}`, { cache: 'no-store' })
      .then((response) => response.json())
      .then((data) => { if (alive) { setSaved(Boolean(data.isWishlisted)); setCount(Number(data.count ?? initialCount)); } })
      .catch(() => undefined)
      .finally(() => { if (alive) setReady(true); });

    let client: ReturnType<typeof createSupabaseBrowserClient> | null = null;
    let channel: RealtimeChannel | null = null;
    try {
      client = createSupabaseBrowserClient();
      channel = client.channel('wishlist-updates')
        .on('broadcast', { event: 'wishlist_updated' }, ({ payload }: { payload?: { productId?: string; count?: number | string } }) => {
          if (payload?.productId === productId) setCount(Number(payload.count ?? 0));
        })
        .subscribe();
    } catch {
      // The product card still works with fetch-based wishlist updates when Realtime is unavailable.
    }
    return () => {
      alive = false;
      if (client && channel) void client.removeChannel(channel);
    };
  }, [productId, initialCount]);

  async function toggle() {
    if (busy) return;
    setBusy(true);
    const method = saved ? 'DELETE' : 'POST';
    try {
      const response = await fetch('/api/wishlist', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ productId }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Wishlist update failed.');
      setSaved(Boolean(data.isWishlisted));
      setCount(Number(data.count ?? count));
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return <button type="button" className={`wishlist-toggle ${compact ? 'wishlist-compact' : ''} ${saved ? 'is-saved' : ''}`} onClick={toggle} disabled={busy} aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'} title={saved ? 'Remove from wishlist' : 'Add to wishlist'}>
    <Heart size={compact ? 17 : 18} fill={saved ? 'currentColor' : 'none'} />
    {!compact && <span>{count}</span>}
    {!ready && <span className="sr-only">Loading wishlist status</span>}
  </button>;
}
