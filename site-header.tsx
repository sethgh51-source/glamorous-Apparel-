'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useCart } from '@/components/cart-context';
import type { SiteSettings } from '@/lib/types';

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const { itemCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <>
      <div className="announcement"><span>{settings.announcement}</span><span className="announcement-right">ACCRA DELIVERY ONLY · GHS PRICING</span></div>
      <header className="site-header">
        <div className="header-inner page-container">
          <button className="icon-button mobile-menu-button" aria-label="Open menu" onClick={() => setMenuOpen(true)}><Menu size={22} /></button>
          <Link href="/" className="brand-lockup" aria-label={settings.store_name}>
            {settings.logo_url ? <img className="brand-logo" src={settings.logo_url} alt={`${settings.store_name} logo`} /> : <span className="brand-mark">G&amp;C<span>.</span></span>}
            <span className="brand-name">{settings.store_name}</span>
          </Link>
          <nav className="main-nav" aria-label="Main navigation">
            <Link href="/shop">Shop all</Link>
            <Link href="/shop?category=women">Women</Link>
            <Link href="/shop?category=men">Men</Link>
            <Link href="/shop?category=kids">Kids</Link>
            <Link href="/shop?category=shoes">Shoes</Link>
            <Link href="/shop?category=bags">Bags</Link>
            <Link href="/shop?category=accessories">Accessories</Link>
          </nav>
          <div className="header-actions">
            <Link href="/shop" className="icon-button" aria-label="Search products"><Search size={20} /></Link>
            <Link href="/wishlist" className="icon-button" aria-label="Wishlist"><Heart size={20} /></Link>
            <Link href="/cart" className="icon-button bag-action" aria-label={`Shopping bag, ${itemCount} items`}><ShoppingBag size={20} /><span className="action-count">{itemCount}</span></Link>
          </div>
        </div>
      </header>
      {menuOpen && <div className="mobile-menu-backdrop" onClick={() => setMenuOpen(false)}>
        <aside className="mobile-menu" onClick={(event) => event.stopPropagation()}>
          <div className="mobile-menu-top">{settings.logo_url ? <img className="mobile-menu-logo" src={settings.logo_url} alt={`${settings.store_name} logo`} /> : <span className="brand-mark">G&amp;C<span>.</span></span>}<button className="icon-button" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X /></button></div>
          <Link href="/" onClick={() => setMenuOpen(false)}>Home</Link>
          <Link href="/shop" onClick={() => setMenuOpen(false)}>Shop all</Link>
          <Link href="/shop?category=women" onClick={() => setMenuOpen(false)}>Women</Link>
          <Link href="/shop?category=men" onClick={() => setMenuOpen(false)}>Men</Link>
          <Link href="/shop?category=kids" onClick={() => setMenuOpen(false)}>Kids</Link>
          <Link href="/shop?category=shoes" onClick={() => setMenuOpen(false)}>Shoes</Link>
          <Link href="/shop?category=bags" onClick={() => setMenuOpen(false)}>Bags</Link>
          <Link href="/shop?category=accessories" onClick={() => setMenuOpen(false)}>Accessories</Link>
          <div className="mobile-menu-bottom"><Link href="/account" onClick={() => setMenuOpen(false)}>My account</Link><Link href="/wishlist" onClick={() => setMenuOpen(false)}>My wishlist</Link></div>
        </aside>
      </div>}
    </>
  );
}
