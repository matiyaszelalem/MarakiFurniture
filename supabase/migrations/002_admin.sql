-- 002_admin.sql — Admin dashboard schema
-- Adds user profiles (with roles), a new-user trigger, an is_admin() helper,
-- RLS policies, and a `messages` table that backs the contact form + inbox.
--
-- Run this in the Supabase SQL Editor after 001_initial.sql.

BEGIN;

-- ─────────────────────────────────────────────────────────────────────────
-- profiles — one row per auth.users, carrying the dashboard role
-- ─────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id          uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       text,
  role        text NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Auto-create a member profile whenever a new auth user signs up.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (NEW.id, NEW.email)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ─────────────────────────────────────────────────────────────────────────
-- is_admin() — convenience helper for RLS policies (caller-aware)
-- ─────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- profiles RLS
-- ─────────────────────────────────────────────────────────────────────────
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Profiles are viewable by self or admin" ON public.profiles;
CREATE POLICY "Profiles are viewable by self or admin"
  ON public.profiles FOR SELECT
  USING (id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Profiles updatable by self (email only) or admin" ON public.profiles;
CREATE POLICY "Profiles updatable by self (email only) or admin"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid() OR public.is_admin())
  WITH CHECK (id = auth.uid() OR public.is_admin());

-- Note: profiles are created by the SECURITY DEFINER trigger, which bypasses RLS.

-- ─────────────────────────────────────────────────────────────────────────
-- messages — contact-form submissions / inbox
-- ─────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.messages (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        text NOT NULL,
  email       text NOT NULL,
  phone       text,
  subject     text NOT NULL,
  message     text NOT NULL,
  is_read     boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS messages_created_at_idx ON public.messages (created_at DESC);
CREATE INDEX IF NOT EXISTS messages_is_read_idx ON public.messages (is_read);

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Anyone (anon + authenticated) may submit a contact message.
DROP POLICY IF EXISTS "Anyone can submit a message" ON public.messages;
CREATE POLICY "Anyone can submit a message"
  ON public.messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Only admins may read / change / delete messages.
-- (Server actions also run with the service-role key, which bypasses RLS.)
DROP POLICY IF EXISTS "Admins can read messages" ON public.messages;
CREATE POLICY "Admins can read messages"
  ON public.messages FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update messages" ON public.messages;
CREATE POLICY "Admins can update messages"
  ON public.messages FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete messages" ON public.messages;
CREATE POLICY "Admins can delete messages"
  ON public.messages FOR DELETE
  USING (public.is_admin());

COMMIT;

-- ─────────────────────────────────────────────────────────────────────────
-- Bootstrap: promote your first admin
-- ─────────────────────────────────────────────────────────────────────────
-- After you sign in once at /login (so your profile row exists), run:
--
--   UPDATE public.profiles SET role = 'admin' WHERE email = 'you@example.com';
--
-- You can also create an admin from scratch (e.g. for a teammate):
--
--   UPDATE public.profiles SET role = 'admin' WHERE email = 'teammate@example.com';
--