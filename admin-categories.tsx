'use client';

import type { FormEvent } from 'react';

import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';

type Category = { id: string; name: string; slug: string; description: string | null; is_active: boolean; sort_order: number; image_url: string | null };
export function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState(''); const [description, setDescription] = useState(''); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  async function load() { const response = await fetch('/api/admin/categories'); const data = await response.json(); if (!response.ok) throw new Error(data.error); setCategories(data.categories ?? []); }
  useEffect(() => { void load().catch((e) => setError(e.message)); }, []);
  async function toggle(category: Category) { const response = await fetch(`/api/admin/categories/${category.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ is_active: !category.is_active }) }); const data = await response.json(); if (!response.ok) { setError(data.error ?? 'Could not update category.'); return; } setCategories((current) => current.map((item) => item.id === category.id ? data.category : item)); }
  async function setImage(category: Category, file: File | null) {
    if (!file) return; setError('');
    try {
      const form = new FormData(); form.append('file', file); form.append('kind', 'category');
      const upload = await fetch('/api/admin/upload', { method: 'POST', body: form }); const uploaded = await upload.json(); if (!upload.ok) throw new Error(uploaded.error ?? 'Image upload failed.');
      await saveImage(category, uploaded.url);
    } catch (e) { setError(e instanceof Error ? e.message : 'Image upload failed.'); }
  }
  async function saveImage(category: Category, url: string | null) {
    const response = await fetch(`/api/admin/categories/${category.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image_url: url }) }); const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? 'Could not save the image.');
    setCategories((current) => current.map((item) => item.id === category.id ? data.category : item));
  }
  async function add(event: FormEvent) { event.preventDefault(); setBusy(true); setError(''); try { const response = await fetch('/api/admin/categories', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, description }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error); setName(''); setDescription(''); await load(); } catch (e) { setError(e instanceof Error ? e.message : 'Could not add category.'); } finally { setBusy(false); } }
  return <div className="admin-content-stack"><div className="admin-toolbar"><div><span className="eyebrow">ORGANISE YOUR SHOP</span><h1>Categories</h1><p>Manage the sections customers use to explore your collection.</p></div></div>{error && <p className="form-error">{error}</p>}
    <div className="admin-two-col"><section className="admin-panel"><h2>Add a category</h2><form className="stack-form" onSubmit={add}><label>Category name<input value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Jewellery" /></label><label>Description (optional)<textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} /></label><button className="button button-dark" disabled={busy}><Plus size={16} />{busy ? 'Adding…' : 'Add category'}</button></form></section>
    <section className="admin-panel"><div className="panel-heading"><div><h2>Your categories</h2><p>{categories.filter((item) => item.is_active).length} active sections</p></div></div><div className="category-admin-list">{categories.map((category) => <div key={category.id} className="category-admin-row">{category.image_url ? <img className="category-admin-thumb" src={category.image_url} alt="" /> : <div className="category-admin-icon">{category.name.slice(0, 1).toUpperCase()}</div>}<div><strong>{category.name}</strong><small>/{category.slug}</small></div><span className={category.is_active ? 'status-pill status-live' : 'status-pill'}>{category.is_active ? 'Active' : 'Hidden'}</span><label className="text-action category-image-action">{category.image_url ? 'Change photo' : 'Add photo'}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden onChange={(e) => { void setImage(category, e.target.files?.[0] ?? null); e.target.value = ''; }} /></label>{category.image_url && <button className="text-action" onClick={() => void saveImage(category, null).catch((e) => setError(e instanceof Error ? e.message : 'Could not remove the image.'))}>Remove photo</button>}<button className="text-action" onClick={() => void toggle(category)}>{category.is_active ? 'Hide' : 'Show'}</button></div>)}</div></section></div>
    <p className="admin-help-note">Hiding a category removes it from the public shop navigation. Existing products keep their category and are not deleted.</p>
  </div>;
}
