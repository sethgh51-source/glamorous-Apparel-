-- Glamorous Apparel - initial schema
-- Run this migration in the Supabase SQL Editor or with Supabase CLI.

create extension if not exists pgcrypto;

create table if not exists public.businesses (
  id uuid primary key,
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

insert into public.businesses (id, name, slug)
values ('00000000-0000-0000-0000-000000000001', 'Glamorous Apparel', 'glamorous-apparel')
on conflict (id) do nothing;

create table if not exists public.admin_memberships (
  tenant_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (tenant_id, user_id)
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.businesses(id) on delete cascade,
  name text not null,
  slug text not null,
  description text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (tenant_id, slug),
  unique (tenant_id, id)
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.businesses(id) on delete cascade,
  name text not null,
  slug text not null,
  description text,
  category text,
  price numeric(12,2) not null check (price >= 0),
  compare_at_price numeric(12,2) check (compare_at_price is null or compare_at_price >= 0),
  quantity integer not null default 0 check (quantity >= 0),
  sizes text[] not null default '{}',
  colors text[] not null default '{}',
  images text[] not null default '{}',
  is_active boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, slug),
  unique (tenant_id, id)
);

create index if not exists products_tenant_active_created_idx
  on public.products (tenant_id, is_active, created_at desc);
create index if not exists products_tenant_category_idx
  on public.products (tenant_id, category);

create table if not exists public.site_settings (
  tenant_id uuid primary key references public.businesses(id) on delete cascade,
  store_name text not null default 'Glamorous Apparel',
  tagline text not null default 'Own Your Look. Own Your Moment.',
  logo_url text,
  hero_image_url text default '/images/homepage-banner.jpg',
  announcement text not null default 'Fresh fits. New energy. Shop the latest drop.',
  whatsapp_number text not null default '',
  delivery_fee numeric(12,2) default null check (delivery_fee is null or delivery_fee >= 0),
  free_delivery_threshold numeric(12,2) check (free_delivery_threshold is null or free_delivery_threshold >= 0),
  updated_at timestamptz not null default now()
);

insert into public.site_settings (tenant_id)
values ('00000000-0000-0000-0000-000000000001')
on conflict (tenant_id) do nothing;

insert into public.categories (tenant_id, name, slug, sort_order)
values
  ('00000000-0000-0000-0000-000000000001', 'Women', 'women', 1),
  ('00000000-0000-0000-0000-000000000001', 'Men', 'men', 2),
  ('00000000-0000-0000-0000-000000000001', 'Kids', 'kids', 3),
  ('00000000-0000-0000-0000-000000000001', 'Shoes', 'shoes', 4),
  ('00000000-0000-0000-0000-000000000001', 'Bags & Accessories', 'bags-accessories', 5)
on conflict (tenant_id, slug) do nothing;

create table if not exists public.wishlist_entries (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.businesses(id) on delete cascade,
  product_id uuid not null,
  customer_id uuid references auth.users(id) on delete cascade,
  guest_id uuid,
  created_at timestamptz not null default now(),
  constraint wishlist_exactly_one_identity check (
    (customer_id is not null and guest_id is null) or
    (customer_id is null and guest_id is not null)
  ),
  constraint wishlist_product_tenant_fk foreign key (tenant_id, product_id)
    references public.products (tenant_id, id) on delete cascade
);

create unique index if not exists wishlist_customer_product_unique
  on public.wishlist_entries (tenant_id, customer_id, product_id)
  where customer_id is not null;
create unique index if not exists wishlist_guest_product_unique
  on public.wishlist_entries (tenant_id, guest_id, product_id)
  where guest_id is not null;
create index if not exists wishlist_tenant_product_idx
  on public.wishlist_entries (tenant_id, product_id);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.businesses(id) on delete restrict,
  customer_id uuid references auth.users(id) on delete set null,
  order_number text not null,
  payment_reference text unique,
  full_name text not null,
  email text not null,
  phone text not null,
  delivery_address text not null,
  delivery_city text not null default 'Accra',
  delivery_region text not null default 'Greater Accra',
  payment_method text not null check (payment_method in ('paystack', 'cash_on_delivery')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'pending', 'paid', 'failed', 'refunded')),
  order_status text not null default 'pending' check (order_status in ('pending', 'confirmed', 'processing', 'ready', 'delivered', 'cancelled')),
  subtotal numeric(12,2) not null check (subtotal >= 0),
  delivery_fee numeric(12,2) not null check (delivery_fee >= 0),
  total numeric(12,2) not null check (total >= 0),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  inventory_released boolean not null default false,
  unique (tenant_id, order_number)
);

create index if not exists orders_tenant_created_idx on public.orders (tenant_id, created_at desc);
create index if not exists orders_customer_created_idx on public.orders (customer_id, created_at desc);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_slug text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  selected_size text,
  selected_color text
);

create or replace function public.is_tenant_admin(p_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_memberships m
    where m.tenant_id = p_tenant_id and m.user_id = auth.uid()
  );
$$;

revoke all on function public.is_tenant_admin(uuid) from public;
grant execute on function public.is_tenant_admin(uuid) to anon, authenticated, service_role;

-- The service role calls these wishlist functions after validating the signed guest cookie.
create or replace function public.add_wishlist_item(
  p_tenant_id uuid,
  p_product_id uuid,
  p_customer_id uuid default null,
  p_guest_id uuid default null
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  if ((p_customer_id is null) = (p_guest_id is null)) then
    raise exception 'Exactly one wishlist identity is required';
  end if;

  if not exists (
    select 1 from public.products p
    where p.id = p_product_id and p.tenant_id = p_tenant_id and p.is_active = true
  ) then
    raise exception 'Product is unavailable';
  end if;

  insert into public.wishlist_entries (tenant_id, product_id, customer_id, guest_id)
  values (p_tenant_id, p_product_id, p_customer_id, p_guest_id)
  on conflict do nothing;

  select count(*)::integer into v_count
  from public.wishlist_entries where tenant_id = p_tenant_id and product_id = p_product_id;
  return v_count;
end;
$$;

create or replace function public.remove_wishlist_item(
  p_tenant_id uuid,
  p_product_id uuid,
  p_customer_id uuid default null,
  p_guest_id uuid default null
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  if ((p_customer_id is null) = (p_guest_id is null)) then
    raise exception 'Exactly one wishlist identity is required';
  end if;

  delete from public.wishlist_entries w
  where w.tenant_id = p_tenant_id
    and w.product_id = p_product_id
    and ((p_customer_id is not null and w.customer_id = p_customer_id)
      or (p_guest_id is not null and w.guest_id = p_guest_id));

  select count(*)::integer into v_count
  from public.wishlist_entries where tenant_id = p_tenant_id and product_id = p_product_id;
  return v_count;
end;
$$;

create or replace function public.merge_guest_wishlist(
  p_tenant_id uuid,
  p_guest_id uuid,
  p_customer_id uuid
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_merged integer;
begin
  if p_customer_id is null or p_guest_id is null then
    raise exception 'A guest and customer identity are required';
  end if;

  insert into public.wishlist_entries (tenant_id, product_id, customer_id)
  select w.tenant_id, w.product_id, p_customer_id
  from public.wishlist_entries w
  join public.products p on p.id = w.product_id and p.tenant_id = w.tenant_id and p.is_active = true
  where w.tenant_id = p_tenant_id and w.guest_id = p_guest_id
  on conflict do nothing;

  get diagnostics v_merged = row_count;

  delete from public.wishlist_entries where tenant_id = p_tenant_id and guest_id = p_guest_id;
  return v_merged;
end;
$$;

create or replace function public.get_public_wishlist_counts(p_tenant_id uuid)
returns table (product_id uuid, wishlist_count bigint)
language sql
stable
security definer
set search_path = public
as $$
  select w.product_id, count(*)::bigint
  from public.wishlist_entries w
  join public.products p on p.id = w.product_id and p.tenant_id = w.tenant_id and p.is_active = true
  where w.tenant_id = p_tenant_id
  group by w.product_id;
$$;

revoke all on function public.add_wishlist_item(uuid, uuid, uuid, uuid) from public, anon, authenticated;
revoke all on function public.remove_wishlist_item(uuid, uuid, uuid, uuid) from public, anon, authenticated;
revoke all on function public.merge_guest_wishlist(uuid, uuid, uuid) from public, anon, authenticated;
grant execute on function public.add_wishlist_item(uuid, uuid, uuid, uuid) to service_role;
grant execute on function public.remove_wishlist_item(uuid, uuid, uuid, uuid) to service_role;
grant execute on function public.merge_guest_wishlist(uuid, uuid, uuid) to service_role;
grant execute on function public.get_public_wishlist_counts(uuid) to anon, authenticated, service_role;

-- Place an order from trusted server-side product prices (never from browser-submitted prices).
create or replace function public.place_order(
  p_tenant_id uuid,
  p_customer_id uuid,
  p_full_name text,
  p_email text,
  p_phone text,
  p_delivery_address text,
  p_delivery_city text,
  p_delivery_region text,
  p_payment_method text,
  p_notes text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty integer;
  v_size text;
  v_color text;
  v_subtotal numeric(12,2) := 0;
  v_delivery numeric(12,2) := 0;
  v_total numeric(12,2) := 0;
  v_free_threshold numeric(12,2);
  v_order_id uuid;
  v_order_number text;
  v_updated integer;
begin
  if coalesce(trim(p_full_name), '') = '' or coalesce(trim(p_email), '') = '' or coalesce(trim(p_phone), '') = '' or coalesce(trim(p_delivery_address), '') = '' then
    raise exception 'Please provide all required contact and delivery details';
  end if;
  if lower(trim(p_delivery_city)) <> 'accra' then
    raise exception 'Delivery is currently available in Accra only';
  end if;
  if p_payment_method not in ('paystack', 'cash_on_delivery') then
    raise exception 'Unsupported payment method';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Your cart is empty';
  end if;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty < 1 or v_qty > 20 then raise exception 'Invalid product quantity'; end if;
    select * into v_product from public.products
    where id = (v_item->>'productId')::uuid and tenant_id = p_tenant_id and is_active = true;
    if not found then raise exception 'A product in your cart is no longer available'; end if;
    if v_product.quantity < v_qty then raise exception 'Not enough stock for %', v_product.name; end if;
    v_size := nullif(v_item->>'size', '');
    v_color := nullif(v_item->>'color', '');
    if cardinality(v_product.sizes) > 0 and (v_size is null or not (v_size = any(v_product.sizes))) then
      raise exception 'Choose a valid size for %', v_product.name;
    end if;
    if cardinality(v_product.colors) > 0 and (v_color is null or not (v_color = any(v_product.colors))) then
      raise exception 'Choose a valid colour for %', v_product.name;
    end if;
    v_subtotal := v_subtotal + (v_product.price * v_qty);
  end loop;

  select delivery_fee, free_delivery_threshold into v_delivery, v_free_threshold
  from public.site_settings where tenant_id = p_tenant_id;
  if v_delivery is null then raise exception 'The store has not configured its Accra delivery fee yet. Please contact the store.'; end if;
  if v_free_threshold is not null and v_subtotal >= v_free_threshold then v_delivery := 0; end if;
  v_total := v_subtotal + v_delivery;
  v_order_number := 'GA-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));

  insert into public.orders (
    tenant_id, customer_id, order_number, full_name, email, phone,
    delivery_address, delivery_city, delivery_region, payment_method,
    payment_status, order_status, subtotal, delivery_fee, total, notes
  ) values (
    p_tenant_id, p_customer_id, v_order_number, trim(p_full_name), lower(trim(p_email)), trim(p_phone),
    trim(p_delivery_address), 'Accra', coalesce(nullif(trim(p_delivery_region), ''), 'Greater Accra'), p_payment_method,
    case when p_payment_method = 'paystack' then 'pending' else 'unpaid' end,
    'pending', v_subtotal, v_delivery, v_total, nullif(trim(p_notes), '')
  ) returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::integer;
    select * into v_product from public.products
    where id = (v_item->>'productId')::uuid and tenant_id = p_tenant_id and is_active = true;
    update public.products set quantity = quantity - v_qty, updated_at = now()
    where id = v_product.id and tenant_id = p_tenant_id and quantity >= v_qty;
    get diagnostics v_updated = row_count;
    if v_updated = 0 then raise exception 'Stock changed for %. Please review your cart.', v_product.name; end if;
    insert into public.order_items (order_id, product_id, product_name, product_slug, quantity, unit_price, selected_size, selected_color)
    values (
      v_order_id, v_product.id, v_product.name, v_product.slug, v_qty, v_product.price,
      nullif(v_item->>'size', ''), nullif(v_item->>'color', '')
    );
  end loop;

  return jsonb_build_object('id', v_order_id, 'order_number', v_order_number, 'subtotal', v_subtotal, 'delivery_fee', v_delivery, 'total', v_total);
end;
$$;

create or replace function public.set_order_payment_paid(p_reference text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
begin
  select * into v_order from public.orders where payment_reference = p_reference for update;
  if not found then return false; end if;
  if v_order.payment_status = 'paid' then return true; end if;
  if v_order.order_status = 'cancelled' then return false; end if;

  update public.orders
  set payment_status = 'paid', order_status = case when order_status = 'pending' then 'confirmed' else order_status end, updated_at = now()
  where id = v_order.id;
  return true;
end;
$$;


create or replace function public.set_order_status(
  p_tenant_id uuid,
  p_order_id uuid,
  p_status text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_item record;
begin
  if p_status not in ('pending', 'confirmed', 'processing', 'ready', 'delivered', 'cancelled') then
    raise exception 'Invalid order status';
  end if;

  select * into v_order from public.orders
  where id = p_order_id and tenant_id = p_tenant_id
  for update;
  if not found then return false; end if;

  if v_order.order_status = 'cancelled' and p_status <> 'cancelled' then
    raise exception 'Cancelled orders cannot be reopened from the dashboard';
  end if;
  if v_order.order_status = 'delivered' and p_status <> 'delivered' then
    raise exception 'Delivered orders cannot be reopened or cancelled from the dashboard';
  end if;
  if p_status in ('confirmed', 'processing', 'ready', 'delivered') and v_order.payment_method = 'paystack' and v_order.payment_status <> 'paid' then
    raise exception 'Confirm Paystack payment before progressing this order';
  end if;
  if p_status = 'cancelled' and v_order.payment_status in ('pending', 'paid') then
    raise exception 'Orders with pending or received payments cannot be cancelled here. Resolve the payment first.';
  end if;

  if p_status = 'cancelled' and v_order.order_status <> 'cancelled' and not v_order.inventory_released then
    for v_item in select product_id, quantity from public.order_items where order_id = p_order_id loop
      if v_item.product_id is not null then
        update public.products set quantity = quantity + v_item.quantity, updated_at = now()
        where id = v_item.product_id and tenant_id = p_tenant_id;
      end if;
    end loop;
    update public.orders set inventory_released = true where id = p_order_id;
  end if;

  update public.orders set order_status = p_status, updated_at = now()
  where id = p_order_id and tenant_id = p_tenant_id;
  return true;
end;
$$;

create or replace function public.set_order_payment_failed(p_reference text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_item record;
begin
  select * into v_order from public.orders where payment_reference = p_reference for update;
  if not found or v_order.payment_status = 'paid' then return false; end if;

  if not v_order.inventory_released and v_order.order_status not in ('cancelled', 'delivered') then
    for v_item in select product_id, quantity from public.order_items where order_id = v_order.id loop
      if v_item.product_id is not null then
        update public.products set quantity = quantity + v_item.quantity, updated_at = now()
        where id = v_item.product_id and tenant_id = v_order.tenant_id;
      end if;
    end loop;
  end if;

  update public.orders set payment_status = 'failed', order_status = 'cancelled', inventory_released = true, updated_at = now()
  where id = v_order.id;
  return true;
end;
$$;

revoke all on function public.place_order(uuid, uuid, text, text, text, text, text, text, text, text, jsonb) from public, anon, authenticated;
revoke all on function public.set_order_payment_paid(text) from public, anon, authenticated;
revoke all on function public.set_order_status(uuid, uuid, text) from public, anon, authenticated;
revoke all on function public.set_order_payment_failed(text) from public, anon, authenticated;
grant execute on function public.place_order(uuid, uuid, text, text, text, text, text, text, text, text, jsonb) to service_role;
grant execute on function public.set_order_payment_paid(text) to service_role;
grant execute on function public.set_order_status(uuid, uuid, text) to service_role;
grant execute on function public.set_order_payment_failed(text) to service_role;

-- RLS: enable it on every public table.
alter table public.businesses enable row level security;
alter table public.admin_memberships enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.site_settings enable row level security;
alter table public.wishlist_entries enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Remove broad default table access, then grant only what the browser needs.
revoke all on public.businesses, public.admin_memberships, public.categories, public.products,
  public.site_settings, public.wishlist_entries, public.orders, public.order_items from anon, authenticated;

grant select on public.categories, public.products, public.site_settings to anon, authenticated;
grant select on public.admin_memberships to authenticated;
grant select on public.orders, public.order_items to authenticated;

create policy "active categories are public; admins can see all"
on public.categories for select to anon, authenticated
using (is_active or public.is_tenant_admin(tenant_id));
create policy "admins manage categories"
on public.categories for all to authenticated
using (public.is_tenant_admin(tenant_id)) with check (public.is_tenant_admin(tenant_id));

create policy "active products are public; admins can see all"
on public.products for select to anon, authenticated
using (is_active or public.is_tenant_admin(tenant_id));
create policy "admins manage products"
on public.products for all to authenticated
using (public.is_tenant_admin(tenant_id)) with check (public.is_tenant_admin(tenant_id));

create policy "store settings are public"
on public.site_settings for select to anon, authenticated using (true);
create policy "admins update store settings"
on public.site_settings for update to authenticated
using (public.is_tenant_admin(tenant_id)) with check (public.is_tenant_admin(tenant_id));

create policy "admins can read their own membership"
on public.admin_memberships for select to authenticated using (user_id = auth.uid());

create policy "customers can read their own orders; admins can read tenant orders"
on public.orders for select to authenticated
using (customer_id = auth.uid() or public.is_tenant_admin(tenant_id));
create policy "customers and admins can read order items"
on public.order_items for select to authenticated
using (
  exists (
    select 1 from public.orders o
    where o.id = order_items.order_id
      and (o.customer_id = auth.uid() or public.is_tenant_admin(o.tenant_id))
  )
);

-- No direct browser access to wishlist rows or order writes. Server routes validate identity and use service role.

-- Public media, private write access. Object keys must start with the tenant UUID.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('store-media', 'store-media', true, 10485760, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public = true, file_size_limit = 10485760, allowed_mime_types = excluded.allowed_mime_types;

create policy "store media is public to read"
on storage.objects for select to anon, authenticated
using (bucket_id = 'store-media');
create policy "tenant admins can upload store media"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'store-media'
  and public.is_tenant_admin((split_part(name, '/', 1))::uuid)
);
create policy "tenant admins can update store media"
on storage.objects for update to authenticated
using (bucket_id = 'store-media' and public.is_tenant_admin((split_part(name, '/', 1))::uuid))
with check (bucket_id = 'store-media' and public.is_tenant_admin((split_part(name, '/', 1))::uuid));
create policy "tenant admins can delete store media"
on storage.objects for delete to authenticated
using (bucket_id = 'store-media' and public.is_tenant_admin((split_part(name, '/', 1))::uuid));
