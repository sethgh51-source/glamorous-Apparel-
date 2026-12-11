'use client';

import Link from 'next/link';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { formatMoney } from '@/lib/format';
import { useCart, type CartItem } from '@/components/cart-context';

const keyOf = (item: CartItem) => `${item.productId}:${item.size ?? ''}:${item.color ?? ''}`;

export function CartView() {
  const { items, ready, subtotal, updateQuantity, removeItem } = useCart();
  if (!ready) return <div className="page-container page-section empty-state">Loading your bag…</div>;
  if (!items.length) return <div className="page-container page-section empty-state"><ShoppingBag size={36} /><h1>Your bag is taking a break.</h1><p>Find something you love and bring it home.</p><Link href="/shop" className="button button-dark">Start shopping</Link></div>;
  return <div className="page-container page-section">
    <div className="section-heading"><div><span className="eyebrow">ALMOST YOURS</span><h1>Shopping bag</h1><p>Review your picks before checkout.</p></div><span className="subtle-count">{items.reduce((sum, item) => sum + item.quantity, 0)} items</span></div>
    <div className="cart-layout"><div className="cart-lines">{items.map((item) => <article key={keyOf(item)} className="cart-line">
      <Link href={`/products/${item.slug}`} className="cart-line-image">{item.image ? <img src={item.image} alt={item.name} /> : <div className="product-placeholder"><span>GA</span></div>}</Link>
      <div className="cart-line-main"><Link href={`/products/${item.slug}`} className="product-name">{item.name}</Link><div className="cart-meta">{item.size && <span>Size: {item.size}</span>}{item.color && <span>Colour: {item.color}</span>}</div><strong>{formatMoney(item.price)}</strong><div className="cart-qty"><button onClick={() => updateQuantity(keyOf(item), item.quantity - 1)} aria-label="Decrease"><Minus size={14} /></button><span>{item.quantity}</span><button onClick={() => updateQuantity(keyOf(item), item.quantity + 1)} aria-label="Increase"><Plus size={14} /></button><button className="cart-remove" onClick={() => removeItem(keyOf(item))} aria-label="Remove item"><Trash2 size={15} /></button></div></div>
      <strong className="cart-line-total">{formatMoney(item.price * item.quantity)}</strong>
    </article>)}</div>
    <aside className="cart-summary"><h2>Order summary</h2><div><span>Subtotal</span><strong>{formatMoney(subtotal)}</strong></div><div><span>Delivery</span><span>Calculated at checkout</span></div><div className="summary-total"><span>Estimated total</span><strong>{formatMoney(subtotal)}</strong></div><p>Delivery is currently available within Accra only.</p><Link href="/checkout" className="button button-dark button-full">Continue to checkout</Link><Link href="/shop" className="continue-shopping">Continue shopping</Link></aside></div>
  </div>;
}
