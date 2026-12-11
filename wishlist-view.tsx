'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Heart, Trash2 } from 'lucide-react';
import { formatMoney } from '@/lib/format';
import { useCart } from '@/components/cart-context';

type WishProduct = { id: string; name: string; slug: string; price: number; quantity: number; images: string[]; sizes: string[]; colors: string[] };
export function WishlistView() {
  const [products, setProducts] = useState<WishProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();
  async function load() {
    setLoading(true);
    try { const response = await fetch('/api/wishlist?includeProducts=true', { cache: 'no-store' }); const data = await response.json(); setProducts(data.products ?? []); }
    catch { setProducts([]); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  async function remove(productId: string) {
    await fetch('/api/wishlist', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ productId }) });
    setProducts((current) => current.filter((item) => item.id !== productId));
  }
  return <div className="page-container page-section">
    <div className="section-heading"><div><span className="eyebrow">YOUR SAVED STYLE</span><h1>My wishlist</h1><p>Keep the pieces you love close.</p></div><span className="subtle-count">{products.length} saved items</span></div>
    {loading ? <div className="empty-state">Loading your saved items…</div> : products.length === 0 ? <div className="empty-state"><Heart size={34} /><h2>Your wishlist is waiting.</h2><p>Tap the heart on any product to save it here.</p><Link href="/shop" className="button button-dark">Explore the shop</Link></div> : <div className="wishlist-list">{products.map((product) => <article key={product.id} className="wishlist-row">
      <Link href={`/products/${product.slug}`} className="wishlist-image">{product.images?.[0] ? <img src={product.images[0]} alt={product.name} /> : <div className="product-placeholder"><span>GA</span></div>}</Link>
      <div className="wishlist-info"><Link href={`/products/${product.slug}`} className="product-name">{product.name}</Link><strong>{formatMoney(product.price)}</strong><span className={product.quantity > 0 ? 'stock-note in-stock' : 'stock-note'}>{product.quantity > 0 ? 'In stock' : 'Out of stock'}</span></div>
      <div className="wishlist-actions">{product.sizes?.length || product.colors?.length ? <Link className="button button-outline" href={`/products/${product.slug}`}>Choose options</Link> : <button className="button button-outline" disabled={product.quantity <= 0} onClick={() => addItem({ productId: product.id, name: product.name, slug: product.slug, price: product.price, image: product.images?.[0] ?? null, stock: product.quantity })}>Add to bag</button>}<button className="icon-button remove-button" onClick={() => void remove(product.id)} aria-label={`Remove ${product.name}`}><Trash2 size={18} /></button></div>
    </article>)}</div>}
  </div>;
}
