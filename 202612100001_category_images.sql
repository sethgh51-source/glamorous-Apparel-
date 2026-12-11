-- Category tile images. Run once in the Supabase SQL editor.
alter table public.categories add column if not exists image_url text;

-- Starting photos for Men and Bags & Accessories only (files live in /public/images/categories).
update public.categories set image_url = '/images/categories/men.jpg'
  where tenant_id = '00000000-0000-0000-0000-000000000001' and slug = 'men' and image_url is null;
update public.categories set image_url = '/images/categories/bags-accessories.jpg'
  where tenant_id = '00000000-0000-0000-0000-000000000001' and slug = 'bags-accessories' and image_url is null;
