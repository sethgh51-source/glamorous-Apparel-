-- Per-product low-stock warning level. Existing products receive a default of five.
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS low_stock_threshold integer NOT NULL DEFAULT 5
  CHECK (low_stock_threshold >= 0 AND low_stock_threshold <= 10000);
