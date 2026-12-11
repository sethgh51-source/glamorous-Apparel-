import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  ArrowUpRight, Boxes, ClipboardList, Heart, PackageSearch, Plus,
  ShoppingBag, TrendingUp, AlertTriangle,
} from 'lucide-react';
import { AdminNav } from '@/components/admin-nav';
import { getAdminContext } from '@/lib/admin';
import { BUSINESS_ID } from '@/lib/site';
import { createSupabaseServiceClient } from '@/lib/supabase/service';
import { formatMoney } from '@/lib/format';

export const metadata: Metadata = { title: 'Store dashboard' };

export default async function AdminHomePage() {
  const { user, isAdmin } = await getAdminContext();
  if (!user || !isAdmin) redirect('/admin/login');

  const service = createSupabaseServiceClient();
  const [products, orders, wishlist, stock] = await Promise.all([
    service.from('products').select('id', { count: 'exact', head: true }).eq('tenant_id', BUSINESS_ID),
    service.from('orders').select('id,total,order_status,payment_status,created_at', { count: 'exact' }).eq('tenant_id', BUSINESS_ID).order('created_at', { ascending: false }).limit(5),
    service.rpc('get_public_wishlist_counts', { p_tenant_id: BUSINESS_ID }),
    service.from('products').select('id,name,quantity,low_stock_threshold').eq('tenant_id', BUSINESS_ID).order('quantity', { ascending: true }),
  ]);

  const wishlistTotal = (wishlist.data ?? []).reduce((sum: number, item: { wishlist_count: number }) => sum + Number(item.wishlist_count), 0);
  const recentOrders = orders.data ?? [];
  const revenue = recentOrders.filter((item) => item.payment_status === 'paid').reduce((sum, item) => sum + Number(item.total), 0);
  const stockAlerts = (stock.data ?? []).filter((item) => Number(item.quantity) === 0 || (Number(item.low_stock_threshold ?? 5) > 0 && Number(item.quantity) <= Number(item.low_stock_threshold ?? 5))).slice(0, 6);
  const lowStock = stockAlerts.filter((item) => Number(item.quantity) > 0);
  const outOfStock = stockAlerts.filter((item) => Number(item.quantity) === 0);
  const alertCount = (stock.data ?? []).filter((item) => Number(item.quantity) === 0 || (Number(item.low_stock_threshold ?? 5) > 0 && Number(item.quantity) <= Number(item.low_stock_threshold ?? 5))).length;

  return <div className="admin-layout"><AdminNav /><main className="admin-main">
    <div className="admin-topbar"><span>STORE OVERVIEW</span><Link href="/" target="_blank" rel="noreferrer">View store <ArrowUpRight size={14} /></Link></div>
    <div className="admin-content-stack">
      <div className="admin-toolbar dashboard-welcome"><div><span className="eyebrow">YOUR STORE AT A GLANCE</span><h1>Good to see you.</h1><p>Here’s what’s happening with Glamorous and Classy Apparel.</p></div></div>

      <div className="stats-grid dashboard-stats">
        <div className="stat-card"><div><span>PRODUCTS</span><Boxes size={20} /></div><strong>{products.count ?? 0}</strong><small>In your catalogue</small></div>
        <Link href="/admin/orders" className="stat-card stat-card-link"><div><span>ORDERS</span><ShoppingBag size={20} /></div><strong>{orders.count ?? 0}</strong><small>Recent purchases · View orders <ArrowUpRight size={12} /></small></Link>
        <Link href="/admin/wishlist" className="stat-card stat-card-link"><div><span>WISHLIST SAVES</span><Heart size={20} /></div><strong>{wishlistTotal}</strong><small>Across all products · View wishlist <ArrowUpRight size={12} /></small></Link>
        <div className="stat-card"><div><span>RECENT PAID TOTAL</span><TrendingUp size={20} /></div><strong>{formatMoney(revenue)}</strong><small>Latest five orders only</small></div>
      </div>

      <div className="dashboard-action-grid">
        <Link href="/admin/orders" className="dashboard-action-card"><span className="dashboard-action-icon"><ClipboardList size={22} /></span><span><strong>Orders</strong><small>Review and update customer purchases</small></span><ArrowUpRight size={17} /></Link>
        <Link href="/admin/wishlist" className="dashboard-action-card"><span className="dashboard-action-icon"><Heart size={22} /></span><span><strong>Wishlist</strong><small>See which products customers save</small></span><ArrowUpRight size={17} /></Link>
        <Link href="/admin/products" className="dashboard-action-card dashboard-add-product"><span className="dashboard-action-icon"><Plus size={23} /></span><span><strong>Add products</strong><small>Add photos, prices, sizes and stock</small></span><ArrowUpRight size={17} /></Link>
        <Link href="/admin/inventory" className={`dashboard-action-card dashboard-inventory${alertCount ? ' has-alerts' : ''}`}><span className="dashboard-action-icon"><PackageSearch size={22} /></span><span><strong>Inventory & stock alerts</strong><small>{outOfStock.length} out of stock · {lowStock.length} running low</small></span>{alertCount > 0 && <span className="dashboard-alert-count">{alertCount}</span>}<ArrowUpRight size={17} /></Link>
      </div>

      <section className="admin-panel dashboard-recent-panel"><div className="panel-heading"><div><h2>Recent orders</h2><p>Your latest customer purchases.</p></div><Link href="/admin/orders" className="text-action">View all <ArrowUpRight size={14} /></Link></div>
        {recentOrders.length ? <div className="recent-orders-list">{recentOrders.map((order) => <div key={order.id}><div><strong>{order.order_status}</strong><small>{new Date(order.created_at).toLocaleDateString('en-GH')}</small></div><strong>{formatMoney(Number(order.total))}</strong><span className="status-pill">{order.payment_status}</span></div>)}</div> : <div className="empty-table">Your first customer order will appear here.</div>}
      </section>

      <section className="admin-panel dashboard-stock-panel"><div className="panel-heading"><div><h2>Stock needing attention</h2><p>Products at or below their individual alert levels.</p></div><Link href="/admin/inventory" className="text-action">Manage inventory <ArrowUpRight size={14} /></Link></div>
        {alertCount ? <div className="dashboard-stock-list">{stockAlerts.map((item) => <div key={item.id}><span className={`stock-alert-dot ${Number(item.quantity) === 0 ? 'is-empty' : ''}`}><AlertTriangle size={15} /></span><strong>{item.name}</strong><span className={Number(item.quantity) === 0 ? 'stock-zero' : 'stock-low'}>{Number(item.quantity) === 0 ? 'Out of stock' : `${item.quantity} left`}</span></div>)}</div> : <div className="dashboard-stock-clear">All products are above their individual alert levels.</div>}
      </section>
    </div>
  </main></div>;
}
