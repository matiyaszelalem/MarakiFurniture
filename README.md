# Maraki Furniture

Handcrafted Ethiopian furniture blending artistry and modern design. Built with
Next.js (App Router), Tailwind CSS, and Supabase.

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in your Supabase credentials
npm run dev
```

Open `http://localhost:3000`.

## Project structure

```
app/
  (admin)/admin/              # Admin dashboard (gated by Supabase auth + role)
  (main)/                     # Public storefront pages
  api/                        # Public API routes (GET products, testimonials, companies; POST contact)
  auth/callback/               # Magic-link / OAuth callback
components/
  admin/                      # Dashboard-specific components (shell, table, forms)
  landing/                    # Storefront sections (hero, features, contact, etc.)
  ui/                         # Shared primitives (button, card, input, dialog, toast)
lib/
  supabase/                   # Client utilities (server, admin, browser, middleware)
  hooks/                      # Data-fetching hooks (useProducts, useTestimonials, useCompanies)
  context/                    # Language context (EN / AM)
supabase/migrations/          # SQL schema files
```

## Key pages

| Route | Description |
|---|---|
| `/` | Landing page |
| `/gallery` | Product gallery |
| `/marketplace` | Full storefront with filters & sort |
| `/about` | About Maraki |
| `/contact` | Contact form (saves to `messages` table) |
| `/login` | Admin sign-in (magic link / Google OAuth) |
| `/admin` | Dashboard overview |
| `/admin/products` | Product catalog CRUD |
| `/admin/testimonials` | Testimonial CRUD |
| `/admin/messages` | Contact form inbox |

## Database setup

See [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) for full instructions.

1. Create a Supabase project
2. Copy `.env.example` → `.env.local` and fill in credentials
3. Run `001_initial.sql` in the SQL Editor (products, testimonials, companies)
4. Run `002_admin.sql` in the SQL Editor (profiles, messages, auth)
5. Sign in at `/login` once, then promote yourself:
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE email = 'you@example.com';
   ```

## Design system

Everything derives from two places:

1. **`app/globals.css`** — HSL color tokens in `:root`. Rebrand by changing `--primary`, `--primary-dark`, `--primary-light`, and the background/foreground pair.
2. **`app/layout.tsx`** — Three font roles (`fontSans`, `fontDisplay`, `fontMono`) plus custom Amharic fonts.

Shared component classes in globals.css: `.btn-primary`, `.btn-ghost`, `.card-base`, `.card-dark`, `.section-heading-eyebrow`, `.section-heading-display`.

## Tech stack

- **Framework:** Next.js 16 (App Router, React 19)
- **Styling:** Tailwind CSS + tailwindcss-animate
- **UI primitives:** Radix UI (dialog, label, slot) + custom components
- **Backend:** Supabase (Auth, Database with RLS)
- **Forms:** React Hook Form + Zod validation
- **Animation:** GSAP
- **Icons:** Lucide React

## Deploying to Vercel

- **Prepare environment variables:** see [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) and set the following in your Vercel project settings:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY` (only for server-side operations; keep it secret)

- **Recommended Node version:** `18.x` (declared in [package.json](./package.json)).

- **Quick deploy:**

```bash
# push your repo to GitHub (or GitLab/Bitbucket) then on Vercel:
# 1. Import Project → select this repository → Framework Preset: Next.js
# 2. Add the environment variables above in Project Settings → Environment Variables
# 3. Deploy (Vercel will run `npm install` then `npm run build`)
```

- **Local preview of production build:**

```bash
npm install
npm run build
npm start
# open http://localhost:3000
```

- **Notes:**
  - Do not commit `.env.local` or secrets to the repo. Use Vercel's dashboard to set secrets per environment.
  - If you rely on Supabase migrations, run them in the Supabase dashboard (see [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)).
