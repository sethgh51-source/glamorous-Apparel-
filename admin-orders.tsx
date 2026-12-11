'use client';

import { useEffect, useState } from 'react';
import { formatMoney } from '@/lib/format';

type Order = { id: string; order_number: string; full_name: string; email: string; phone: string; delivery_address: string; delivery_city: string; payment_method: string; payment_status: string; order_status: string; subtotal: number; delivery_fee: number; total: number; created_at: string; order_items: { product_name: string; quantity: number; unit_price: number; selected_size: string | null; selected_color: string | null }[] };
const statuses = ['pending', 'confirmed', 'processing', 'ready', 'delivered', 'cancelled'];
export function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [filter, setFilter] = useState('all');
  async function load() { setLoading(true); const response = await fetch('/api/admin/orders'); const data = await response.json(); if (!response.ok) throw new Error(data.error); setOrders(data.orders ?? []); setLoading(false); }
  useEffect(() => { void load().catch((e) => { setError(e.message); setLoading(false); }); }, []);
  async function setStatus(id: string, order_status: string) { const response = await fetch(`/api/admin/orders/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ order_status }) }); const data = await response.json(); if (!response.ok) { setError(data.error); return; } setOrders((current) => current.map((item) => item.id === id ? { ...item, order_status } : item)); }
  async function markPaymentReceived(id: string) { const response = await fetch(`/api/admin/orders/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ payment_status: 'paid' }) }); const data = await response.json(); if (!response.ok) { setError(data.error); return; } setOrders((current) => current.map((item) => item.id === id ? { ...item, payment_status: 'paid' } : item)); }
  const visible = orders.filter((item) => filter === 'all' || item.order_status === filter);
  function statusOptions(order: Order) {
    if (order.order_status === 'cancelled' || order.order_status === 'delivered') return [order.order_status];
    if (order.payment_method === 'paystack' && order.payment_status !== 'paid') return ['pending'];
    return statuses.filter((status) => status !== 'cancelled' || order.payment_status === 'unpaid');
  }
  return <div className="admin-content-stack"><div className="admin-toolbar"><div><span className="eyebrow">CUSTOMER PURCHASES</span><h1>Orders</h1><p>Review new purchases and keep customers updated.</p></div><button className="button button-outline" onClick={() => void load()}>Refresh orders</button></div>{error && <p className="form-error">{error}</p>}
    <div className="admin-filter-row"><span>{orders.length} total orders</span><select value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">All statuses</option>{statuses.map((status) => <option key={status} value={status}>{status.replace('_', ' ')}</option>)}</select></div>
    <div className="orders-stack">{loading ? <div className="admin-panel">Loading orders…</div> : visible.length === 0 ? <div className="admin-panel empty-table">No orders yet. New customer orders will appear here.</div> : visible.map((order) => <article key={order.id} className="admin-panel order-card">
      <div className="order-card-head"><div><strong>{order.order_number}</strong><small>{new Date(order.created_at).toLocaleString('en-GH')}</small></div><div className="order-head-price"><strong>{formatMoney(Number(order.total))}</strong><span className={order.payment_status === 'paid' ? 'status-pill status-live' : 'status-pill'}>{order.payment_status}</span></div></div>
      <div className="order-card-grid"><div><span className="admin-label">CUSTOMER</span><strong>{order.full_name}</strong><a href={`mailto:${order.email}`}>{order.email}</a><a href={`tel:${order.phone}`}>{order.phone}</a></div><div><span className="admin-label">DELIVERY</span><strong>{order.delivery_address}</strong><span>{order.delivery_city}</span></div><div><span className="admin-label">PAYMENT</span><strong>{order.payment_method === 'paystack' ? 'Paystack' : 'Pay on delivery'}</strong><span>{order.payment_status}</span></div></div>
      <div className="order-items-list">{(order.order_items ?? []).map((item, index) => <div key={`${order.id}-${index}`}><span>{item.product_name} × {item.quantity}{item.selected_size ? ` · ${item.selected_size}` : ''}{item.selected_color ? ` · ${item.selected_color}` : ''}</span><strong>{formatMoney(Number(item.unit_price) * item.quantity)}</strong></div>)}</div>
      <div className="order-card-foot"><div className="order-management-controls"><label>Order status<select value={order.order_status} onChange={(e) => void setStatus(order.id, e.target.value)}>{statusOptions(order).map((status) => <option key={status} value={status}>{status.replace('_', ' ')}</option>)}</select></label>{order.payment_method === 'cash_on_delivery' && order.payment_status === 'unpaid' && order.order_status !== 'cancelled' && <button type="button" className="text-action" onClick={() => void markPaymentReceived(order.id)}>Mark payment received</button>}</div><span>Subtotal {formatMoney(Number(order.subtotal))} · Delivery {formatMoney(Number(order.delivery_fee))}</span></div>
    </article>)}</div>
  </div>;
}
