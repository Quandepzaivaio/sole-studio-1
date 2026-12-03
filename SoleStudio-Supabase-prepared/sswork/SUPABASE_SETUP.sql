-- SOLE STUDIO / Supabase schema baseline
-- Run in Supabase SQL Editor. This replaces the previous demo policies that
-- allowed anonymous visitors to insert/update/delete products.

create extension if not exists pgcrypto;

-- User profile linked to Supabase Auth. Never store passwords here.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  address text not null default '',
  role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), 'customer')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Product rows preserve the existing app's payload JSON structure.
create table if not exists public.products (
  id text primary key,
  payload jsonb not null,
  name text,
  price numeric not null default 0,
  old_price numeric not null default 0,
  category text,
  description text,
  stock integer not null default 0,
  image text,
  updated_at timestamptz not null default now()
);

-- Shared store records. Each logical collection is stored as one JSONB value.
-- App integration must use these keys: orders, reviews, feedback, promos,
-- settings, subscribers, and (only non-secret profile display data) users.
create table if not exists public.sole_store_state (
  key text primary key check (key in ('orders','reviews','feedback','promos','settings','subscribers')),
  payload jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.sole_store_state enable row level security;

-- Profiles: a user can read/update only their own non-role fields.
drop policy if exists "profile read self" on public.profiles;
create policy "profile read self" on public.profiles for select to authenticated
using (id = (select auth.uid()) or public.is_admin());
drop policy if exists "profile update self" on public.profiles;
create policy "profile update self" on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()) and role = 'customer');
drop policy if exists "admin manage profiles" on public.profiles;
create policy "admin manage profiles" on public.profiles for all to authenticated
using (public.is_admin()) with check (public.is_admin());

-- Public storefront may read products. Only admins may mutate them.
drop policy if exists "Public can read products" on public.products;
create policy "Public can read products" on public.products for select to anon, authenticated using (true);
drop policy if exists "Public can insert products" on public.products;
drop policy if exists "Public can update products" on public.products;
drop policy if exists "Public can delete products" on public.products;
drop policy if exists "admin manage products" on public.products;
create policy "admin manage products" on public.products for all to authenticated
using (public.is_admin()) with check (public.is_admin());

-- Public clients may read storefront state. Authenticated admins alone can write.
drop policy if exists "public read store state" on public.sole_store_state;
create policy "public read store state" on public.sole_store_state for select to anon, authenticated using (true);
drop policy if exists "admin manage store state" on public.sole_store_state;
create policy "admin manage store state" on public.sole_store_state for all to authenticated
using (public.is_admin()) with check (public.is_admin());

-- Admin profile grant: execute after the target user has signed up in Auth.
-- Replace the email if needed; this is intentionally explicit.
update public.profiles p
set role = 'admin', updated_at = now()
from auth.users u
where p.id = u.id and lower(u.email) = lower('quandepzaivaio@gmail.com');

-- Verify admin role.
select u.email, p.role
from auth.users u join public.profiles p on p.id = u.id
where lower(u.email) = lower('quandepzaivaio@gmail.com');

-- IMPORTANT:
-- Do not put a service_role/secret key in browser code.
-- The existing app.js is not yet fully converted to this schema. Run this SQL
-- only after backing up the current Supabase project. This schema deliberately
-- does NOT grant anonymous writes to orders/feedback/products.
