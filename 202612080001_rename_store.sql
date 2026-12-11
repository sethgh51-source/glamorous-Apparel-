-- Rename the store to "Glamorous and Classy Apparel" in the saved settings.
-- Run this once in the Supabase SQL editor (or with `supabase db push`).
update public.businesses
set name = 'Glamorous and Classy Apparel'
where id = '00000000-0000-0000-0000-000000000001';

update public.site_settings
set store_name = 'Glamorous and Classy Apparel'
where store_name in ('Glamorous Apparel', 'Glamorous and Classy Apparel');

alter table public.site_settings
  alter column store_name set default 'Glamorous and Classy Apparel';
