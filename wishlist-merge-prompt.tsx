'use client';

import { useEffect, useState } from 'react';
import { HeartHandshake, X } from 'lucide-react';

export function WishlistMergePrompt() {
  const [count, setCount] = useState(0);
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    fetch('/api/wishlist/merge', { cache: 'no-store' }).then((response) => response.json()).then((data) => {
      const total = Number(data.guestCount ?? 0); setCount(total); setVisible(total > 0);
    }).catch(() => undefined);
  }, []);
  async function merge() {
    setBusy(true); setMessage('');
    try {
      const response = await fetch('/api/wishlist/merge', { method: 'POST' }); const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Merge failed.');
      setVisible(false); setMessage(`${Number(data.merged ?? 0)} saved item${Number(data.merged ?? 0) === 1 ? '' : 's'} merged into your account. Duplicate products were skipped.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not merge your wishlist.'); }
    finally { setBusy(false); }
  }
  if (!visible && !message) return null;
  return <div className="wishlist-merge-panel"><div className="merge-panel-icon"><HeartHandshake size={19} /></div><div className="merge-panel-copy">{visible ? <><strong>You have {count} guest wishlist item{count === 1 ? '' : 's'} on this device.</strong><span>Merge them into your account so your saved styles stay with you across devices.</span></> : <span>{message}</span>}{message && visible && <small>{message}</small>}</div>{visible && <div className="merge-panel-actions"><button className="button button-dark" onClick={() => void merge()} disabled={busy}>{busy ? 'Merging…' : 'Merge wishlist'}</button><button className="icon-button" onClick={() => setVisible(false)} aria-label="Not now"><X size={17} /></button></div>}</div>;
}
