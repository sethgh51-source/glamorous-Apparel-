import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { Product } from '@/lib/types';
import { formatMoney } from '@/lib/format';
import { WishlistButton } from '@/components/wishlist-button';

export function ProductCard({ product, wishlistCount = 0 }: { product: Product; wishlistCount?: number }) {
  const image = product.images?.[0];
  const onSale = product.compare_at_price !== null && product.compare_at_price > product.price;
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <Link href={`/products/${product.slug}`} className="product-image-link" aria-label={`View ${product.name}`}>
          {image ? <img className="product-image" src={image} alt={product.name} loading="lazy" /> : <div className="product-placeholder"><span>GA</span><small>Image coming soon</small></div>}
        </Link>
        {onSale ? <span className="product-badge">SALE</span> : product.is_featured ? <span className="product-badge badge-dark">FEATURED</span> : null}
        <div className="product-heart"><WishlistButton productId={product.id} initialCount={wishlistCount} /></div>
        <Link href={`/products/${product.slug}`} className="quick-view"><span>View item</span><ArrowUpRight size={15} /></Link>
      </div>
      <div className="product-card-info">
        <div className="product-card-category">{product.category?.replaceAll('-', ' ') || 'New arrival'}</div>
        <Link href={`/products/${product.slug}`} className="product-name">{product.name}</Link>
        <div className="product-price-row"><strong>{formatMoney(product.price)}</strong>{onSale && <del>{formatMoney(product.compare_at_price!)}</del>}</div>
        {product.quantity <= 0 && <span className="stock-note">Out of stock</span>}
      </div>
    </article>
  );
}
