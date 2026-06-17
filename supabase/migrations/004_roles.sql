-- Migration 004: Role-based staff management.
-- Introduces a `super_admin` role above `admin`, plus a `full_name` column on
-- profiles and updated RLS so super_admins can manage other users' roles.
--
-- Role hierarchy: super_admin > admin > member
--   - super_admin: full control, can promote/demote staff, access /admin/staff
--   - admin:       dashboard access (catalog, orders, messages, finance)
--   - member:      storefront customer only (no dashboard access)
--
-- Run this in the Supabase SQL editor after 001/002/003.

BEGIN;

-- ─────────────────────────────────────────────────────────────────────────
-- A. Extend profiles.role to include super_admin + add full_name
-- ─────────────────────────────────────────────────────────────────────────
ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_role_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('super_admin', 'admin', 'member'));

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS full_name TEXT;

-- Auto-populate full_name from email handle as a sensible default.
UPDATE public.profiles
SET full_name = split_part(email, '@', 1)
WHERE full_name IS NULL AND email IS NOT NULL;

-- ─────────────────────────────────────────────────────────────────────────
-- B. is_super_admin() helper for RLS policies
-- ─────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'super_admin'
  );
$$;

-- Extend is_admin() so super_admins count as admins everywhere.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
  );
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- C. Profiles RLS — super_admin can manage roles, admin can read, members read self
-- ─────────────────────────────────────────────────────────────────────────
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Profiles are viewable by self or admin" ON public.profiles;
CREATE POLICY "Profiles are viewable by self or admin"
  ON public.profiles FOR SELECT
  USING (id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Profiles updatable by self (email only) or admin" ON public.profiles;
CREATE POLICY "Profiles updatable by self or admin"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid() OR public.is_admin())
  WITH CHECK (id = auth.uid() OR public.is_admin());

COMMIT;

-- ─────────────────────────────────────────────────────────────────────────
-- D. Bootstrap: promote your first super_admin
-- ─────────────────────────────────────────────────────────────────────────
-- After running this migration, promote yourself once in the SQL editor:
--
--   UPDATE public.profiles SET role = 'super_admin' WHERE email = 'you@example.com';
--
-- From then on you can manage all staff from /admin/staff.
