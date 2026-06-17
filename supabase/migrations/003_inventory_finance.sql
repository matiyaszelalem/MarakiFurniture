-- Migration 003: Inventory, Finance, Categories/Materials, Orders, Expenses, Storage
-- Run this in the Supabase SQL editor (https://app.supabase.com) AFTER 001 and 002.
-- Safe to re-run (uses IF NOT EXISTS / idempotent backfills).

BEGIN;

-- ──────────────────────────────────────────────────────────────────────────
-- A. Extend the products table (additive columns only)
-- ──────────────────────────────────────────────────────────────────────────
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS sku TEXT,
  ADD COLUMN IF NOT EXISTS cost_val INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS stock_quantity INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS low_stock_threshold INTEGER NOT NULL DEFAULT 3,
  ADD COLUMN IF NOT EXISTS image_url TEXT,
  ADD COLUMN IF NOT EXISTS description_en TEXT,
  ADD COLUMN IF NOT EXISTS description_am TEXT;

-- Backfill stock quantity for existing seed rows:
-- in-stock products get a default of 10 units; out-of-stock get 0.
UPDATE products SET stock_quantity = 10 WHERE in_stock = TRUE  AND stock_quantity = 0;
UPDATE products SET stock_quantity = 0  WHERE in_stock = FALSE AND stock_quantity = 0;

-- ──────────────────────────────────────────────────────────────────────────
-- B. Categories lookup table
-- ──────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name_en TEXT UNIQUE NOT NULL,
  name_am TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

INSERT INTO categories (name_en, sort_order) VALUES
  ('Living Room', 1),
  ('Bedroom', 2),
  ('Dining', 3),
  ('Office', 4),
  ('Outdoor', 5)
ON CONFLICT (name_en) DO NOTHING;

-- ──────────────────────────────────────────────────────────────────────────
-- C. Materials lookup table
-- ──────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS materials (
  id SERIAL PRIMARY KEY,
  name_en TEXT UNIQUE NOT NULL,
  name_am TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

INSERT INTO materials (name_en, sort_order) VALUES
  ('Wanza', 1),
  ('Zigba', 2),
  ('Kosso', 3),
  ('Kerero', 4),
  ('Bamboo', 5)
ON CONFLICT (name_en) DO NOTHING;

-- ──────────────────────────────────────────────────────────────────────────
-- D. Orders
-- ──────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_number TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  shipping_address TEXT NOT NULL,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','confirmed','processing','shipped','delivered','cancelled')),
  payment_status TEXT NOT NULL DEFAULT 'unpaid'
    CHECK (payment_status IN ('unpaid','paid','refunded')),
  subtotal INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS orders_created_at_idx ON orders (created_at DESC);
CREATE INDEX IF NOT EXISTS orders_status_idx ON orders (status);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Anyone (guest checkout) may create an order.
DROP POLICY IF EXISTS "Anyone can create orders" ON orders;
CREATE POLICY "Anyone can create orders" ON orders
  FOR INSERT TO anon, authenticated WITH CHECK (TRUE);

-- Only admins can read / update / delete orders.
DROP POLICY IF EXISTS "Admins can read orders" ON orders;
CREATE POLICY "Admins can read orders" ON orders
  FOR SELECT USING (is_admin());

DROP POLICY IF EXISTS "Admins can update orders" ON orders;
CREATE POLICY "Admins can update orders" ON orders
  FOR UPDATE USING (is_admin());

DROP POLICY IF EXISTS "Admins can delete orders" ON orders;
CREATE POLICY "Admins can delete orders" ON orders
  FOR DELETE USING (is_admin());

-- ──────────────────────────────────────────────────────────────────────────
-- E. Order items
-- ──────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS order_items (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  unit_price INTEGER NOT NULL DEFAULT 0,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0)
);

CREATE INDEX IF NOT EXISTS order_items_order_id_idx ON order_items (order_id);

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Mirror the order policies: create for anyone, read for admins.
DROP POLICY IF EXISTS "Anyone can create order items" ON order_items;
CREATE POLICY "Anyone can create order items" ON order_items
  FOR INSERT TO anon, authenticated WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Admins can read order items" ON order_items;
CREATE POLICY "Admins can read order items" ON order_items
  FOR SELECT USING (is_admin());

DROP POLICY IF EXISTS "Admins can update order items" ON order_items;
CREATE POLICY "Admins can update order items" ON order_items
  FOR UPDATE USING (is_admin());

DROP POLICY IF EXISTS "Admins can delete order items" ON order_items;
CREATE POLICY "Admins can delete order items" ON order_items
  FOR DELETE USING (is_admin());

-- ──────────────────────────────────────────────────────────────────────────
-- F. Expenses
-- ──────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS expenses (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT NOT NULL,
  amount INTEGER NOT NULL DEFAULT 0 CHECK (amount >= 0),
  category TEXT NOT NULL DEFAULT 'Other',
  expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS expenses_expense_date_idx ON expenses (expense_date DESC);

ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins manage expenses" ON expenses;
CREATE POLICY "Admins manage expenses" ON expenses
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

COMMIT;

-- ──────────────────────────────────────────────────────────────────────────
-- G. Supabase Storage bucket for product images
-- (Run in the SQL editor — creates the bucket + RLS policies.)
-- ──────────────────────────────────────────────────────────────────────────
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Public read access for product images.
DROP POLICY IF EXISTS "Public read product images" ON storage.objects;
CREATE POLICY "Public read product images" ON storage.objects
  FOR SELECT USING (bucket_id = 'product-images');

-- Authenticated (admin) users can upload / update / delete.
DROP POLICY IF EXISTS "Authenticated upload product images" ON storage.objects;
CREATE POLICY "Authenticated upload product images" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Authenticated update product images" ON storage.objects;
CREATE POLICY "Authenticated update product images" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Authenticated delete product images" ON storage.objects;
CREATE POLICY "Authenticated delete product images" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'product-images');

-- End of migration
