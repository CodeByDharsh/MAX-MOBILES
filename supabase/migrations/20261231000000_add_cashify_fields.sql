ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS stock_type text DEFAULT 'Used',
ADD COLUMN IF NOT EXISTS original_price numeric,
ADD COLUMN IF NOT EXISTS offer_price numeric,
ADD COLUMN IF NOT EXISTS emi_monthly numeric,
ADD COLUMN IF NOT EXISTS warranty text,
ADD COLUMN IF NOT EXISTS extended_warranty text,
ADD COLUMN IF NOT EXISTS rating numeric,
ADD COLUMN IF NOT EXISTS review_count integer;
