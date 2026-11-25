-- ============================================================================
-- RENWELLS MATTRESS (RENWELLS ENTERPRISE LLP)
-- Production PostgreSQL Schema + Row Level Security (RLS) for Supabase
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. ENUMS
-- ----------------------------------------------------------------------------
do $$ begin
  create type user_role as enum ('customer', 'super_admin', 'manager', 'sales_staff', 'order_staff');
exception when duplicate_object then null; end $$;

do $$ begin
  create type order_status as enum ('new_order', 'confirmed', 'processing', 'dispatched', 'delivered', 'cancelled', 'refunded');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_status as enum ('pending', 'awaiting_verification', 'paid', 'failed', 'refunded');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_method as enum ('razorpay', 'cod', 'manual_transfer');
exception when duplicate_object then null; end $$;

do $$ begin
  create type lead_source as enum ('website_enquiry', 'whatsapp_enquiry', 'phone_enquiry', 'contact_form', 'custom_size_request');
exception when duplicate_object then null; end $$;

do $$ begin
  create type lead_status as enum ('new', 'contacted', 'qualified', 'proposal_sent', 'converted', 'lost');
exception when duplicate_object then null; end $$;

do $$ begin
  create type followup_status as enum ('pending', 'completed', 'missed');
exception when duplicate_object then null; end $$;

-- ----------------------------------------------------------------------------
-- 2. PROFILES & RBAC HELPER FUNCTIONS
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  phone text,
  role user_role not null default 'customer',
  address text,
  city text,
  state text,
  pincode text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.current_user_role()
returns user_role
language sql
stable
security definer
as $$
  select role from public.profiles where id = auth.uid() and is_active = true;
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and is_active = true
      and role in ('super_admin', 'manager', 'sales_staff', 'order_staff')
  );
$$;

-- ----------------------------------------------------------------------------
-- 3. CATALOG: CATEGORIES, PRODUCTS, IMAGES, VARIANTS
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  display_order int not null default 0,
  is_active boolean not null default true,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  name text not null,
  slug text not null unique,
  sku_prefix text not null,
  short_description text not null,
  description text not null,
  material text not null,
  thickness_options text not null,
  warranty text not null,
  firmness text default 'Medium Firm',
  highlights text[] default '{}',
  is_best_seller boolean not null default false,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  is_demo boolean not null default false,
  display_order int not null default 0,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  alt_text text not null default '',
  display_order int not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  size_label text not null,
  dimensions_inches text not null,
  thickness text not null,
  sku text not null unique,
  mrp numeric(12,2) not null check (mrp >= 0),
  selling_price numeric(12,2) not null check (selling_price >= 0),
  discount_percent numeric(5,2) generated always as (
    case when mrp > 0 then round(((mrp - selling_price) / mrp) * 100, 2) else 0 end
  ) stored,
  stock_quantity int not null default 0 check (stock_quantity >= 0),
  is_custom_size boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. COUPONS & SHIPPING
-- ----------------------------------------------------------------------------
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text,
  discount_type text not null check (discount_type in ('percentage', 'fixed')),
  discount_value numeric(12,2) not null check (discount_value > 0),
  min_order_amount numeric(12,2) not null default 0,
  max_discount_amount numeric(12,2),
  usage_limit int,
  used_count int not null default 0,
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.shipping_rules (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  base_shipping_charge numeric(10,2) not null default 0,
  free_shipping_threshold numeric(12,2) not null default 0,
  estimated_delivery_text text not null default '',
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.serviceable_pincodes (
  id uuid primary key default gen_random_uuid(),
  pincode text not null unique,
  city text not null,
  state text not null,
  shipping_charge_override numeric(10,2),
  estimated_days text not null default '',
  cod_available boolean not null default true,
  is_serviceable boolean not null default true,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. ORDERS, ORDER ITEMS & PAYMENT TRANSACTIONS
-- ----------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address text not null,
  city text not null,
  state text not null,
  pincode text not null,
  subtotal numeric(12,2) not null,
  discount_amount numeric(12,2) not null default 0,
  coupon_code text,
  shipping_charge numeric(12,2) not null default 0,
  total_amount numeric(12,2) not null,
  payment_method payment_method not null,
  payment_status payment_status not null default 'pending',
  order_status order_status not null default 'new_order',
  razorpay_order_id text,
  razorpay_payment_id text,
  razorpay_signature text,
  manual_payment_ref text,
  tracking_number text,
  courier_name text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  size_label text not null,
  custom_dimensions text,
  thickness text not null,
  sku text not null,
  mrp numeric(12,2) not null,
  unit_price numeric(12,2) not null,
  quantity int not null check (quantity > 0),
  line_total numeric(12,2) not null
);

create table if not exists public.payment_transactions (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  gateway text not null,
  gateway_order_id text,
  gateway_payment_id text,
  amount numeric(12,2) not null,
  currency text not null default 'INR',
  status text not null,
  method text,
  verified_by_server boolean not null default false,
  raw_payload jsonb,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 6. WISHLISTS, CRM LEADS & FOLLOW-UPS
-- ----------------------------------------------------------------------------
create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, product_id)
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  city text,
  pincode text,
  lead_source lead_source not null default 'website_enquiry',
  lead_status lead_status not null default 'new',
  assigned_staff_id uuid references public.profiles(id) on delete set null,
  interested_product_id uuid references public.products(id) on delete set null,
  next_follow_up_date timestamptz,
  notes text,
  converted_order_id uuid references public.orders(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  staff_id uuid references public.profiles(id) on delete set null,
  scheduled_at timestamptz not null,
  status followup_status not null default 'pending',
  notes text not null,
  outcome text,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 7. REVIEWS, BLOGS, BANNERS & SETTINGS
-- ----------------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  customer_name text not null,
  city text,
  rating int not null check (rating between 1 and 5),
  title text not null,
  comment text not null,
  is_verified_purchase boolean not null default false,
  is_approved boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null,
  content text not null,
  cover_image text,
  category_tag text not null default 'Sleep Science',
  author_name text not null default 'Renwells Sleep Desk',
  seo_title text,
  seo_description text,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null,
  cta_primary_text text,
  cta_primary_link text,
  cta_secondary_text text,
  cta_secondary_link text,
  image_url text not null,
  position text not null default 'hero',
  display_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.website_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 8. INDEXES
-- ----------------------------------------------------------------------------
create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_slug on public.products(slug);
create index if not exists idx_variants_product on public.product_variants(product_id);
create index if not exists idx_orders_user on public.orders(user_id);
create index if not exists idx_orders_number on public.orders(order_number);
create index if not exists idx_orders_status on public.orders(order_status);
create index if not exists idx_leads_status on public.leads(lead_status);
create index if not exists idx_followups_lead on public.follow_ups(lead_id);
create index if not exists idx_reviews_product on public.reviews(product_id);

-- ----------------------------------------------------------------------------
-- 9. ROW LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.coupons enable row level security;
alter table public.shipping_rules enable row level security;
alter table public.serviceable_pincodes enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payment_transactions enable row level security;
alter table public.wishlists enable row level security;
alter table public.leads enable row level security;
alter table public.follow_ups enable row level security;
alter table public.reviews enable row level security;
alter table public.blog_posts enable row level security;
alter table public.banners enable row level security;
alter table public.website_settings enable row level security;

-- Public read access for active storefront catalog & content
create policy "Public read active categories" on public.categories for select using (is_active = true or public.is_staff());
create policy "Public read active products" on public.products for select using (is_active = true or public.is_staff());
create policy "Public read product images" on public.product_images for select using (true);
create policy "Public read active variants" on public.product_variants for select using (is_active = true or public.is_staff());
create policy "Public read shipping rules" on public.shipping_rules for select using (true);
create policy "Public read serviceable pincodes" on public.serviceable_pincodes for select using (true);
create policy "Public read approved reviews" on public.reviews for select using (is_approved = true or public.is_staff());
create policy "Public read published blogs" on public.blog_posts for select using (is_published = true or public.is_staff());
create policy "Public read active banners" on public.banners for select using (is_active = true or public.is_staff());
create policy "Public read website settings" on public.website_settings for select using (true);

-- Profiles: users read/update own profile; super_admin & manager manage staff
create policy "Users view own profile" on public.profiles for select using (auth.uid() = id or public.is_staff());
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Super admin manages profiles" on public.profiles for all using (public.current_user_role() = 'super_admin');

-- Orders: users view own orders; staff manage according to role
create policy "Users view own orders" on public.orders for select using (auth.uid() = user_id or public.is_staff());
create policy "Users view own order items" on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_staff()))
);
create policy "Staff manage orders" on public.orders for all using (public.current_user_role() in ('super_admin', 'manager', 'order_staff'));

-- Wishlists: strictly owned by user
create policy "Users manage own wishlist" on public.wishlists for all using (auth.uid() = user_id);

-- CRM Leads & Follow-ups: staff access; public can insert enquiries via API
create policy "Staff manage leads" on public.leads for all using (public.current_user_role() in ('super_admin', 'manager', 'sales_staff'));
create policy "Staff manage followups" on public.follow_ups for all using (public.current_user_role() in ('super_admin', 'manager', 'sales_staff'));

-- Catalog, Coupons, Shipping, Content, Settings: Admin & Manager write
create policy "Admin manager manage categories" on public.categories for all using (public.current_user_role() in ('super_admin', 'manager'));
create policy "Admin manager manage products" on public.products for all using (public.current_user_role() in ('super_admin', 'manager'));
create policy "Admin manager manage product images" on public.product_images for all using (public.current_user_role() in ('super_admin', 'manager'));
create policy "Admin manager manage variants" on public.product_variants for all using (public.current_user_role() in ('super_admin', 'manager', 'order_staff'));
create policy "Admin manager manage coupons" on public.coupons for all using (public.current_user_role() in ('super_admin', 'manager'));
create policy "Admin manager manage shipping" on public.shipping_rules for all using (public.current_user_role() in ('super_admin', 'manager', 'order_staff'));
create policy "Admin manager manage pincodes" on public.serviceable_pincodes for all using (public.current_user_role() in ('super_admin', 'manager', 'order_staff'));
create policy "Admin manager manage reviews" on public.reviews for all using (public.current_user_role() in ('super_admin', 'manager'));
create policy "Admin manager manage blogs" on public.blog_posts for all using (public.current_user_role() in ('super_admin', 'manager'));
create policy "Admin manager manage banners" on public.banners for all using (public.current_user_role() in ('super_admin', 'manager'));
create policy "Super admin manage settings" on public.website_settings for all using (public.current_user_role() = 'super_admin');
create policy "Staff read payment transactions" on public.payment_transactions for select using (public.current_user_role() in ('super_admin', 'manager', 'order_staff'));

-- Storage bucket for product & banner images
insert into storage.buckets (id, name, public)
values ('renwells-media', 'renwells-media', true)
on conflict (id) do nothing;
