-- Chozhanadu Bikes — Supabase schema (snapshot of what is live in project yswtqtranjfpkpxmioyq).
-- RLS is ON for every table. The site uses ONLY the publishable (anon) key.
create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);
create table public.bikes (
  id text primary key,
  brand text not null, model text not null, variant text,
  body text default 'motorcycle', year int check (year between 1990 and 2100),
  km int check (km >= 0), price int check (price >= 0),      -- price 0 = "Call for price"
  fuel text default 'Petrol', cc int check (cc >= 0), city text, owners int default 1,
  color text, rto text, insurance_valid_till date,
  images text[] default '{}', highlights text[] default '{}', inspection jsonb default '{}',
  status text default 'available' check (status in ('available','reserved','sold','hidden')),
  is_demo boolean default true,
  created_at timestamptz default now(), updated_at timestamptz default now()
);
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  kind text check (kind in ('test_ride','reserve','sell_inspection','service','rto','insurance','finance','contact','exchange','enquiry')),
  bike_id text references public.bikes(id) on delete set null,
  name text check (char_length(name) between 2 and 80),
  phone text check (phone ~ '^[0-9+ -]{8,16}$'),
  email text check (email is null or char_length(email) <= 120),
  city text, slot_date date, slot_time text,
  details jsonb default '{}' check (pg_column_size(details) < 4000),
  status text default 'new' check (status in ('new','contacted','confirmed','done','cancelled')),
  user_id uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz default now()
);
create table public.wishlist (
  user_id uuid default auth.uid() references auth.users(id) on delete cascade,
  bike_id text references public.bikes(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (user_id, bike_id)
);
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins a where a.user_id = (select auth.uid())); $$;
-- (is_admin is callable by anon on purpose: it only answers "is the CURRENT user an admin" and is used inside RLS.)

alter table public.admins enable row level security;
alter table public.bikes enable row level security;
alter table public.bookings enable row level security;
alter table public.wishlist enable row level security;

create policy admins_self_read on public.admins for select to authenticated using (user_id = (select auth.uid()));
create policy bikes_public_read on public.bikes for select to anon, authenticated using (status <> 'hidden' or (select public.is_admin()));
create policy bikes_admin_insert on public.bikes for insert to authenticated with check ((select public.is_admin()));
create policy bikes_admin_update on public.bikes for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy bikes_admin_delete on public.bikes for delete to authenticated using ((select public.is_admin()));
create policy bookings_public_insert on public.bookings for insert to anon, authenticated with check (status = 'new' and (user_id is null or user_id = (select auth.uid())));
create policy bookings_read on public.bookings for select to authenticated using ((select public.is_admin()) or user_id = (select auth.uid()));
create policy bookings_admin_update on public.bookings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy bookings_admin_delete on public.bookings for delete to authenticated using ((select public.is_admin()));
create policy wishlist_own_read on public.wishlist for select to authenticated using (user_id = (select auth.uid()));
create policy wishlist_own_insert on public.wishlist for insert to authenticated with check (user_id = (select auth.uid()));
create policy wishlist_own_delete on public.wishlist for delete to authenticated using (user_id = (select auth.uid()));

-- Make someone an admin (after they create an account on login.html):
-- insert into public.admins (user_id) select id from auth.users where email = 'OWNER@EXAMPLE.COM';
