-- NumberTrack starter schema for Supabase. Keep location data private.
create extension if not exists pgcrypto;
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text, created_at timestamptz not null default now()
);
create table if not exists public.location_shares (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 invite_token_hash text not null unique,
 active boolean not null default true,
 expires_at timestamptz not null,
 created_at timestamptz not null default now()
);
create table if not exists public.location_updates (
 share_id uuid primary key references public.location_shares(id) on delete cascade,
 latitude double precision not null check(latitude between -90 and 90),
 longitude double precision not null check(longitude between -180 and 180),
 accuracy_m double precision, updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.location_shares enable row level security;
alter table public.location_updates enable row level security;
create policy "profile owner reads own profile" on public.profiles
 for select to authenticated using(auth.uid()=id);
create policy "profile owner updates own profile" on public.profiles
 for update to authenticated using(auth.uid()=id) with check(auth.uid()=id);
create policy "owner manages own location shares" on public.location_shares
 for all to authenticated using(auth.uid()=owner_id) with check(auth.uid()=owner_id);
create policy "owner manages own location update" on public.location_updates
 for all to authenticated using(exists(select 1 from public.location_shares s where s.id=share_id and s.owner_id=auth.uid()))
 with check(exists(select 1 from public.location_shares s where s.id=share_id and s.owner_id=auth.uid()));
