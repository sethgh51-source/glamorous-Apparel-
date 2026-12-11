-- Add an editable homepage banner image URL without changing existing settings.
alter table public.site_settings
  add column if not exists hero_image_url text;

update public.site_settings
set hero_image_url = '/images/homepage-banner.jpg'
where hero_image_url is null;
