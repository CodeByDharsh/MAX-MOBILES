ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS battery_health text,
ADD COLUMN IF NOT EXISTS cycle_count integer;
