-- ==============================================================================
-- ISREALITES MUSICAL VENTURES - Table Grant Permissions Fix
-- Run this once in the Supabase Dashboard -> SQL Editor
-- ==============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- 1. Products table privileges (RLS still restricts writes to store owner only)
GRANT SELECT ON TABLE public.products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.products TO authenticated;
GRANT ALL ON TABLE public.products TO service_role;

-- 2. Store settings table privileges (RLS still restricts writes to store owner only)
GRANT SELECT ON TABLE public.store_settings TO anon, authenticated;
GRANT INSERT, UPDATE ON TABLE public.store_settings TO authenticated;
GRANT ALL ON TABLE public.store_settings TO service_role;

-- 3. Store owners table privileges (clients denied; service_role & SECURITY DEFINER only)
REVOKE ALL ON TABLE public.store_owners FROM anon, authenticated;
GRANT ALL ON TABLE public.store_owners TO service_role;

-- 4. Ensure is_store_owner() helper is executable by API roles
REVOKE ALL ON FUNCTION public.is_store_owner() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_store_owner() TO anon, authenticated, service_role;
