'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, Check, PackagePlus, RefreshCw } from 'lucide-react';

type Product = {
  id: string;
  name: string;
  category: string | null;
  quantity: number;
  low_stock_threshold: number;
  is_active: boolean;
};

type Draft = { quantity: string; threshold: string };

export function AdminInventory() {
  const [products, setProducts] = useState<Product[]>([]);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/admin/products', { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Could not load inventory.');
      const rows = (data.products ?? []) as Product[];
      setProducts(rows);
      setDrafts(Object.fromEntries(rows.map((item) => [item.id, {
        quantity: String(item.quantity),
        threshold: String(item.low_stock_threshold ?? 5),
      }])));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load inventory.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  const low = useMemo(() => products.filter((item) => item.quantity > 0 && item.low_stock_threshold > 0 && item.quantity <= item.low_stock_threshold), [products]);
  const empty = useMemo(() => products.filter((item) => item.quantity === 0), [products]);
  const healthy = useMemo(() => products.filter((item) => item.quantity > item.low_stock_threshold || (item.low_stock_threshold === 0 && item.quantity > 0)), [products]);

  function updateDraft(id: string, key: keyof Draft, value: string) {
    setDrafts((current) => ({ ...current, [id]: { ...current[id], [key]: value } }));
  }

  async function save(product: Product) {
    const draft = drafts[product.id];
    const quantity = Number(draft?.quantity);
    const low_stock_threshold = Number(draft?.threshold);
    if (!draft?.quantity.trim() || !Number.isInteger(quantity) || quantity < 0) {
      setError('Enter a whole-number stock quantity of zero or more.');
      return;
    }
    if (!draft?.threshold.trim() || !Number.isInteger(low_stock_threshold) || low_stock_threshold < 0 || low_stock_threshold > 10000) {
      setError('Enter a whole-number alert threshold between 0 and 10,000.');
      return;
    }

    setSaving(product.id);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`/api/admin/products/${product.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity, low_stock_threshold }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Could not update inventory.');
      setProducts((current) => current.map((item) => item.id === product.id ? {
        ...item,
        quantity: Number(data.product.quantity),
        low_stock_threshold: Number(data.product.low_stock_threshold ?? 5),
      } : item));
      setNotice(`Stock and alert level saved for ${product.name}.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update inventory.');
    } finally {
      setSaving(null);
    }
  }

  return <div className="admin-content-stack">
    <div className="admin-toolbar">
      <div><span className="eyebrow">KEEP YOUR STORE READY</span><h1>Inventory & stock alerts</h1><p>Update quantities and choose when each product should trigger a low-stock warning.</p></div>
      <button type="button" className="button button-outline" onClick={() => void load()}><RefreshCw size={15}/> Refresh</button>
    </div>
    {error && <p className="form-error" role="alert">{error}</p>}
    {notice && <p className="form-success" role="status"><Check size={15}/>{notice}</p>}
    <div className="inventory-summary-grid">
      <div className="inventory-summary"><span>OUT OF STOCK</span><strong>{empty.length}</strong><small>Unavailable to customers</small></div>
      <div className="inventory-summary inventory-summary-warning"><span>RUNNING LOW</span><strong>{low.length}</strong><small>Based on each product’s alert level</small></div>
      <div className="inventory-summary"><span>HEALTHY STOCK</span><strong>{healthy.length}</strong><small>Above its alert level</small></div>
    </div>
    <section className="admin-panel">
      <div className="panel-heading"><div><h2>All products</h2><p>Set a separate warning quantity for every product. Use 0 to turn off its low-stock warning.</p></div><Link href="/admin/products" className="text-action"><PackagePlus size={15}/> Add products</Link></div>
      {loading ? <div className="empty-table">Loading inventory…</div> : products.length === 0 ? <div className="empty-table">No products yet. Add your first product to start tracking stock.</div> : <div className="inventory-list">{products.map((product) => {
        const isEmpty = product.quantity === 0;
        const isLow = !isEmpty && product.low_stock_threshold > 0 && product.quantity <= product.low_stock_threshold;
        const draft = drafts[product.id] ?? { quantity: String(product.quantity), threshold: String(product.low_stock_threshold ?? 5) };
        return <div className="inventory-row" key={product.id}>
          <div className="inventory-product"><strong>{product.name}</strong><small>{product.category || 'Uncategorised'} · {product.is_active ? 'Visible in store' : 'Draft / hidden'}</small></div>
          <span className={`inventory-status ${isEmpty ? 'is-zero' : isLow ? 'is-low' : 'is-good'}`}>{isEmpty ? 'Out of stock' : isLow ? 'Low stock' : 'In stock'}</span>
          <label className="inventory-quantity">Quantity<input aria-label={`Stock quantity for ${product.name}`} type="number" min="0" step="1" inputMode="numeric" value={draft.quantity} onChange={(e) => updateDraft(product.id, 'quantity', e.target.value)}/></label>
          <label className="inventory-quantity">Alert at<input aria-label={`Low stock alert threshold for ${product.name}`} type="number" min="0" max="10000" step="1" inputMode="numeric" value={draft.threshold} onChange={(e) => updateDraft(product.id, 'threshold', e.target.value)}/></label>
          <button type="button" className="button button-outline inventory-save" disabled={saving === product.id || (Number(draft.quantity) === product.quantity && Number(draft.threshold) === product.low_stock_threshold)} onClick={() => void save(product)}>{saving === product.id ? 'Saving…' : 'Save changes'}</button>
        </div>;
      })}</div>}
    </section>
    <p className="admin-help-note"><AlertTriangle size={14}/> The alert threshold is saved with each product. Orders continue using the same stock quantity as before; this update does not change checkout or payment handling.</p>
  </div>;
}
