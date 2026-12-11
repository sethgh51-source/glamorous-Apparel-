import Link from 'next/link';
import { Instagram, MessageCircle } from 'lucide-react';
import type { SiteSettings } from '@/lib/types';

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const whatsapp = settings.whatsapp_number.replace(/[^0-9]/g, '');
  return (
    <footer className="site-footer">
      <div className="page-container footer-grid">
        <div className="footer-brand">
          <div className="footer-logo">{settings.logo_url ? <img className="footer-brand-logo" src={settings.logo_url} alt={`${settings.store_name} logo`} /> : <>G&amp;C<span>.</span></>}</div>
          <p className="footer-store-name">{settings.store_name}</p>
          <p>{settings.tagline}</p>
          <p className="footer-muted">Fresh fashion for every version of you.</p>
        </div>
        <div><h3>Explore</h3><Link href="/shop">Shop all</Link><Link href="/shop?category=women">Women</Link><Link href="/shop?category=men">Men</Link><Link href="/shop?category=kids">Kids</Link></div>
        <div><h3>Need help?</h3><Link href="/account">My account</Link><Link href="/wishlist">Wishlist</Link><Link href="/cart">Shopping bag</Link><Link href="/terms">Terms &amp; Conditions</Link><Link href="/privacy">Privacy Policy</Link><span className="footer-muted">Delivery within Accra only.</span></div>
        <div><h3>Stay connected</h3><p className="footer-muted">Follow the latest drops and updates.</p><div className="footer-social">
          {whatsapp ? <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" aria-label="WhatsApp"><MessageCircle size={18} /></a> : null}
          <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={18} /></a>
        </div></div>
      </div>
      <div className="footer-bottom page-container"><span>© {new Date().getFullYear()} {settings.store_name}. All rights reserved.</span><span>Made for your next moment.</span></div>
    </footer>
  );
}
