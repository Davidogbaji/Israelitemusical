-- ==============================================================================
-- ISREALITES MUSICAL VENTURES - Complete Database & Security Schema
-- Target: Supabase PostgreSQL
-- ==============================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 1. STORE OWNERS TABLE (Explicit Owner Authorization)
-- ==============================================================================
-- Restricts administrative write access to explicitly authorized owner UUIDs.
-- Never grant write permissions to generic authenticated users.

CREATE TABLE IF NOT EXISTS public.store_owners (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.store_owners ENABLE ROW LEVEL SECURITY;

-- Deny all direct client access to store_owners; managed via SQL/service role only.
DROP POLICY IF EXISTS "Deny all client reads on store_owners" ON public.store_owners;
CREATE POLICY "Deny all client reads on store_owners"
  ON public.store_owners
  FOR SELECT
  USING (FALSE);

REVOKE ALL ON TABLE public.store_owners FROM anon, authenticated;
GRANT ALL ON TABLE public.store_owners TO service_role;

-- Security-definer helper used by RLS policies across tables and storage
CREATE OR REPLACE FUNCTION public.is_store_owner()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    auth.uid() IS NOT NULL
    AND (
      EXISTS (
        SELECT 1
        FROM public.store_owners so
        WHERE so.user_id = auth.uid()
      )
      OR COALESCE((auth.jwt() -> 'app_metadata' ->> 'role') = 'owner', FALSE)
    );
$$;

REVOKE ALL ON FUNCTION public.is_store_owner() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_store_owner() TO anon, authenticated;

-- ==============================================================================
-- 2. UPDATED_AT TRIGGER FUNCTION
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ==============================================================================
-- 3. PRODUCTS TABLE
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2 AND char_length(name) <= 180),
  slug TEXT NOT NULL UNIQUE CHECK (
    slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
    AND char_length(slug) >= 2
    AND char_length(slug) <= 200
  ),
  category TEXT NOT NULL CHECK (
    category IN (
      'Guitars',
      'Drum Sets',
      'Keyboards',
      'Studio/PA',
      'Microphones',
      'Accessories'
    )
  ),
  brand TEXT NOT NULL CHECK (char_length(trim(brand)) >= 1 AND char_length(brand) <= 100),
  condition TEXT NOT NULL CHECK (condition IN ('Brand New', 'UK-Used')),
  price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
  description TEXT NOT NULL CHECK (char_length(trim(description)) >= 10 AND char_length(description) <= 5000),
  specs JSONB NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(specs) = 'object'),
  main_image TEXT NOT NULL CHECK (char_length(trim(main_image)) > 0),
  additional_images JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (
    jsonb_typeof(additional_images) = 'array'
    AND jsonb_array_length(additional_images) <= 3
  ),
  in_stock BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast catalog filtering, sorting, and search
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products (category);
CREATE INDEX IF NOT EXISTS idx_products_brand ON public.products (lower(brand));
CREATE INDEX IF NOT EXISTS idx_products_condition ON public.products (condition);
CREATE INDEX IF NOT EXISTS idx_products_in_stock ON public.products (in_stock);
CREATE INDEX IF NOT EXISTS idx_products_is_featured ON public.products (is_featured);
CREATE INDEX IF NOT EXISTS idx_products_price ON public.products (price);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON public.products (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_search_vector ON public.products USING GIN (
  to_tsvector('english', coalesce(name, '') || ' ' || coalesce(brand, '') || ' ' || coalesce(category, '') || ' ' || coalesce(description, ''))
);

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Enable RLS on products
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Table-level grants (required in addition to RLS policies)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT ON TABLE public.products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.products TO authenticated;
GRANT ALL ON TABLE public.products TO service_role;

-- Public read-only access
DROP POLICY IF EXISTS "Public can view products" ON public.products;
CREATE POLICY "Public can view products"
  ON public.products
  FOR SELECT
  TO anon, authenticated
  USING (TRUE);

-- Explicit store owner only write policies
DROP POLICY IF EXISTS "Store owner can insert products" ON public.products;
CREATE POLICY "Store owner can insert products"
  ON public.products
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_store_owner());

DROP POLICY IF EXISTS "Store owner can update products" ON public.products;
CREATE POLICY "Store owner can update products"
  ON public.products
  FOR UPDATE
  TO authenticated
  USING (public.is_store_owner())
  WITH CHECK (public.is_store_owner());

DROP POLICY IF EXISTS "Store owner can delete products" ON public.products;
CREATE POLICY "Store owner can delete products"
  ON public.products
  FOR DELETE
  TO authenticated
  USING (public.is_store_owner());

-- ==============================================================================
-- 4. STORE SETTINGS TABLE (Editable Info Only — WhatsApp Numbers Excluded)
-- ==============================================================================
-- Stores optional business policies & map link editable by the owner.
-- Official WhatsApp numbers remain strictly locked in environment variables.

CREATE TABLE IF NOT EXISTS public.store_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  business_hours TEXT NOT NULL DEFAULT 'Contact us for details',
  delivery_info TEXT NOT NULL DEFAULT 'Contact us for details',
  warranty_policy TEXT NOT NULL DEFAULT 'Contact us for details',
  returns_policy TEXT NOT NULL DEFAULT 'Contact us for details',
  faqs JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(faqs) = 'array'),
  google_maps_url TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_store_settings_updated_at ON public.store_settings;
CREATE TRIGGER trg_store_settings_updated_at
  BEFORE UPDATE ON public.store_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.store_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON TABLE public.store_settings TO anon, authenticated;
GRANT INSERT, UPDATE ON TABLE public.store_settings TO authenticated;
GRANT ALL ON TABLE public.store_settings TO service_role;

DROP POLICY IF EXISTS "Public can view store settings" ON public.store_settings;
CREATE POLICY "Public can view store settings"
  ON public.store_settings
  FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Store owner can insert store settings" ON public.store_settings;
CREATE POLICY "Store owner can insert store settings"
  ON public.store_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_store_owner());

DROP POLICY IF EXISTS "Store owner can update store settings" ON public.store_settings;
CREATE POLICY "Store owner can update store settings"
  ON public.store_settings
  FOR UPDATE
  TO authenticated
  USING (public.is_store_owner())
  WITH CHECK (public.is_store_owner());

-- ==============================================================================
-- 5. SUPABASE STORAGE BUCKET: product-images
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images',
  'product-images',
  TRUE,
  5242880, -- 5 MB limit per file
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Storage RLS Policies
DROP POLICY IF EXISTS "Public read access for product-images" ON storage.objects;
CREATE POLICY "Public read access for product-images"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Store owner can upload product-images" ON storage.objects;
CREATE POLICY "Store owner can upload product-images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'product-images'
    AND public.is_store_owner()
  );

DROP POLICY IF EXISTS "Store owner can update product-images" ON storage.objects;
CREATE POLICY "Store owner can update product-images"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'product-images'
    AND public.is_store_owner()
  )
  WITH CHECK (
    bucket_id = 'product-images'
    AND public.is_store_owner()
  );

DROP POLICY IF EXISTS "Store owner can delete product-images" ON storage.objects;
CREATE POLICY "Store owner can delete product-images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'product-images'
    AND public.is_store_owner()
  );
