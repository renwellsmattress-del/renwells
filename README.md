# 🛏️ Renwells Mattress — E-Commerce + CRM Platform

A complete, production-ready premium mattress e-commerce website with integrated CRM, built for **Renwells Enterprise LLP**, Ahmedabad, Gujarat, India.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS v4 |
| Backend | Next.js API Routes (server-side rendered) |
| Database | Supabase (PostgreSQL) — optional; falls back to local JSON |
| Auth | Supabase Auth + HMAC session cookies |
| Payments | Razorpay (UPI, Cards, Net Banking, Wallets, COD) |
| Storage | Supabase Storage (product images, banners) |
| SEO | next/metadata, structured data, sitemap.xml, robots.txt |

---

## 🚀 Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

```bash
# Windows
copy .env.example .env.local

# Mac/Linux
cp .env.example .env.local
```

Then edit `.env.local` and fill in your credentials.

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

> **No Supabase required locally!** The app auto-uses a local JSON file at `.data/renwells-store.json` when Supabase env vars are not set.

---

## 🌐 Pages

### Storefront
| URL | Page |
|---|---|
| `/` | Homepage with hero, categories, bestsellers, reviews |
| `/mattresses` | All Mattresses catalog |
| `/pocket-spring-mattress` | Pocket Spring Mattresses |
| `/pu-foam-mattress` | PU Foam Mattresses |
| `/premium-mattress` | Premium / Euro-Top Mattresses |
| `/mattress-by-size` | Shop by Size |
| `/pillows-accessories` | Pillows & Accessories |
| `/products/[slug]` | Product Detail Page |
| `/cart` | Shopping Cart |
| `/checkout` | Checkout (Razorpay + COD) |
| `/order-confirmation/[orderNumber]` | Order Confirmation |
| `/track-order` | Order Tracking |
| `/account` | My Account & Order History |
| `/about` | About Renwells |
| `/manufacturing` | Manufacturing Excellence |
| `/quality-certification` | ISO 9001:2015 Quality |
| `/contact` | Contact Us |
| `/blog` | Blog |
| `/blog/[slug]` | Blog Post |
| `/faqs` | FAQs |
| `/privacy-policy` | Privacy Policy |
| `/terms-conditions` | Terms & Conditions |
| `/return-refund-policy` | Return & Refund Policy |
| `/shipping-policy` | Shipping Policy |

### Admin Panel (`/admin`)
| URL | Module |
|---|---|
| `/admin` | Dashboard (KPIs, recent orders & leads) |
| `/admin/products` | Full product CRUD with variants & images |
| `/admin/categories` | Category management with hierarchy |
| `/admin/orders` | Orders with status updates & tracking |
| `/admin/leads` | CRM: Leads pipeline management |
| `/admin/customers` | Customer directory |
| `/admin/reviews` | Reviews moderation |
| `/admin/coupons` | Coupon & discount management |
| `/admin/shipping` | Shipping rules & serviceable pincodes |
| `/admin/blogs` | Full blog editor |
| `/admin/banners` | Homepage banner management |
| `/admin/staff` | Staff & RBAC management |
| `/admin/settings` | Website settings (SEO, payment, contact) |

---

## 🔑 Key Environment Variables

```env
# Session (required)
SESSION_SECRET=your-32-char-random-string

# Razorpay
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_XXXX
RAZORPAY_KEY_SECRET=XXXX
RAZORPAY_WEBHOOK_SECRET=XXXX

# Supabase (optional for local dev)
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJh...
SUPABASE_SERVICE_ROLE_KEY=eyJh...

# Site
NEXT_PUBLIC_SITE_URL=https://renwellsmattress.com
```

See `.env.example` for the complete list.

---

## 👥 Demo Credentials

| Role | Email | Password |
|---|---|---|
| **Super Admin** | admin@renwellsmattress.com | Renwells@2026 |
| **Manager** | manager@renwellsmattress.com | Renwells@2026 |
| **Sales** | sales@renwellsmattress.com | Renwells@2026 |
| **Orders** | orders@renwellsmattress.com | Renwells@2026 |
| **Customer** | customer@example.com | Renwells@2026 |

> ⚠️ **Change all passwords before going live.**

---

## 💳 Razorpay Setup

1. Sign up at [razorpay.com](https://razorpay.com)
2. Get Key ID + Key Secret from Dashboard → Settings → API Keys
3. Create a webhook: Dashboard → Webhooks → `https://yourdomain.com/api/webhooks/razorpay`
4. Webhook event: `payment.captured`
5. Add credentials to `.env.local`

---

## 🏢 Supabase Setup (Production)

1. Create project at [supabase.com](https://supabase.com)
2. Run the SQL schema (from `src/lib/db/store.ts` comments or the separate schema file)
3. Enable Row Level Security on all tables
4. Upload your Renwells logo to Storage bucket `media`
5. Add Supabase credentials to `.env.local`

---

## 🚢 Deployment (Vercel)

1. Push code to GitHub
2. Import repo at [vercel.com](https://vercel.com)
3. Add all env vars in Vercel → Settings → Environment Variables
4. Deploy — Vercel auto-detects Next.js

### Pre-Launch Checklist
- [ ] Replace all demo products with real ones from Admin Panel
- [ ] Upload real Renwells logo to `/public/logo.png`
- [ ] Set Razorpay **LIVE** keys (not test keys)
- [ ] Configure Supabase production project
- [ ] Set `NEXT_PUBLIC_SITE_URL` to your real domain
- [ ] Add Google Analytics ID in Admin → Settings
- [ ] Submit sitemap: `https://yourdomain.com/sitemap.xml` to Google Search Console
- [ ] Change all demo staff passwords
- [ ] Configure shipping pincodes from Admin → Shipping
- [ ] Add real serviceable pincodes

---

## 📁 Project Structure

```
renwells-mattress/
├── src/
│   ├── app/
│   │   ├── (store)/          # Storefront pages (layout: SiteHeader + SiteFooter)
│   │   │   ├── page.tsx      # Homepage
│   │   │   ├── products/     # Product detail
│   │   │   ├── cart/         # Cart
│   │   │   ├── checkout/     # Checkout + Razorpay
│   │   │   └── ...           # All other storefront pages
│   │   ├── admin/            # Admin panel (standalone layout)
│   │   │   ├── layout.tsx    # Sidebar + session guard
│   │   │   ├── page.tsx      # Dashboard
│   │   │   └── ...           # All admin modules
│   │   ├── api/              # Next.js API routes
│   │   │   ├── admin/        # Admin CRUD APIs
│   │   │   ├── auth/         # Login, logout, register, me
│   │   │   ├── checkout/     # Order creation
│   │   │   ├── payments/     # Razorpay verification
│   │   │   ├── storefront/   # Catalog, coupons, reviews, tracking
│   │   │   └── webhooks/     # Razorpay webhook
│   │   ├── sitemap.ts        # Auto-generated XML sitemap
│   │   └── robots.ts         # robots.txt
│   ├── components/
│   │   ├── layout/           # SiteHeader, SiteFooter, CartDrawer, WhatsAppFloat
│   │   ├── providers/        # StoreProvider (cart, auth, wishlist context)
│   │   ├── seo/              # JSON-LD structured data
│   │   └── storefront/       # ProductCard, CatalogBrowser, HomeInteractive
│   ├── lib/
│   │   ├── auth/             # session.ts, rbac.ts, api-guard.ts
│   │   ├── db/               # store.ts (Supabase/JSON adapter), seed-data.ts
│   │   ├── supabase/         # client.ts, server.ts, config.ts
│   │   └── utils/format.ts   # formatINR, formatDate, slugify, truncate
│   └── types/database.ts     # TypeScript types for all DB tables
├── public/                   # Static assets (logo, og-image, etc.)
├── .env.example              # Environment variable template
├── package.json
└── README.md
```

---

## 📞 Business Contact

**Renwells Enterprise LLP**
Plot No. 7, New Amin State, Gujarat Wagh Bridge, Suresh Farm Road,
Gulbai Nagar, Baherampura, Ahmedabad, Gujarat – 380022

📞 +91 97239 28016 | +91 99787 29038
📧 renwellsmattress@gmail.com
🏅 ISO 9001:2015 Certified
🌐 [instagram.com/renwells.mattress](https://www.instagram.com/renwells.mattress/)
