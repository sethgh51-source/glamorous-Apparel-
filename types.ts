export type Category = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  image_url?: string | null;
  is_active?: boolean;
};

export type Product = {
  id: string;
  tenant_id: string;
  name: string;
  slug: string;
  description: string | null;
  category: string | null;
  price: number;
  compare_at_price: number | null;
  quantity: number;
  low_stock_threshold: number;
  sizes: string[];
  colors: string[];
  images: string[];
  is_active: boolean;
  is_featured: boolean;
  created_at?: string;
};

export type SiteSettings = {
  store_name: string;
  tagline: string;
  logo_url: string | null;
  hero_image_url: string | null;
  announcement: string;
  whatsapp_number: string;
  delivery_fee: number | null;
  free_delivery_threshold: number | null;
};

export type CartLine = { productId: string; quantity: number };
