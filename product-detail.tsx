'use client';

import { useState } from 'react';
import { Check, Minus, Plus, ShoppingBag } from 'lucide-react';
import type { Product } from '@/lib/types';
import { formatMoney } from '@/lib/format';
import { useCart } from '@/components/cart-context';
import { WishlistButton } from '@/components/wishlist-button';

export function ProductDetail({ product, wishlistCount }: { product: Product; wishlistCount: number }) {
  const { addItem } = useCart();
  const [activeImage, setActiveImage] = useState(product.images?.[0] ?? '');
  const [size, setSize] = useState(product.sizes?.[0] ?? '');
  const [color, setColor] = useState(product.colors?.[0] ?? '');
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const images = product.images?.length ? product.images : [''];
  const available = product.quantity > 0;

  function addToBag() {
    addItem({ productId: product.id, name: product.name, slug: product.slug, price: product.price, image: product.images?.[0] ?? null, quantity, stock: product.quantity, size: size || undefined, color: color || undefined });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);
  }

  return (
    <div className="product-detail-grid">
      <div className="product-gallery">
        <div className="product-main-image">{activeImage ? <img src={activeImage} alt={product.name} /> : <div className="product-placeholder product-placeholder-large"><span>GA</span><small>Product image will appear here</small></div>}</div>
        {images.length > 1 && <div className="product-thumbnails">{images.map((image, index) => <button key={`${image}-${index}`} className={activeImage === image ? 'active' : ''} onClick={() => setActiveImage(image)}>{image && <img src={image} alt={`${product.name} view ${index + 1}`} />}</button>)}</div>}
      </div>
      <div className="product-detail-copy">
        <span className="eyebrow">{product.category?.replaceAll('-', ' ') || 'G&C PICK'}</span>
        <h1>{product.name}</h1>
        <div className="detail-price">{formatMoney(product.price)}{product.compare_at_price && product.compare_at_price > product.price ? <del>{formatMoney(product.compare_at_price)}</del> : null}</div>
        <div className="detail-wishlist"><WishlistButton productId={product.id} initialCount={wishlistCount} /> <span>people have saved this item</span></div>
        <p className="product-description">{product.description || 'A standout piece selected for your everyday style. Add it to your bag and make it yours.'}</p>
        {product.sizes?.length > 0 && <div className="option-group"><div className="option-heading"><strong>Size</strong><span>{size ? `Selected: ${size}` : 'Choose a size'}</span></div><div className="choice-row">{product.sizes.map((value) => <button key={value} className={size === value ? 'choice active' : 'choice'} onClick={() => setSize(value)}>{value}</button>)}</div></div>}
        {product.colors?.length > 0 && <div className="option-group"><div className="option-heading"><strong>Colour</strong><span>{color || 'Choose a colour'}</span></div><div className="choice-row">{product.colors.map((value) => <button key={value} className={color === value ? 'choice active' : 'choice'} onClick={() => setColor(value)}>{value}</button>)}</div></div>}
        <div className="detail-stock">{available ? <><span className="stock-dot" /> In stock · {product.quantity} available</> : <span className="out-of-stock">Currently out of stock</span>}</div>
        <div className="buy-row"><div className="quantity-stepper"><button aria-label="Decrease quantity" onClick={() => setQuantity((current) => Math.max(1, current - 1))}><Minus size={15} /></button><span>{quantity}</span><button aria-label="Increase quantity" onClick={() => setQuantity((current) => Math.min(product.quantity, current + 1))}><Plus size={15} /></button></div><button className="button button-dark add-to-bag" disabled={!available} onClick={addToBag}>{added ? <><Check size={17} /> Added to bag</> : <><ShoppingBag size={17} /> Add to bag</>}</button></div>
        <div className="delivery-note"><strong>Delivery</strong><span>Accra only. Delivery fee is shown at checkout.</span></div>
      </div>
    </div>
  );
}
