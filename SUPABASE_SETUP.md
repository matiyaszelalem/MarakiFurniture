# Maraki Furniture - Supabase Migration Guide

## Setup Instructions

### 1. Environment Variables
Your `.env.local` file is already configured with:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

### 2. Create Supabase Tables & Seed Data

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Go to **SQL Editor**
4. Copy the entire content from `supabase/migrations/001_initial.sql`
5. Paste and run it in the SQL editor

This will create:
- `products` — furniture items with prices, ratings, categories
- `testimonials` — customer reviews
- `companies` — trust bar partners
- `nav_links` — navigation menu
- `footer_links` — footer links

### 2b. Admin Schema

Run the second migration for admin features:

1. In the **SQL Editor**, copy and run `supabase/migrations/002_admin.sql`

This will create:
- `profiles` — user roles (admin/member), auto-created via trigger on signup
- `messages` — contact form submissions for the admin inbox
- Row-Level Security policies and an `is_admin()` helper function

### 2c. Inventory, Finance & Orders

Run the third migration for the marketplace checkout and inventory/finance features:

1. In the **SQL Editor**, copy and run `supabase/migrations/003_inventory_finance.sql`

This will:
- Extend `products` with `sku`, `cost_val`, `stock_quantity`, `low_stock_threshold`, `image_url`, `description_en`, `description_am`
- Backfill stock quantities for existing rows (10 for in-stock, 0 for out-of-stock)
- Create `categories` and `materials` lookup tables and seed them from the existing constants
- Create `orders` and `order_items` tables (with `MK-YYYY-NNNN` order numbers) plus RLS — anyone may place an order, only admins read/update/delete
- Create the `expenses` table for manual expense logging
- Create the `product-images` Storage bucket and its RLS policies (public read, authenticated write)

> The migration is idempotent (`IF NOT EXISTS` / `ON CONFLICT DO NOTHING`), so it is safe to re-run.

### 2d. Storage Bucket

The `003` migration creates the `product-images` public bucket automatically. No manual setup is needed — but if you prefer to create it in the dashboard:

1. Go to **Storage** → **New bucket**
2. Name it `product-images`, set it to **Public**
3. The RLS policies from the migration govern uploads (authenticated users) and reads (public).

### 3. Supabase Auth Setup

The dashboard uses **email + password** authentication.

1. Go to **Authentication** → **Providers**
2. Enable **Email** and make sure **Confirm email** is on (or off — your choice)
3. Under **Authentication** → **URL Configuration**, add your site URL (e.g. `http://localhost:3000`) to the allowed redirect URLs
4. The sign-in page is available at `/login`

#### Create demo accounts (recommended for quick testing)

A script is provided that creates two demo admin accounts with passwords:

```bash
node scripts/seed-demo-users.mjs
```

This creates:

| Email | Password | Role |
|---|---|---|
| `admin@maraki.dev` | `MarakiAdmin2026!` | admin |
| `editor@maraki.dev` | `MarakiEditor2026!` | admin |

Both can access the dashboard. The script is idempotent — re-running it updates passwords and ensures the `admin` role.

### 4. Data Management

All product, testimonial, and order data now comes from Supabase instead of hard-coded values.

**To update products:**
- Edit rows in the `products` table in Supabase, or use the admin dashboard at `/admin/products`

**To add testimonials:**
- Insert rows in the `testimonials` table (the storefront testimonials section reads from here)

**To manage categories / materials:**
- Use the admin dashboard at `/admin/categories` and `/admin/materials` for full CRUD

**To log expenses:**
- Use the admin dashboard at `/admin/expenses` to record manual expenses (rent, materials, wages, etc.)

### 5. API Routes

The app uses these API routes:
- `GET /api/products` — Fetch all products (supports `?category=` and `?material=` filters)
- `GET /api/testimonials` — Fetch all testimonials
- `GET /api/companies` — Fetch all companies
- `POST /api/contact` — Submit a contact form message (used by the storefront contact form)
- `POST /api/orders` — Place a new order (guest checkout). Creates the order + line items, decrements product stock, and returns the generated order number.

### 6. Admin Dashboard

A full admin dashboard is available at `/admin` with:

- **Overview** — KPI cards (catalog value, revenue, profit, unread messages), category breakdown, finance snapshot, low/out-of-stock alerts, and recent orders + messages.
- **Products** — Searchable, sortable table with full CRUD, inventory fields (SKU, cost, stock quantity, low-stock threshold), image upload, and auto-generated product key.
- **Categories** — Full CRUD for the category lookup table.
- **Materials** — Full CRUD for the materials/timber lookup table.
- **Orders** — View placed orders, update fulfillment status, and drill into order detail with line items.
- **Expenses** — Full CRUD for manually logged business expenses.
- **Messages** — Inbox for contact form submissions with read/unread toggle and detail views.

#### 6a. Admin Auth Setup

Authentication uses **email + password** (not magic links). See section 3 above for provider setup.

#### 6b. Grant Admin Access

**Easiest:** run the demo-account script, which creates users AND grants admin:

```bash
node scripts/seed-demo-users.mjs
```

**Manual** (for your own accounts): after running `002_admin.sql` and creating a user in the Supabase dashboard (Authentication → Users → Add user), promote them:

```sql
UPDATE public.profiles SET role = 'admin' WHERE email = 'you@example.com';
```

Only users with `role = 'admin'` can access the dashboard. The layout auto-creates a missing `profiles` row as a fallback if the signup trigger didn't fire.

### 7. Testing

Start the dev server:
```bash
npm run dev
```

Then visit:
- Homepage with featured products: `http://localhost:3000`
- Gallery page: `http://localhost:3000/gallery`
- Marketplace: `http://localhost:3000/marketplace`
- Checkout: `http://localhost:3000/checkout` (cart must have items)
- Login page: `http://localhost:3000/login`
- Admin dashboard: `http://localhost:3000/admin`

### Notes

- Products support a single main image (`image_url`), uploaded via the admin form to the `product-images` Storage bucket.
- All translations still come from `lib/translations.ts` (cart/checkout keys fall back to English if missing in Amharic).
- Products have optional Amharic names (`name_am`) and descriptions (`description_am`).
- Stock tracking uses `stock_quantity` + `low_stock_threshold`; products at or below the threshold surface as low-stock alerts on the overview. `in_stock` is flipped off automatically when an order drains stock to zero.
- Orders are order-capture only (no payment gateway). Payment is arranged manually after confirmation (cash on delivery / bank transfer).
- Finance is computed in the dashboard: revenue comes from orders, expenses are manually logged, profit = revenue − expenses.
- Contact form submissions are saved to the `messages` table and viewable in the admin inbox.

