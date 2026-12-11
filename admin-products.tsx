'use client';

import type { FormEvent } from 'react';

import { useEffect, useMemo, useState } from 'react';
import { ImagePlus, Pencil, Plus, Search, X } from 'lucide-react';
import { formatMoney } from '@/lib/format';

type ProductRow = { id: string; name: string; slug: string; description: string | null; category: string | null; price: number; compare_at_price: number | null; quantity: number; low_stock_threshold: number; sizes: string[]; colors: string[]; images: string[]; is_active: boolean; is_featured: boolean };
type CategoryRow = { id: string; name: string; slug: string; is_active: boolean };
const blank = { name: '', description: '', category: '', price: '', compare_at_price: '', quantity: '0', low_stock_threshold: '5', sizes: '', colors: '', images: [] as string[], is_active: false, is_featured: false };

export function AdminProducts() {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  async function load() {
    const [productResponse, categoryResponse] = await Promise.all([fetch('/api/admin/products'), fetch('/api/admin/categories')]);
    const productData = await productResponse.json(); const categoryData = await categoryResponse.json();
    if (!productResponse.ok) throw new Error(productData.error ?? 'Unable to load products.');
    setProducts(productData.products ?? []); setCategories((categoryData.categories ?? []).filter((item: CategoryRow) => item.is_active));
  }
  useEffect(() => { void load().catch((e) => setError(e.message)); }, []);

  const visible = useMemo(() => products.filter((item) => item.name.toLowerCase().includes(search.toLowerCase())), [products, search]);
  function change<K extends keyof typeof blank>(name: K, value: (typeof blank)[K]) { setForm((current) => ({ ...current, [name]: value })); }
  function startNew() { setEditingId(null); setForm(blank); setShowForm(true); setError(''); setMessage(''); }
  function startEdit(product: ProductRow) {
    setEditingId(product.id);
    setForm({ name: product.name, description: product.description ?? '', category: product.category ?? '', price: String(product.price), compare_at_price: product.compare_at_price === null ? '' : String(product.compare_at_price), quantity: String(product.quantity), low_stock_threshold: String(product.low_stock_threshold ?? 5), sizes: (product.sizes ?? []).join(', '), colors: (product.colors ?? []).join(', '), images: product.images ?? [], is_active: product.is_active, is_featured: product.is_featured });
    setShowForm(true); setError(''); setMessage('');
  }
  async function uploadImage(file?: File) {
    if (!file) return;
    setUploading(true); setError('');
    try {
      const body = new FormData(); body.append('file', file); body.append('kind', 'products');
      const response = await fetch('/api/admin/upload', { method: 'POST', body }); const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Image upload failed.');
      change('images', [...form.images, data.url]);
    } catch (e) { setError(e instanceof Error ? e.message : 'Upload failed.'); }
    finally { setUploading(false); }
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    const payload = { ...form, price: Number(form.price), compare_at_price: form.compare_at_price ? Number(form.compare_at_price) : null, quantity: Number(form.quantity), low_stock_threshold: Number(form.low_stock_threshold), sizes: form.sizes.split(',').map((v) => v.trim()).filter(Boolean), colors: form.colors.split(',').map((v) => v.trim()).filter(Boolean) };
    try {
      const response = await fetch(editingId ? `/api/admin/products/${editingId}` : '/api/admin/products', { method: editingId ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error ?? 'Could not save product.');
      await load(); setMessage(editingId ? 'Product updated.' : 'Product created.'); setShowForm(false); setEditingId(null); setForm(blank);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save product.'); }
    finally { setBusy(false); }
  }
  async function archive(product: ProductRow) {
    if (!window.confirm(`Hide ${product.name} from the shop?`)) return;
    const response = await fetch(`/api/admin/products/${product.id}`, { method: 'DELETE' }); const data = await response.json();
    if (!response.ok) { setError(data.error ?? 'Could not archive product.'); return; }
    setProducts((current) => current.map((item) => item.id === product.id ? { ...item, is_active: false } : item));
  }

  return <div className="admin-content-stack">
    <div className="admin-toolbar"><div><span className="eyebrow">YOUR CATALOGUE</span><h1>Products</h1><p>Add new styles, update stock and keep the shop fresh.</p></div><button className="button button-dark" onClick={startNew}><Plus size={17} /> Add product</button></div>
    {error && <p className="form-error">{error}</p>}{message && <p className="form-success">{message}</p>}
    {showForm && <section className="admin-panel admin-product-form"><div className="panel-heading"><div><h2>{editingId ? 'Edit product' : 'Add a product'}</h2><p>Fields marked with * are required. Changes appear on the storefront when active.</p></div><button className="icon-button" onClick={() => setShowForm(false)} aria-label="Close form"><X size={19} /></button></div>
      <form className="form-grid" onSubmit={save}>
        <label className="field-full">Product name *<input value={form.name} onChange={(e) => change('name', e.target.value)} required /></label>
        <label>Category<select value={form.category} onChange={(e) => change('category', e.target.value)}><option value="">Choose category</option>{categories.map((category) => <option key={category.id} value={category.slug}>{category.name}</option>)}</select></label>
        <label>Price (GHS) *<input type="number" min="0" step="0.01" value={form.price} onChange={(e) => change('price', e.target.value)} required /></label>
        <label>Previous price (optional)<input type="number" min="0" step="0.01" value={form.compare_at_price} onChange={(e) => change('compare_at_price', e.target.value)} /></label>
        <label>Quantity in stock *<input type="number" min="0" step="1" value={form.quantity} onChange={(e) => change('quantity', e.target.value)} required /></label>
        <label>Low-stock alert when quantity reaches<input type="number" min="0" max="10000" step="1" value={form.low_stock_threshold} onChange={(e) => change('low_stock_threshold', e.target.value)} required /><small>Set 0 to disable the low-stock warning for this product. Out-of-stock status will still show.</small></label>
        <label className="field-full">Description<textarea rows={4} value={form.description} onChange={(e) => change('description', e.target.value)} /></label>
        <label>Sizes (comma separated)<input value={form.sizes} onChange={(e) => change('sizes', e.target.value)} placeholder="S, M, L, XL" /></label>
        <label>Colours (comma separated)<input value={form.colors} onChange={(e) => change('colors', e.target.value)} placeholder="Black, Pink, White" /></label>
        <div className="field-full upload-field"><span className="field-label">Product images</span><div className="image-upload-row"><label className="upload-button"><ImagePlus size={18} />{uploading ? 'Uploading…' : 'Upload image'}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploading} onChange={(e) => void uploadImage(e.target.files?.[0])} /></label><span>JPG, PNG, WEBP or AVIF · up to 10 MB each</span></div><div className="uploaded-images">{form.images.map((image, index) => <div key={`${image}-${index}`}><img src={image} alt={`Product image ${index + 1}`} /><button type="button" onClick={() => change('images', form.images.filter((_, i) => i !== index))} aria-label="Remove image"><X size={13} /></button></div>)}</div></div>
        <div className="field-full checkbox-row"><label><input type="checkbox" checked={form.is_active} onChange={(e) => change('is_active', e.target.checked)} /> Show on storefront</label><label><input type="checkbox" checked={form.is_featured} onChange={(e) => change('is_featured', e.target.checked)} /> Feature on homepage</label></div>
        <div className="field-full form-actions"><button type="button" className="button button-outline" onClick={() => setShowForm(false)}>Cancel</button><button className="button button-dark" disabled={busy || uploading}>{busy ? 'Saving…' : editingId ? 'Save changes' : 'Create product'}</button></div>
      </form>
    </section>}
    <section className="admin-panel"><div className="panel-heading"><div><h2>All products <span className="panel-count">{products.length}</span></h2><p>Manage visibility, pricing and stock.</p></div><label className="admin-search"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Find a product" /></label></div>
      <div className="admin-product-list">{visible.map((product) => <article key={product.id} className="admin-product-row"><div className="admin-product-thumb">{product.images?.[0] ? <img src={product.images[0]} alt={product.name} /> : <span>GA</span>}</div><div className="admin-product-name"><strong>{product.name}</strong><small>{product.category || 'Uncategorised'} · {formatMoney(product.price)}</small></div><div className="admin-product-stock"><strong>{product.quantity}</strong><small>in stock</small></div><span className={product.is_active ? 'status-pill status-live' : 'status-pill'}>{product.is_active ? 'Live' : 'Hidden'}</span><div className="admin-row-actions"><button className="icon-button" aria-label={`Edit ${product.name}`} onClick={() => startEdit(product)}><Pencil size={16} /></button>{product.is_active && <button className="text-action danger" onClick={() => void archive(product)}>Hide</button>}</div></article>)}{visible.length === 0 && <div className="empty-table">No products found. Add the first product to start building the shop.</div>}</div>
    </section>
  </div>;
}
