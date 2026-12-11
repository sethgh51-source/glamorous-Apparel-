import type { ReactNode } from 'react';
import Link from 'next/link';
import { LEGAL } from '@/lib/site';

export function LegalPage({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  return (
    <div className="page-container page-section legal-page">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p className="legal-updated">Last updated {LEGAL.lastUpdated}</p>
      <div className="legal-body">{children}</div>
      <p className="legal-switch">See also: <Link href="/terms">Terms &amp; Conditions</Link> · <Link href="/privacy">Privacy Policy</Link></p>
    </div>
  );
}
