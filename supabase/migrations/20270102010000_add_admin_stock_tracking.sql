ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS product_code text,
ADD COLUMN IF NOT EXISTS imei_number text,
ADD COLUMN IF NOT EXISTS in_stock boolean NOT NULL DEFAULT true,
ADD COLUMN IF NOT EXISTS sold_at timestamptz,
ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();
