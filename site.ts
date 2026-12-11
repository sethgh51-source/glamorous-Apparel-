export const BUSINESS_ID = process.env.NEXT_PUBLIC_BUSINESS_ID ?? '00000000-0000-0000-0000-000000000001';
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const BRAND = {
  name: 'Glamorous and Classy Apparel',
  tagline: 'Own Your Look. Own Your Moment.',
  description: 'Fresh fashion, standout pieces and everyday essentials for your next moment.',
  currency: 'GHS',
  locale: 'en-GH',
  city: 'Accra',
  country: 'Ghana',
};

export const FALLBACK_SETTINGS = {
  store_name: BRAND.name,
  tagline: BRAND.tagline,
  logo_url: null as string | null,
  hero_image_url: '/images/homepage-banner.jpg',
  announcement: 'Fresh fits. New energy. Shop the latest drop.',
  whatsapp_number: '',
  delivery_fee: null as number | null,
  free_delivery_threshold: null as number | null,
};

// Legal details used by the Terms and Privacy pages. Edit these values, not the page text.
export const LEGAL = {
  version: '2026-12-08',
  lastUpdated: '8 December 2026',
  contactEmail: 'Larbipersis01@gmail.com',
  phoneDisplay: '059 244 4804',
  whatsappLink: 'https://wa.me/233592444804',
  address: 'Sowutuom, Accra, Ghana',
  businessName: 'Glamorous and Classy Apparel',
  returnWindowDays: 2,
  // Add your Data Protection Commission registration number here once you have one. It is shown on the Privacy page.
  dpcNumber: '',
};
