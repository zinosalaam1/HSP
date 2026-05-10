# HSP Photography — Full-Stack Setup Guide

## What's been built

| Layer | Tech | Status |
|---|---|---|
| Frontend | React 18, Vite, Tailwind v4, shadcn/ui | ✅ Complete |
| Auth | Supabase Auth (JWT, email/password) | ✅ Complete |
| Database | Supabase (PostgreSQL + RLS) | ✅ Complete |
| File storage | Supabase Storage | ✅ Complete |
| Orders | Real order creation + confirmation | ✅ Complete |
| Payment | Dummy system (Paystack slot ready) | ✅ Complete |
| Admin | Full CRUD dashboard | ✅ Complete |

---

## Step 1 — Create your Supabase project

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Click **New project**, pick a name (e.g. `hsp-photography`), set a strong password
3. Wait ~2 minutes for the project to provision

---

## Step 2 — Run database migrations

In your Supabase dashboard, go to **SQL Editor** and run each file in order:

```
supabase/migrations/001_initial_schema.sql   ← tables + RLS policies
supabase/migrations/002_seed_data.sql        ← products + testimonials
supabase/migrations/003_admin_user.sql       ← promote user to admin
supabase/migrations/004_rpc_functions.sql    ← inventory + storage
```

Paste each file's contents and hit **Run**.

---

## Step 3 — Set up Storage bucket

In Supabase dashboard:
1. Go to **Storage** → **New bucket**
2. Name: `product-images`
3. Check **Public bucket** ✅
4. Click **Create bucket**

Then add these policies under **Policies**:
- `SELECT` → `true` (anyone can view)  
- `INSERT` → `auth.role() = 'authenticated'` (only logged-in admins)

---

## Step 4 — Get your API keys

Go to **Settings → API** in your Supabase project:

- Copy **Project URL** → `VITE_SUPABASE_URL`
- Copy **anon / public** key → `VITE_SUPABASE_ANON_KEY`

---

## Step 5 — Configure environment

Edit `.env` in the project root:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## Step 6 — Create your admin account

1. Run the app: `pnpm dev` (or `npm run dev`)
2. Go to the **Register** page and sign up with `admin@hsp.com`
3. Check your email and click the confirmation link
4. In Supabase SQL Editor, run:
   ```sql
   UPDATE profiles SET role = 'admin' WHERE email = 'admin@hsp.com';
   ```
5. Log in — you'll now see the **Admin** link in the navbar

---

## Step 7 — Configure Supabase Auth settings

In Supabase → **Authentication → Settings**:

- **Site URL**: `http://localhost:5173` (dev) or your production URL
- **Redirect URLs**: Add your production URL when you deploy
- **Email confirmations**: Can be disabled for testing in Settings → Auth

---

## Step 8 — Install and run

```bash
# Install dependencies (adds @supabase/supabase-js)
pnpm install
# or: npm install

# Start dev server
pnpm dev
# or: npm run dev

# Open http://localhost:5173
```

---

## Fallback behaviour

If Supabase is not configured (empty `.env`), the app **gracefully falls back to mock data** — products from `mockData.ts` are shown in the shop and homepage. Orders and auth won't work without Supabase.

---

## Adding Paystack (when ready)

In `src/app/components/CheckoutPage.tsx`, find `handlePaymentSubmit` and replace the `sleep(2000)` block with:

```ts
// Initialize Paystack popup
const handler = window.PaystackPop.setup({
  key: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY,
  email: guestEmail || user?.email,
  amount: Math.round(total * 100), // Paystack uses kobo
  currency: 'NGN',
  ref: order.payment_reference,
  callback: async (response: { reference: string }) => {
    await confirmPayment(order.id);
    clearCart();
    setStep('confirmation');
    toast.success('Payment successful!');
  },
  onClose: () => {
    toast.error('Payment cancelled');
    setPaymentProcessing(false);
  },
});
handler.openIframe();
```

Then add to `index.html`:
```html
<script src="https://js.paystack.co/v1/inline.js"></script>
```

And add to `.env`:
```env
VITE_PAYSTACK_PUBLIC_KEY=pk_live_your_key_here
```

---

## Deployment (Vercel / Netlify)

```bash
pnpm build
```

Set these environment variables in your hosting dashboard:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Update Supabase **Site URL** and **Redirect URLs** to your production domain.

---

## Database schema overview

```
profiles          → extends auth.users (name, role: admin|customer)
products          → catalogue (public read, admin write)
product_variants  → size/format/price options per product
orders            → orders with shipping + payment tracking
order_items       → line items (with product snapshot for history)
testimonials      → homepage reviews (admin managed)
newsletter_subscribers → email list
```

Row Level Security is enabled on all tables.
