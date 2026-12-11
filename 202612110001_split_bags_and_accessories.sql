-- Split "Bags & Accessories" into two categories: Bags and Accessories. Run once in the Supabase SQL editor.
alter table public.categories add column if not exists image_url text;

-- The existing category becomes "Bags" (its products stay in it) and keeps/gets the bags photo.
update public.categories
set name = 'Bags',
    slug = 'bags',
    image_url = case when image_url is null or image_url = '/images/categories/bags-accessories.jpg'
                     then '/images/categories/bags.jpg' else image_url end
where tenant_id = '00000000-0000-0000-0000-000000000001' and slug = 'bags-accessories';

-- New sixth category.
insert into public.categories (tenant_id, name, slug, sort_order)
values ('00000000-0000-0000-0000-000000000001', 'Accessories', 'accessories', 6)
on conflict (tenant_id, slug) do nothing;
