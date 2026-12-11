'use client';

import type { FormEvent } from 'react';

import { useEffect, useState } from 'react';
import { ImagePlus, Save } from 'lucide-react';

type Settings = { store_name: string; tagline: string; logo_url: string | null; hero_image_url: string | null; announcement: string; whatsapp_number: string; delivery_fee: number | null; free_delivery_threshold: number | null };
const initial: Settings = { store_name: 'Glamorous and Classy Apparel', tagline: 'Own Your Look. Own Your Moment.', logo_url: null, hero_image_url: '/images/homepage-banner.jpg', announcement: 'Fresh fits. New energy. Shop the latest drop.', whatsapp_number: '', delivery_fee: null, free_delivery_threshold: null };

export function AdminSettings() {
  const [settings, setSettings] = useState<Settings>(initial); const [busy, setBusy] = useState(false); const [uploading, setUploading] = useState(false); const [error, setError] = useState(''); const [message, setMessage] = useState('');
  useEffect(() => { fetch('/api/admin/settings').then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.error); setSettings({ ...initial, ...data.settings }); }).catch((e) => setError(e.message)); }, []);
  function update<K extends keyof Settings>(name: K, value: Settings[K]) { setSettings((current) => ({ ...current, [name]: value })); }
  async function uploadLogo(file?: File) {
    if (!file) return; setUploading(true); setError('');
    try { const form = new FormData(); form.append('file', file); form.append('kind', 'logo'); const response = await fetch('/api/admin/upload', { method: 'POST', body: form }); const data = await response.json(); if (!response.ok) throw new Error(data.error); update('logo_url', data.url); setMessage('Logo uploaded. Save changes to publish it.'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Logo upload failed.'); }
    finally { setUploading(false); }
  }

  async function uploadBanner(file?: File) {
    if (!file) return; setUploading(true); setError(''); setMessage('');
    try { const form = new FormData(); form.append('file', file); form.append('kind', 'banner'); const response = await fetch('/api/admin/upload', { method: 'POST', body: form }); const data = await response.json(); if (!response.ok) throw new Error(data.error); update('hero_image_url', data.url); setMessage('Homepage banner uploaded. Save changes to publish it.'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Banner upload failed.'); }
    finally { setUploading(false); }
  }
  async function save(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try { const response = await fetch('/api/admin/settings', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...settings, delivery_fee: settings.delivery_fee == null ? null : Number(settings.delivery_fee), free_delivery_threshold: settings.free_delivery_threshold == null ? null : Number(settings.free_delivery_threshold) }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error); setSettings({ ...initial, ...data.settings }); setMessage('Your website settings have been saved.'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Settings could not be saved.'); }
    finally { setBusy(false); }
  }
  return <div className="admin-content-stack"><div className="admin-toolbar"><div><span className="eyebrow">MAKE IT YOURS</span><h1>Website appearance</h1><p>Change your logo and store details here. No code edits or redeployment needed.</p></div></div>{error && <p className="form-error">{error}</p>}{message && <p className="form-success">{message}</p>}
    <form className="admin-panel admin-settings-form" onSubmit={save}>
      <section className="settings-section"><div><h2>Brand identity</h2><p>These details appear across your storefront and customer pages.</p></div><div className="form-grid">
        <label className="field-full">Business name<input value={settings.store_name} onChange={(e) => update('store_name', e.target.value)} required /></label>
        <label className="field-full">Tagline<input value={settings.tagline} onChange={(e) => update('tagline', e.target.value)} /></label>
        <div className="field-full"><span className="field-label">Store logo</span><div className="logo-editor"><div className="logo-preview">{settings.logo_url ? <img src={settings.logo_url} alt="Current store logo preview" /> : <span className="brand-mark">G&amp;C<span>.</span></span>}</div><div><label className="upload-button"><ImagePlus size={17} />{uploading ? 'Uploading…' : 'Replace logo'}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploading} onChange={(e) => void uploadLogo(e.target.files?.[0])} /></label><small>Use a transparent PNG or a clear square/landscape logo. Up to 10 MB.</small><p className="muted-small">The new logo will automatically appear in the header, footer and mobile navigation after you save.</p></div></div></div>
      </div></section>
      <section className="settings-section"><div><h2>Homepage banner</h2><p>Choose the large fashion photograph shown behind the homepage headline. You can replace it whenever you like.</p></div><div className="form-grid"><div className="field-full"><span className="field-label">Banner image</span><div className="banner-editor-preview">{settings.hero_image_url ? <img src={settings.hero_image_url} alt="Homepage banner preview" /> : <span>No banner selected</span>}</div><label className="upload-button"><ImagePlus size={17} />{uploading ? 'Uploading…' : 'Upload homepage image'}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploading} onChange={(e) => void uploadBanner(e.target.files?.[0])} /></label><small>JPG, PNG, WEBP or AVIF. Up to 10 MB. A wide image works best; the website adjusts it for phones and tablets.</small></div></div></section>
      <section className="settings-section"><div><h2>Store messages</h2><p>Keep your announcement and contact information up to date.</p></div><div className="form-grid">
        <label className="field-full">Announcement bar<input value={settings.announcement} onChange={(e) => update('announcement', e.target.value)} /></label>
        <label className="field-full">WhatsApp number<input value={settings.whatsapp_number} onChange={(e) => update('whatsapp_number', e.target.value)} placeholder="e.g. 233240000000" /><small>Include country code, numbers only is best.</small></label>
      </div></section>
      <section className="settings-section"><div><h2>Delivery settings</h2><p>Delivery is currently restricted to Accra.</p></div><div className="form-grid">
        <label>Delivery fee (GHS)<input type="number" min="0" step="0.01" value={settings.delivery_fee ?? ''} onChange={(e) => update('delivery_fee', e.target.value === '' ? null : Number(e.target.value))} /><small>Enter 0 only when delivery is genuinely free. Leave blank for now to keep checkout disabled until you confirm the fee.</small></label>
        <label>Free delivery above (GHS)<input type="number" min="0" step="0.01" value={settings.free_delivery_threshold ?? ''} onChange={(e) => update('free_delivery_threshold', e.target.value === '' ? null : Number(e.target.value))} placeholder="Leave blank to disable" /></label>
      </div></section>
      <div className="settings-save-row"><span className="muted-small">Changes go live as soon as they are saved.</span><button className="button button-dark" disabled={busy || uploading}><Save size={17} />{busy ? 'Saving…' : 'Save changes'}</button></div>
    </form>
  </div>;
}
