-- Dedicated owner-scoped private contact table (never exposed in public.profiles)
-- Safe and idempotent to run multiple times in Supabase SQL Editor.

create table if not exists public.user_private_contacts (
  user_id uuid references auth.users on delete cascade primary key,
  phone_number text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.user_private_contacts enable row level security;

drop policy if exists "Users can view own private contacts" on public.user_private_contacts;
create policy "Users can view own private contacts"
  on public.user_private_contacts for select
  using (auth.uid() is not null and auth.uid() = user_id);

drop policy if exists "Users can insert own private contacts" on public.user_private_contacts;
create policy "Users can insert own private contacts"
  on public.user_private_contacts for insert
  with check (auth.uid() is not null and auth.uid() = user_id);

drop policy if exists "Users can update own private contacts" on public.user_private_contacts;
create policy "Users can update own private contacts"
  on public.user_private_contacts for update
  using (auth.uid() is not null and auth.uid() = user_id)
  with check (auth.uid() is not null and auth.uid() = user_id);

drop policy if exists "Users can delete own private contacts" on public.user_private_contacts;
create policy "Users can delete own private contacts"
  on public.user_private_contacts for delete
  using (auth.uid() is not null and auth.uid() = user_id);

-- Refresh PostgREST schema cache immediately
notify pgrst, 'reload schema';
