'use client';

import type { FormEvent } from 'react';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LockKeyhole, Truck } from 'lucide-react';
import { formatMoney } from '@/lib/format';
import { useCart } from '@/components/cart-context';
import { TURNSTILE_ENABLED, Turnstile } from '@/components/turnstile';

export function CheckoutForm({ deliveryFee, freeThreshold, paystackEnabled }: { deliveryFee: number | null; freeThreshold: number | null; paystackEnabled: boolean }) {
  const router = useRouter();
  const { items, subtotal, clearCart, ready } = useCart();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', address: '', city: 'Accra', region: 'Greater Accra', notes: '', paymentMethod: paystackEnabled ? 'paystack' : 'cash_on_delivery' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [captcha, setCaptcha] = useState('');
  const [captchaReset, setCaptchaReset] = useState(0);
  const onCaptcha = useCallback((token: string) => setCaptcha(token), []);
  const actualDelivery = deliveryFee === null ? null : freeThreshold !== null && subtotal >= freeThreshold ? 0 : deliveryFee;

  function setField(name: string, value: string) { setForm((current) => ({ ...current, [name]: value })); }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (TURNSTILE_ENABLED && !captcha) { setError('Please complete the security check below.'); return; }
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, captchaToken: captcha || undefined, items: items.map((item) => ({ productId: item.productId, quantity: item.quantity, size: item.size, color: item.color })) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Checkout failed.');
      if (form.paymentMethod === 'cash_on_delivery') {
        clearCart();
        router.push(data.redirectUrl);
      } else {
        window.location.assign(data.redirectUrl);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Checkout failed. Please try again.');
    } finally { setBusy(false); setCaptcha(''); setCaptchaReset((value) => value + 1); }
  }

  if (!ready) return <div className="page-container page-section">Loading checkout…</div>;
  if (!items.length) return <div className="page-container page-section empty-state"><h1>Your bag is empty.</h1><a className="button button-dark" href="/shop">Shop now</a></div>;

  return <div className="page-container page-section">
    <div className="section-heading"><div><span className="eyebrow">SECURE CHECKOUT</span><h1>Make it yours.</h1><p>Just a few details and your order is on its way.</p></div><span className="secure-note"><LockKeyhole size={15} /> Secure checkout</span></div>
    <form className="checkout-layout" onSubmit={submit}>
      <div className="checkout-main">
        <section className="checkout-card"><div className="checkout-section-title"><span>01</span><div><h2>Contact details</h2><p>We’ll use these details to reach you about your order.</p></div></div><div className="form-grid">
          <label className="field-full">Full name<input value={form.fullName} onChange={(e) => setField('fullName', e.target.value)} required autoComplete="name" /></label>
          <label>Email address<input type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} required autoComplete="email" /></label>
          <label>Phone number<input type="tel" value={form.phone} onChange={(e) => setField('phone', e.target.value)} required autoComplete="tel" placeholder="e.g. 024 000 0000" /></label>
        </div></section>
        <section className="checkout-card"><div className="checkout-section-title"><span>02</span><div><h2>Delivery details</h2><p><Truck size={14} /> We currently deliver in Accra only.</p></div></div><div className="form-grid">
          <label className="field-full">Delivery address<input value={form.address} onChange={(e) => setField('address', e.target.value)} required placeholder="House number, street, area or landmark" autoComplete="street-address" /></label>
          <label>City<input value={form.city} onChange={(e) => setField('city', e.target.value)} required /></label>
          <label>Region<input value={form.region} onChange={(e) => setField('region', e.target.value)} required /></label>
          <label className="field-full">Order notes (optional)<textarea value={form.notes} onChange={(e) => setField('notes', e.target.value)} rows={3} placeholder="Any delivery instructions?" /></label>
        </div></section>
        <section className="checkout-card"><div className="checkout-section-title"><span>03</span><div><h2>Payment method</h2><p>Choose how you would like to pay.</p></div></div><div className="payment-options">
          {paystackEnabled && <label className={form.paymentMethod === 'paystack' ? 'payment-option selected' : 'payment-option'}><input type="radio" name="paymentMethod" value="paystack" checked={form.paymentMethod === 'paystack'} onChange={(e) => setField('paymentMethod', e.target.value)} /><span><strong>Pay online with Paystack</strong><small>Mobile Money and cards where available.</small></span><b>Secure</b></label>}
          <label className={form.paymentMethod === 'cash_on_delivery' ? 'payment-option selected' : 'payment-option'}><input type="radio" name="paymentMethod" value="cash_on_delivery" checked={form.paymentMethod === 'cash_on_delivery'} onChange={(e) => setField('paymentMethod', e.target.value)} /><span><strong>Pay on delivery</strong><small>Payment arrangement confirmed by the store.</small></span></label>
        </div></section>
        <Turnstile onToken={onCaptcha} resetKey={captchaReset} />
        {error && <p className="form-error">{error}</p>}{deliveryFee === null && <p className="form-error">The store has not set its Accra delivery fee yet. Please contact the store before placing an order.</p>}
        <button className="button button-dark button-full place-order-button" disabled={busy || deliveryFee === null}>{busy ? 'Placing your order…' : form.paymentMethod === 'paystack' ? 'Continue to secure payment' : 'Place order'}</button>
        <p className="checkout-legal">By placing your order you agree to our <Link href="/terms">Terms &amp; Conditions</Link> and <Link href="/privacy">Privacy Policy</Link>.</p>
      </div>
      <aside className="cart-summary checkout-summary"><h2>Your order</h2>{items.map((item) => <div className="checkout-item" key={`${item.productId}:${item.size}:${item.color}`}><div><strong>{item.name}</strong><small>Qty {item.quantity}{item.size ? ` · ${item.size}` : ''}{item.color ? ` · ${item.color}` : ''}</small></div><b>{formatMoney(item.price * item.quantity)}</b></div>)}<div><span>Subtotal</span><strong>{formatMoney(subtotal)}</strong></div><div><span>Delivery</span><strong>{actualDelivery === null ? 'Not configured' : actualDelivery === 0 ? 'Free' : formatMoney(actualDelivery)}</strong></div><div className="summary-total"><span>Total</span><strong>{formatMoney(subtotal + (actualDelivery ?? 0))}</strong></div><p className="checkout-summary-note">By placing your order, you confirm that your delivery location is in Accra.</p></aside>
    </form>
  </div>;
}
