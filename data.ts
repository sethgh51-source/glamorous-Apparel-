import { cache } from 'react';
import { BUSINESS_ID, FALLBACK_SETTINGS } from '@/lib/site';
import type { Category, Product, SiteSettings } from '@/lib/types';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseServiceClient } from '@/lib/supabase/service';

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return FALLBACK_SETTINGS;
    const { data } = await supabase
      .from('site_settings')
      .select('store_name,tagline,logo_url,hero_image_url,announcement,whatsapp_number,delivery_fee,free_delivery_threshold')
      .eq('tenant_id', BUSINESS_ID)
      .maybeSingle();
    return data ? { ...FALLBACK_SETTINGS, ...data } : FALLBACK_SETTINGS;
  } catch {
    return FALLBACK_SETTINGS;
  }
});

export const getCategories = cache(async (): Promise<Category[]> => {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data } = await supabase
      .from('categories')
      .select('id,name,slug,description,image_url,is_active')
      .eq('tenant_id', BUSINESS_ID)
      .eq('is_active', true)
      .order('sort_order', { ascending: true });
    return (data ?? []) as Category[];
  } catch {
    return [];
  }
});

export const getProducts = cache(async (options?: { category?: string; search?: string; featured?: boolean; limit?: number }): Promise<Product[]> => {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    let query = supabase
      .from('products')
      .select('id,tenant_id,name,slug,description,category,price,compare_at_price,quantity,sizes,colors,images,is_active,is_featured,created_at')
      .eq('tenant_id', BUSINESS_ID)
      .eq('is_active', true)
      .order('created_at', { ascending: false });
    if (options?.category) query = query.eq('category', options.category);
    if (options?.search) query = query.ilike('name', `%${options.search}%`);
    if (options?.featured) query = query.eq('is_featured', true);
    if (options?.limit) query = query.limit(options.limit);
    const { data } = await query;
    return (data ?? []) as Product[];
  } catch {
    return [];
  }
});

export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;
    const { data } = await supabase
      .from('products')
      .select('id,tenant_id,name,slug,description,category,price,compare_at_price,quantity,sizes,colors,images,is_active,is_featured,created_at')
      .eq('tenant_id', BUSINESS_ID)
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle();
    return (data as Product | null) ?? null;
  } catch {
    return null;
  }
}

export async function getWishlistCounts(productIds: string[]): Promise<Record<string, number>> {
  if (!productIds.length) return {};
  try {
    const service = createSupabaseServiceClient();
    const { data, error } = await service.rpc('get_public_wishlist_counts', { p_tenant_id: BUSINESS_ID });
    if (error) return {};
    const wanted = new Set(productIds);
    return Object.fromEntries((data ?? [])
      .filter((row: { product_id: string }) => wanted.has(row.product_id))
      .map((row: { product_id: string; wishlist_count: number }) => [row.product_id, Number(row.wishlist_count)]));
  } catch {
    return {};
  }
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  if (!ids.length) return [];
  try {
    const service = createSupabaseServiceClient();
    const { data } = await service
      .from('products')
      .select('id,tenant_id,name,slug,description,category,price,compare_at_price,quantity,sizes,colors,images,is_active,is_featured,created_at')
      .eq('tenant_id', BUSINESS_ID)
      .eq('is_active', true)
      .in('id', ids);
    return (data ?? []) as Product[];
  } catch {
    return [];
  }
}
