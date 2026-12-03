-- Dedicated public writer profiles table so /author/:slug works live across devices
-- Safe and idempotent to run multiple times in Supabase SQL Editor.

create table if not exists public.writer_profiles (
  id text primary key,
  slug text not null unique,
  user_id uuid references auth.users on delete cascade,
  name text not null,
  pen_name text,
  native_name text,
  profession text,
  photo text,
  nationality text,
  country_flag text,
  born text,
  birth_place text,
  bio text,
  website_url text,
  literary_achievements jsonb default '[]'::jsonb,
  notable_works jsonb default '[]'::jsonb,
  social_links jsonb default '{}'::jsonb,
  is_claimed boolean default true,
  is_verified boolean default true,
  followers_count integer default 1,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_writer_profiles_slug on public.writer_profiles(slug);
create index if not exists idx_writer_profiles_user_id on public.writer_profiles(user_id);

alter table public.writer_profiles enable row level security;

drop policy if exists "Public writer profiles are viewable by everyone" on public.writer_profiles;
create policy "Public writer profiles are viewable by everyone"
  on public.writer_profiles for select
  using (true);

drop policy if exists "Users can insert own writer profile" on public.writer_profiles;
create policy "Users can insert own writer profile"
  on public.writer_profiles for insert
  with check (auth.uid() is not null and auth.uid() = user_id);

drop policy if exists "Users can update own writer profile" on public.writer_profiles;
create policy "Users can update own writer profile"
  on public.writer_profiles for update
  using (auth.uid() is not null and auth.uid() = user_id)
  with check (auth.uid() is not null and auth.uid() = user_id);

drop policy if exists "Users can delete own writer profile" on public.writer_profiles;
create policy "Users can delete own writer profile"
  on public.writer_profiles for delete
  using (auth.uid() is not null and auth.uid() = user_id);

-- Refresh PostgREST schema cache immediately
notify pgrst, 'reload schema';
