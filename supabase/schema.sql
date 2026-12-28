-- ============================================================================
-- EARLE'S CAFE — COMPLETE SUPABASE POSTGRESQL SCHEMA + RLS + STORAGE + REALTIME
-- Run this entire script once in Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Core tables
create table if not exists public.admins (
  uid text primary key,
  email text not null,
  added_by text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.staff (
  uid text primary key,
  name text not null,
  email text not null,
  role text not null check (role in ('super_admin', 'admin', 'manager', 'cashier', 'inventory_manager', 'order_manager')),
  permissions jsonb not null default '[]'::jsonb,
  status text not null default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.settings (
  id text primary key check (id in ('business', 'website')),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id text primary key,
  name text not null,
  slug text unique not null,
  description text default '',
  subcategories jsonb not null default '[]'::jsonb,
  status text not null default 'active' check (status in ('active', 'inactive')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id text primary key,
  name text not null,
  sku text unique not null,
  barcode text default '',
  description text default '',
  images jsonb not null default '[]'::jsonb,
  category_id text default '',
  category_name text default '',
  subcategory text default '',
  brand text default 'Earle''s Cafe',
  sale_price numeric(12,2) not null default 0 check (sale_price >= 0),
  discount_price numeric(12,2) not null default 0 check (discount_price >= 0),
  stock integer not null default 0 check (stock >= 0),
  min_stock_alert integer not null default 5 check (min_stock_alert >= 0),
  weight text default '',
  variants jsonb not null default '[]'::jsonb,
  status text not null default 'active' check (status in ('active', 'inactive')),
  featured boolean not null default false,
  is_new_arrival boolean not null default false,
  is_best_seller boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Private wholesale costs isolated from public storefront reads
create table if not exists public.product_costs (
  product_id text primary key references public.products(id) on delete cascade,
  purchase_price numeric(12,2) not null default 0 check (purchase_price >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.stock_movements (
  id text primary key,
  product_id text not null,
  product_name text not null,
  sku text default '',
  type text not null check (type in ('stock_in', 'stock_out', 'sale', 'order', 'purchase', 'adjustment', 'damage', 'return')),
  quantity integer not null,
  previous_stock integer not null default 0,
  new_stock integer not null default 0,
  reason text default '',
  reference_id text default '',
  user_id text not null,
  user_name text default '',
  created_at timestamptz not null default now()
);

create table if not exists public.suppliers (
  id text primary key,
  name text not null,
  contact_name text default '',
  phone text default '',
  email text default '',
  address text default '',
  notes text default '',
  status text not null default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.purchases (
  id text primary key,
  purchase_number text not null,
  supplier_id text not null,
  supplier_name text not null,
  items jsonb not null default '[]'::jsonb,
  total_cost numeric(12,2) not null default 0,
  payment_status text not null default 'pending' check (payment_status in ('paid', 'partial', 'pending')),
  notes text default '',
  created_by text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.customers (
  id text primary key,
  name text not null,
  phone text default '',
  email text default '',
  address text default '',
  total_orders integer not null default 0,
  total_spent numeric(12,2) not null default 0,
  outstanding_balance numeric(12,2) not null default 0,
  notes text default '',
  user_id text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sales (
  id text primary key,
  invoice_number text unique not null,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(12,2) not null default 0,
  item_discount_total numeric(12,2) not null default 0,
  bill_discount numeric(12,2) not null default 0,
  tax_rate numeric(6,2) not null default 0,
  tax_amount numeric(12,2) not null default 0,
  grand_total numeric(12,2) not null default 0,
  total_cost numeric(12,2) not null default 0,
  gross_profit numeric(12,2) not null default 0,
  payment_method text not null check (payment_method in ('cash', 'card', 'bank_transfer', 'other')),
  amount_received numeric(12,2) not null default 0,
  change_amount numeric(12,2) not null default 0,
  status text not null default 'completed' check (status in ('completed', 'refunded', 'cancelled')),
  customer_id text default '',
  customer_name text default 'Walk-in Customer',
  cashier_id text not null,
  cashier_name text not null,
  notes text default '',
  order_type text default 'takeaway' check (order_type in ('dine_in', 'takeaway', 'delivery')),
  table_number text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id text primary key,
  order_number text unique not null,
  tracking_code text unique not null,
  user_id text not null default 'guest',
  customer_name text not null,
  customer_phone text not null,
  customer_email text default '',
  delivery_address text not null,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(12,2) not null default 0,
  shipping_fee numeric(12,2) not null default 0,
  discount numeric(12,2) not null default 0,
  tax_amount numeric(12,2) not null default 0,
  grand_total numeric(12,2) not null default 0,
  payment_method text not null default 'cod' check (payment_method in ('cod', 'online_pending', 'jazzcash', 'easypaisa', 'bank_transfer')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'confirmed', 'refunded')),
  payment_reference text default '',
  fulfillment_type text default 'delivery' check (fulfillment_type in ('delivery', 'pickup')),
  scheduled_date text default '',
  scheduled_slot text default '',
  promo_code text default '',
  status text not null default 'new_order' check (status in ('new_order', 'confirmed', 'processing', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned')),
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- PII-free order tracking lookup table
create table if not exists public.public_order_status (
  tracking_code text primary key,
  order_number text not null,
  status text not null default 'new_order',
  courier_name text default '',
  tracking_number text default '',
  item_count integer not null default 0,
  grand_total numeric(12,2) not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.shipments (
  id text primary key,
  order_id text not null,
  order_number text not null,
  courier_name text not null,
  tracking_number text not null,
  shipping_charges numeric(12,2) not null default 0,
  dispatch_date text default '',
  delivery_date text default '',
  status text not null default 'preparing' check (status in ('preparing', 'dispatched', 'in_transit', 'out_for_delivery', 'delivered', 'returned')),
  recipient_name text not null,
  recipient_phone text default '',
  delivery_address text not null,
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.expenses (
  id text primary key,
  title text not null,
  category text not null,
  amount numeric(12,2) not null default 0 check (amount >= 0),
  date text not null,
  payment_method text not null default 'cash' check (payment_method in ('cash', 'card', 'bank_transfer', 'other')),
  notes text default '',
  created_by text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id text primary key,
  action text not null,
  module text not null,
  entity_id text default '',
  summary text not null,
  actor_uid text not null,
  actor_email text not null,
  actor_role text not null,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_barcode on public.products(barcode);
create index if not exists idx_stock_movements_created on public.stock_movements(created_at desc);
create index if not exists idx_sales_created on public.sales(created_at desc);
create index if not exists idx_orders_created on public.orders(created_at desc);
create index if not exists idx_orders_user on public.orders(user_id);

-- 2. Security Helper Functions
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select
    lower(coalesce(auth.jwt() ->> 'email', '')) = 'enablersexpertryk@gmail.com'
    or exists (select 1 from public.admins where uid = auth.uid()::text);
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select
    public.is_admin()
    or exists (select 1 from public.staff where uid = auth.uid()::text and status = 'active');
$$;

create or replace function public.is_manager_or_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select
    public.is_admin()
    or exists (
      select 1 from public.staff
      where uid = auth.uid()::text
        and status = 'active'
        and role in ('super_admin', 'admin', 'manager')
    );
$$;

-- 2b. Explicit Table & Function Grants (RLS still enforces row-level access)
grant usage on schema public to anon, authenticated;
grant select on public.settings, public.categories, public.products, public.public_order_status to anon;
grant insert on public.orders, public.public_order_status to anon;
grant all on all tables in schema public to authenticated;
grant all on all sequences in schema public to authenticated;
grant execute on function public.is_admin(), public.is_staff(), public.is_manager_or_admin() to anon, authenticated;

-- 3. Enable Row Level Security (RLS)
alter table public.admins enable row level security;
alter table public.staff enable row level security;
alter table public.settings enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_costs enable row level security;
alter table public.stock_movements enable row level security;
alter table public.suppliers enable row level security;
alter table public.purchases enable row level security;
alter table public.customers enable row level security;
alter table public.sales enable row level security;
alter table public.orders enable row level security;
alter table public.public_order_status enable row level security;
alter table public.shipments enable row level security;
alter table public.expenses enable row level security;
alter table public.audit_logs enable row level security;

-- Drop existing policies safely for idempotent re-runs
do $$
declare
  pol record;
begin
  for pol in select policyname, tablename from pg_policies where schemaname = 'public' loop
    execute format('drop policy if exists %I on public.%I', pol.policyname, pol.tablename);
  end loop;
end $$;

-- Policies
create policy "admins_read_self_or_admin" on public.admins for select using (public.is_admin() or uid = auth.uid()::text);
create policy "admins_write_admin" on public.admins for all using (public.is_admin()) with check (public.is_admin());

create policy "staff_read_self_or_mgr" on public.staff for select using (public.is_manager_or_admin() or uid = auth.uid()::text);
create policy "staff_write_admin" on public.staff for all using (public.is_admin()) with check (public.is_admin());

create policy "settings_public_read" on public.settings for select using (true);
create policy "settings_mgr_write" on public.settings for all using (public.is_manager_or_admin()) with check (public.is_manager_or_admin());

create policy "categories_public_read" on public.categories for select using (status = 'active' or public.is_staff());
create policy "categories_staff_write" on public.categories for all using (public.is_staff()) with check (public.is_staff());

create policy "products_public_read" on public.products for select using (status = 'active' or public.is_staff());
create policy "products_staff_write" on public.products for all using (public.is_staff()) with check (public.is_staff());

create policy "product_costs_staff_all" on public.product_costs for all using (public.is_staff()) with check (public.is_staff());

create policy "stock_movements_staff_read" on public.stock_movements for select using (public.is_staff());
create policy "stock_movements_staff_insert" on public.stock_movements for insert with check (public.is_staff());

create policy "suppliers_staff_all" on public.suppliers for all using (public.is_staff()) with check (public.is_staff());
create policy "purchases_staff_all" on public.purchases for all using (public.is_staff()) with check (public.is_staff());

create policy "customers_staff_or_self_read" on public.customers for select using (public.is_staff() or (auth.uid() is not null and user_id = auth.uid()::text));
create policy "customers_staff_write" on public.customers for all using (public.is_staff()) with check (public.is_staff());

create policy "sales_staff_read" on public.sales for select using (public.is_staff());
create policy "sales_staff_insert" on public.sales for insert with check (public.is_staff());
create policy "sales_mgr_update" on public.sales for update using (public.is_manager_or_admin()) with check (public.is_manager_or_admin());

create policy "orders_public_insert" on public.orders for insert with check (status = 'new_order' and payment_status = 'pending');
create policy "orders_staff_or_owner_read" on public.orders for select using (public.is_staff() or (auth.uid() is not null and user_id = auth.uid()::text));
create policy "orders_staff_update" on public.orders for update using (public.is_staff()) with check (public.is_staff());

create policy "public_order_status_read" on public.public_order_status for select using (true);
create policy "public_order_status_insert" on public.public_order_status for insert with check (status = 'new_order');
create policy "public_order_status_staff_update" on public.public_order_status for update using (public.is_staff()) with check (public.is_staff());

create policy "shipments_staff_all" on public.shipments for all using (public.is_staff()) with check (public.is_staff());

create policy "expenses_mgr_all" on public.expenses for all using (public.is_manager_or_admin()) with check (public.is_manager_or_admin());

create policy "audit_logs_admin_read" on public.audit_logs for select using (public.is_admin());
create policy "audit_logs_staff_insert" on public.audit_logs for insert with check (public.is_staff());

-- 4. Storage bucket for product images and store assets
insert into storage.buckets (id, name, public)
values ('earles-assets', 'earles-assets', true)
on conflict (id) do nothing;

drop policy if exists "earles_assets_public_read" on storage.objects;
drop policy if exists "earles_assets_staff_insert" on storage.objects;
drop policy if exists "earles_assets_staff_update" on storage.objects;
drop policy if exists "earles_assets_staff_delete" on storage.objects;

create policy "earles_assets_public_read" on storage.objects for select using (bucket_id = 'earles-assets');
create policy "earles_assets_staff_insert" on storage.objects for insert with check (bucket_id = 'earles-assets' and public.is_staff());
create policy "earles_assets_staff_update" on storage.objects for update using (bucket_id = 'earles-assets' and public.is_staff());
create policy "earles_assets_staff_delete" on storage.objects for delete using (bucket_id = 'earles-assets' and public.is_staff());

-- 5. Enable Realtime replication
do $$
begin
  alter publication supabase_realtime add table public.orders;
exception when others then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.sales;
exception when others then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.products;
exception when others then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.categories;
exception when others then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.stock_movements;
exception when others then null;
end $$;

-- 6. Default settings rows (PKR)
insert into public.settings (id, data)
values (
  'business',
  '{
    "businessName": "Earle''s Cafe",
    "tagline": "The Taste You Desire",
    "address": "Pull Dari Sangi, Rahim Yar Khan, Punjab, Pakistan",
    "phone": "+92 303 2441113",
    "whatsapp": "+92 303 2441113",
    "email": "earlescafe1@gmail.com",
    "workingHours": "Mon, Sat, Sun: 6:00 AM – 12:00 AM | Tue–Thu: 6:00 AM – 11:30 PM | Fri: 6:00 AM – 1:00 PM & 2:00 PM – 11:30 PM",
    "currency": "PKR",
    "currencySymbol": "Rs.",
    "taxRate": 0,
    "shippingFee": 0,
    "freeShippingThreshold": 0,
    "codEnabled": true,
    "googleMapsUrl": "https://www.google.com/maps/place/Earle''s+Cafe+Dari+Sangi/@28.3898547,70.2900835,13.74z/data=!4m10!1m2!2m1!1searls+cafe!3m6!1s0x39375df1d41a76b9:0x7b0124aaca5c25b9!8m2!3d28.3931558!4d70.3315882!15sCgplYXJscyBjYWZlWgwiCmVhcmxzIGNhZmWSAQZiYWtlcnmaASRDaGREU1VoTk1HOW5TMFZQWDJ4M1pGOUhaM1p0T1cxblJSQULgAQD6AQQIABA1!16s%2Fg%2F11j24n2_cm",
    "googleMapsEmbedUrl": "https://maps.google.com/maps?q=28.3931558,70.3315882&z=16&output=embed",
    "invoiceFooter": "Thank you for visiting Earle''s Cafe — The Taste You Desire.",
    "promoCodes": []
  }'::jsonb
)
on conflict (id) do nothing;

insert into public.settings (id, data)
values (
  'website',
  '{
    "accentColor": "#003B2B",
    "heroTitle": "The Taste You Desire.",
    "heroSubtitle": "Handcrafted cakes, fine bakery items, traditional sweets, and freshly brewed cafe favorites at Earle''s Cafe, Rahim Yar Khan.",
    "socialFacebook": "https://web.facebook.com/Earlescafee",
    "socialInstagram": "https://www.instagram.com/earles_cafe"
  }'::jsonb
)
on conflict (id) do nothing;
