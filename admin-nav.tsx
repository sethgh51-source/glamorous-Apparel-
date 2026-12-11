'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  ArrowUpRight, Boxes, ClipboardList, Heart, LayoutDashboard, LogOut,
  Menu, PackageSearch, Settings, Store, Tags, Users, X,
} from 'lucide-react';

const links = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { href: '/admin/wishlist', label: 'Wishlist', icon: Heart },
  { href: '/admin/products', label: 'Products', icon: Boxes },
  { href: '/admin/inventory', label: 'Inventory & stock alerts', icon: PackageSearch },
  { href: '/admin/categories', label: 'Categories', icon: Tags },
  { href: '/admin/settings', label: 'Website appearance', icon: Settings },
];

export function AdminNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [open]);

  return <>
    <button className="admin-menu-trigger" type="button" aria-label="Open admin navigation" aria-expanded={open} aria-controls="admin-navigation" onClick={() => setOpen(true)}>
      <Menu size={22} />
    </button>
    {open && <button className="admin-drawer-backdrop" type="button" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    <aside id="admin-navigation" className={`admin-sidebar admin-drawer${open ? ' is-open' : ''}`} aria-hidden={!open}>
      <div className="admin-drawer-head">
        <Link href="/admin" className="admin-logo" onClick={() => setOpen(false)}>
          <span className="brand-mark">G&amp;C<span>.</span></span>
          <span>Glamorous and Classy<br />Admin</span>
        </Link>
        <button type="button" className="admin-drawer-close" aria-label="Close navigation" onClick={() => setOpen(false)}><X size={20} /></button>
      </div>
      <div className="admin-nav-label">STORE MANAGEMENT</div>
      <nav aria-label="Admin navigation">{links.map(({ href, label, icon: Icon }) => {
        const active = href === '/admin' ? pathname === href : pathname.startsWith(href);
        return <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={active ? 'active' : ''} onClick={() => setOpen(false)}><Icon size={18} />{label}</Link>;
      })}</nav>
      <div className="admin-sidebar-bottom">
        <Link href="/" target="_blank" rel="noreferrer" onClick={() => setOpen(false)}><Store size={16} />View storefront<ArrowUpRight size={14} /></Link>
        <form action="/api/auth/signout?next=/admin/login" method="post"><button type="submit"><LogOut size={16} />Sign out</button></form>
      </div>
    </aside>
  </>;
}
