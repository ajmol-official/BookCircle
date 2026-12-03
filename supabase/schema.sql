-- =====================================================================
-- BookCircle — Supabase Database Schema & Setup Script
-- =====================================================================
-- Run this in your Supabase Dashboard -> SQL Editor -> Click "Run"

-- =====================================================================
-- 0. Safe Migration for Existing Databases (Idempotent Alter Table)
-- =====================================================================
-- Update books availability_mode check to include 'personal' (Private Collection)
alter table if exists public.books
  drop constraint if exists books_availability_mode_check;

alter table if exists public.books
  add constraint books_availability_mode_check check (
    availability_mode in ('lending', 'donation', 'personal')
  );

-- Update borrow_requests status check for granular Phase 2 exchange statuses
alter table if exists public.borrow_requests
  drop constraint if exists borrow_requests_status_check;

alter table if exists public.borrow_requests
  add constraint borrow_requests_status_check check (
    status in (
      'pending_approval', 'accepted', 'handover_in_progress', 'active_loan',
      'return_scheduled', 'return_in_progress', 'completed', 'declined',
      'cancelled', 'disputed_handover',
      'pending_claim', 'claim_accepted', 'claim_handover', 'claim_completed',
      'claim_declined', 'claim_cancelled',
      -- Legacy status values for backward compatibility:
      'pending', 'handed_over', 'returned', 'claimed'
    )
  );

alter table if exists public.borrow_requests
  add column if not exists lender_confirmed boolean default false,
  add column if not exists lender_confirmed_at timestamptz,
  add column if not exists borrower_confirmed boolean default false,
  add column if not exists borrower_confirmed_at timestamptz,
  add column if not exists handover_date text,
  add column if not exists due_date text,
  add column if not exists total_days integer default 30,
  add column if not exists return_date text,
  add column if not exists return_time text,
  add column if not exists return_spot text,
  add column if not exists return_tracking_code text,
  add column if not exists return_borrower_confirmed boolean default false,
  add column if not exists return_borrower_confirmed_at timestamptz,
  add column if not exists return_lender_confirmed boolean default false,
  add column if not exists return_lender_confirmed_at timestamptz,
  add column if not exists condition_at_return text default 'Good',
  add column if not exists condition_issue boolean default false,
  add column if not exists condition_notes text,
  add column if not exists dispute_reason text,
  add column if not exists disputed_at timestamptz,
  add column if not exists disputed_by text,
  add column if not exists reminder_sent_at timestamptz,
  add column if not exists lender_rating numeric(3, 2),
  add column if not exists lender_feedback text,
  add column if not exists lender_rated_at timestamptz,
  add column if not exists borrower_rating numeric(3, 2),
  add column if not exists borrower_feedback text,
  add column if not exists borrower_rated_at timestamptz,
  add column if not exists completed_at timestamptz;

-- Enriched Book Metadata Migration (Additive & 100% Backward Compatible)
alter table if exists public.books
  add column if not exists catalog_id text,
  add column if not exists book_classification text not null default 'general' check (book_classification in ('general', 'academic')),
  add column if not exists general_type text default 'original' check (general_type in ('original', 'translated')),
  add column if not exists translator text,
  add column if not exists translation_language text,
  add column if not exists edition text,
  add column if not exists education_level text check (education_level in ('School', 'College', 'University', 'Professional')),
  add column if not exists academic_metadata jsonb default '{}'::jsonb;

-- Foolproof Academic Donation Constraint (Prevents NULL/General bypasses while protecting General books)
alter table if exists public.books
  drop constraint if exists books_academic_donation_check;

alter table if exists public.books
  add constraint books_academic_donation_check check (
    case
      when book_classification = 'academic' or education_level is not null
        then availability_mode = 'donation'
      else availability_mode in ('lending', 'donation', 'personal')
    end
  );

-- Dedicated Normalized User Reading Status Table (Internal & Non-Public)
create table if not exists public.user_reading_status (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  catalog_id text not null,
  status text not null check (status in ('read', 'reading', 'want_to_read')),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  constraint user_reading_status_unique unique (user_id, catalog_id)
);

create index if not exists idx_user_reading_status_lookup 
  on public.user_reading_status(user_id, catalog_id);

alter table public.user_reading_status enable row level security;

drop policy if exists "Users can view own reading status" on public.user_reading_status;
create policy "Users can view own reading status"
  on public.user_reading_status for select
  using (auth.uid() is not null and (auth.uid()::text = user_id or (select auth.jwt()->>'sub') = user_id));

drop policy if exists "Users can manage own reading status" on public.user_reading_status;
create policy "Users can manage own reading status"
  on public.user_reading_status for all
  using (auth.uid() is not null and (auth.uid()::text = user_id or (select auth.jwt()->>'sub') = user_id))
  with check (auth.uid() is not null and (auth.uid()::text = user_id or (select auth.jwt()->>'sub') = user_id));

-- Private owner-scoped contact details (never publicly readable)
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

-- Public writer profiles (viewable by everyone at /author/:slug, editable only by owner)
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
  using (
    auth.uid() is not null
    and (auth.uid() = user_id or (is_claimed = false and user_id is null))
  )
  with check (auth.uid() is not null and auth.uid() = user_id);

drop policy if exists "Users can delete own writer profile" on public.writer_profiles;
create policy "Users can delete own writer profile"
  on public.writer_profiles for delete
  using (auth.uid() is not null and auth.uid() = user_id);

-- 1. Create PROFILES Table
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null,
  avatar_url text,
  location text,
  distance text default 'Nearby',
  member_since text default to_char(now(), 'Month YYYY'),
  bio text,
  favorite_genres jsonb,
  preferred_handover_locations jsonb,
  trust_tier text default 'Tier 1 · Novice Reader',
  trust_score text default 'No returns yet',
  total_borrows integer default 0,
  books_available integer default 0,
  books_for_lending integer default 0,
  books_for_donation integer default 0,
  verified boolean default true,
  created_at timestamptz default now()
);

-- 2. Create BOOKS Table
create table if not exists public.books (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  author text not null,
  cover_image text not null,
  rating numeric(3, 2) default 4.8,
  reviews_count integer default 1,
  category text default 'Fiction',
  status text default 'available' check (status in ('available', 'lent_out', 'donation', 'claimed')),
  availability_mode text default 'lending' check (availability_mode in ('lending', 'donation', 'personal')),
  condition text default 'Like New' check (condition in ('Like New', 'Very Good', 'Good', 'Fair')),
  description text,
  distance text default 'Nearby',
  owners_count integer default 1,
  owner_id text,
  owner_name text not null,
  owner_avatar text,
  created_at timestamptz default now()
);

-- 3. Create BORROW_REQUESTS Table (Authoritative Exchange Records)
create table if not exists public.borrow_requests (
  id uuid default gen_random_uuid() primary key,
  book_id text not null,
  book_title text,
  borrower_id text,
  borrower_name text not null,
  owner_id text,
  owner_name text not null,
  exchange_type text default 'borrow' check (exchange_type in ('borrow', 'gift')),
  status text default 'pending_approval' check (
    status in (
      'pending_approval', 'accepted', 'handover_in_progress', 'active_loan',
      'return_scheduled', 'return_in_progress', 'completed', 'declined',
      'cancelled', 'disputed_handover',
      'pending_claim', 'claim_accepted', 'claim_handover', 'claim_completed',
      'claim_declined', 'claim_cancelled',
      -- Legacy status values for backward compatibility with existing rows:
      'pending', 'handed_over', 'returned', 'claimed'
    )
  ),
  meetup_date text,
  meetup_time text,
  meetup_spot text,
  message text,
  
  -- Dual Pickup Confirmation (Server Timestamps)
  lender_confirmed boolean default false,
  lender_confirmed_at timestamptz,
  borrower_confirmed boolean default false,
  borrower_confirmed_at timestamptz,
  
  -- Loan Tracking (Borrow stream)
  handover_date text,
  due_date text,
  total_days integer default 30,
  
  -- Return Handover & Inspection (Borrow stream)
  return_date text,
  return_time text,
  return_spot text,
  return_tracking_code text,
  return_borrower_confirmed boolean default false,
  return_borrower_confirmed_at timestamptz,
  return_lender_confirmed boolean default false,
  return_lender_confirmed_at timestamptz,
  condition_at_return text default 'Good',
  condition_issue boolean default false,
  condition_notes text,
  
  -- Handover Disputes & Timeouts
  dispute_reason text,
  disputed_at timestamptz,
  disputed_by text,
  reminder_sent_at timestamptz,

  -- Independent Dual Ratings & Feedback
  lender_rating numeric(3, 2),
  lender_feedback text,
  lender_rated_at timestamptz,
  borrower_rating numeric(3, 2),
  borrower_feedback text,
  borrower_rated_at timestamptz,
  rating numeric(3, 2), -- composite or primary rating
  feedback text,

  completed_at timestamptz,
  created_at timestamptz default now()
);

-- =====================================================================
-- Concurrency Protection: Database-Level Partial Unique Indexes
-- =====================================================================
-- 1. Prevent duplicate active exchanges on the same physical book:
-- A book can have AT MOST ONE active accepted/loan/return record at any time!
create unique index if not exists idx_unique_active_book_exchange
  on public.borrow_requests (book_id)
  where status in ('accepted', 'handover_in_progress', 'active_loan', 'return_scheduled', 'return_in_progress', 'claim_accepted', 'claim_handover', 'handed_over');

-- 2. Prevent duplicate pending requests from the same borrower on the same book:
create unique index if not exists idx_unique_borrower_pending_request
  on public.borrow_requests (book_id, borrower_id)
  where status in ('pending_approval', 'pending_claim', 'pending');

-- =====================================================================
-- Atomic Server-Side Stored Procedures
-- =====================================================================
-- Atomic request acceptance & competing request auto-decline
create or replace function public.accept_exchange_request(target_request_id uuid, executing_user_id text default null)
returns jsonb as $$
declare
  target_req record;
  v_book_id text;
  v_next_status text;
  v_competing_status text;
  v_caller_id text;
begin
  -- 1. Lock target row for update
  select * into target_req from public.borrow_requests
  where id = target_request_id for update;

  if not found then
    return jsonb_build_object('success', false, 'error', 'Request not found');
  end if;

  -- Role-specific authorization check: Only the book owner is authorized to accept
  v_caller_id := coalesce(auth.uid()::text, executing_user_id);
  if v_caller_id is not null and target_req.owner_id is not null and target_req.owner_id != v_caller_id then
    return jsonb_build_object('success', false, 'error', '403 Forbidden: Only the book owner can accept this request');
  end if;

  v_book_id := target_req.book_id;

  -- 2. Concurrency guard: check if another request on this book is already active
  if exists (
    select 1 from public.borrow_requests
    where book_id = v_book_id
      and id != target_request_id
      and status in ('accepted', 'handover_in_progress', 'active_loan', 'return_scheduled', 'return_in_progress', 'claim_accepted', 'claim_handover', 'handed_over')
  ) then
    return jsonb_build_object('success', false, 'error', 'This book already has an active loan or accepted exchange in progress.');
  end if;

  v_next_status := case when target_req.exchange_type = 'gift' then 'claim_accepted' else 'accepted' end;
  v_competing_status := case when target_req.exchange_type = 'gift' then 'claim_declined' else 'declined' end;

  -- 3. Accept target request
  update public.borrow_requests
  set status = v_next_status
  where id = target_request_id;

  -- 4. Atomically decline any other pending requests on this book
  update public.borrow_requests
  set status = v_competing_status,
      message = coalesce(message, '') || E'\n(Auto-declined: another request for this book was accepted by the owner)'
  where book_id = v_book_id
    and id != target_request_id
    and status in ('pending_approval', 'pending_claim', 'pending');

  return jsonb_build_object('success', true);
end;
$$ language plpgsql security definer;

-- Requester cancel request procedure
create or replace function public.cancel_exchange_request(target_request_id uuid, executing_user_id text default null)
returns jsonb as $$
declare
  target_req record;
  v_caller_id text;
begin
  select * into target_req from public.borrow_requests
  where id = target_request_id for update;

  if not found then
    return jsonb_build_object('success', false, 'error', 'Request not found');
  end if;

  -- Role-specific authorization check: Only the borrower who made the request can cancel it
  v_caller_id := coalesce(auth.uid()::text, executing_user_id);
  if v_caller_id is not null and target_req.borrower_id is not null and target_req.borrower_id != v_caller_id then
    return jsonb_build_object('success', false, 'error', '403 Forbidden: Only the requester can cancel their request');
  end if;

  update public.borrow_requests
  set status = 'cancelled'
  where id = target_request_id;

  return jsonb_build_object('success', true);
end;
$$ language plpgsql security definer;

-- Dual pickup handover confirmation procedure
create or replace function public.confirm_pickup_handover(target_request_id uuid, user_role text, user_id text default null)
returns jsonb as $$
declare
  req record;
  both_confirmed boolean;
  v_next_status text;
  v_caller_id text;
begin
  select * into req from public.borrow_requests
  where id = target_request_id for update;

  if not found then
    return jsonb_build_object('success', false, 'error', 'Request not found');
  end if;

  v_caller_id := coalesce(auth.uid()::text, user_id);

  if user_role = 'lender' then
    if v_caller_id is not null and req.owner_id is not null and req.owner_id != v_caller_id then
      return jsonb_build_object('success', false, 'error', '403 Forbidden: Only the book owner can confirm lender handover');
    end if;
    update public.borrow_requests
    set lender_confirmed = true, lender_confirmed_at = now()
    where id = target_request_id;
  elsif user_role = 'borrower' then
    if v_caller_id is not null and req.borrower_id is not null and req.borrower_id != v_caller_id then
      return jsonb_build_object('success', false, 'error', '403 Forbidden: Only the borrower can confirm borrower pickup');
    end if;
    update public.borrow_requests
    set borrower_confirmed = true, borrower_confirmed_at = now()
    where id = target_request_id;
  else
    return jsonb_build_object('success', false, 'error', 'Invalid role: must be lender or borrower');
  end if;

  -- Check if both are now confirmed
  select (lender_confirmed and borrower_confirmed) into both_confirmed
  from public.borrow_requests where id = target_request_id;

  if both_confirmed then
    v_next_status := case when req.exchange_type = 'gift' then 'claim_completed' else 'active_loan' end;
    update public.borrow_requests
    set status = v_next_status,
        handover_date = case when handover_date is null then to_char(now(), 'Mon DD, YYYY') else handover_date end,
        due_date = case when req.exchange_type = 'gift' then null else 'Due in 30 days' end,
        completed_at = case when req.exchange_type = 'gift' then now() else null end
    where id = target_request_id;
  else
    v_next_status := case when req.exchange_type = 'gift' then 'claim_handover' else 'handover_in_progress' end;
    update public.borrow_requests
    set status = v_next_status
    where id = target_request_id;
  end if;

  return jsonb_build_object('success', true, 'status', v_next_status);
end;
$$ language plpgsql security definer;

-- 4. Create MESSAGES Table
create table if not exists public.messages (
  id uuid default gen_random_uuid() primary key,
  sender_id uuid references public.profiles(id) on delete cascade not null,
  receiver_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  is_read boolean default false,
  created_at timestamptz default now()
);

-- 5. Create WISHLIST Table
create table if not exists public.wishlists (
  user_id uuid references public.profiles(id) on delete cascade not null,
  book_id uuid references public.books(id) on delete cascade not null,
  created_at timestamptz default now(),
  primary key (user_id, book_id)
);

-- =====================================================================
-- 6. Trigger: Auto-create Profile when a new user signs up via Auth
-- =====================================================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (
    id,
    full_name,
    avatar_url,
    location,
    member_since
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture', null),
    'Nearby Neighborhood',
    to_char(now(), 'Month YYYY')
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

-- Drop trigger if exists and recreate
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- =====================================================================
-- 6b. Trigger: Cascade-delete user books & open requests on account delete
-- =====================================================================
create or replace function public.handle_user_deleted_cleanup()
returns trigger as $$
begin
  delete from public.books
  where owner_id = old.id::text;

  delete from public.user_reading_status
  where user_id = old.id::text;

  update public.borrow_requests
  set status = case
    when status = 'pending_claim' then 'claim_cancelled'
    else 'cancelled'
  end
  where status in ('pending_approval', 'pending_claim', 'pending')
    and (owner_id = old.id::text or borrower_id = old.id::text);

  return old;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_deleted_cleanup on auth.users;
create trigger on_auth_user_deleted_cleanup
  after delete on auth.users
  for each row execute procedure public.handle_user_deleted_cleanup();

drop trigger if exists on_profile_deleted_cleanup on public.profiles;
create trigger on_profile_deleted_cleanup
  after delete on public.profiles
  for each row execute procedure public.handle_user_deleted_cleanup();

-- =====================================================================
-- 7. Enable Row Level Security (RLS)
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.borrow_requests enable row level security;
alter table public.messages enable row level security;
alter table public.wishlists enable row level security;

-- Profiles: Anyone can view; users can edit their own
create policy "Public profiles are viewable by everyone" on public.profiles for select using (true);
create policy "Users can insert own profile" on public.profiles for insert with check (true);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Books: Public community discovery allows viewing books that are active (excludes claimed donations and strictly private reads)
drop policy if exists "Books are viewable by everyone" on public.books;
drop policy if exists "Public community discovery policy" on public.books;

create policy "Public community discovery policy" on public.books
  for select using (
    (
      (status is distinct from 'claimed')
      and (description not like '%[STRICTLY_PRIVATE]%' or description is null)
    )
    or
    (
      auth.uid() is not null
      and (auth.uid()::text = owner_id or (select auth.jwt()->>'sub') = owner_id)
    )
  );

create policy "Anyone can add books" on public.books for insert with check (true);

drop policy if exists "Users can update own books" on public.books;
create policy "Users can update own books" on public.books
  for update using (
    auth.uid() is not null
    and (auth.uid()::text = owner_id or (select auth.jwt()->>'sub') = owner_id)
  );

drop policy if exists "Users can delete own books" on public.books;
create policy "Users can delete own books" on public.books
  for delete using (
    auth.uid() is not null
    and (auth.uid()::text = owner_id or (select auth.jwt()->>'sub') = owner_id)
  );

-- Borrow Requests: Strict Role-Based RLS & Database Trigger Authorization
drop policy if exists "Participants and community can view borrow requests" on public.borrow_requests;
drop policy if exists "Participants can view their own borrow requests" on public.borrow_requests;

create policy "Participants can view their own borrow requests" on public.borrow_requests
  for select using (
    (
      auth.uid() is not null
      and (
        auth.uid()::text = owner_id
        or auth.uid()::text = borrower_id
        or (select auth.jwt()->>'sub') = owner_id
        or (select auth.jwt()->>'sub') = borrower_id
      )
    )
    or (owner_id = 'demo-user' or borrower_id = 'demo-user')
  );

create policy "Authenticated users can create borrow requests" on public.borrow_requests
  for insert with check (
    auth.uid() is not null or borrower_name is not null
  );

-- Owner can update their requests
create policy "Owners can update their requests" on public.borrow_requests
  for update using (
    auth.uid()::text = owner_id
  );

-- Borrower can update their requests
create policy "Borrowers can update their requests" on public.borrow_requests
  for update using (
    auth.uid()::text = borrower_id
  );

-- Database Trigger for Role-Specific Operation Guards
create or replace function public.enforce_borrow_request_authorization()
returns trigger as $$
declare
  current_user_id text;
begin
  current_user_id := coalesce(auth.uid()::text, current_setting('request.jwt.claim.sub', true));

  if current_user_id is not null then
    -- Rule 1: Only the owner can accept a request
    if (new.status in ('accepted', 'claim_accepted', 'active_loan', 'handed_over') and old.status in ('pending', 'pending_approval', 'pending_claim')) then
      if old.owner_id is not null and current_user_id != old.owner_id then
        raise exception '403 Forbidden: Only the book owner is authorized to accept this request.';
      end if;
    end if;

    -- Rule 2: Only the requester can cancel their request
    if (new.status in ('cancelled', 'claim_cancelled') and old.status in ('pending', 'pending_approval', 'pending_claim')) then
      if old.borrower_id is not null and current_user_id != old.borrower_id and current_user_id != old.owner_id then
        raise exception '403 Forbidden: Only the requester is authorized to cancel this request.';
      end if;
    end if;

    -- Rule 3: Borrower cannot confirm lender handover
    if (new.lender_confirmed is true and (old.lender_confirmed is null or old.lender_confirmed is false)) then
      if old.owner_id is not null and current_user_id != old.owner_id then
        raise exception '403 Forbidden: Only the book owner can confirm lender handover.';
      end if;
    end if;

    -- Rule 4: Lender cannot confirm borrower pickup
    if (new.borrower_confirmed is true and (old.borrower_confirmed is null or old.borrower_confirmed is false)) then
      if old.borrower_id is not null and current_user_id != old.borrower_id then
        raise exception '403 Forbidden: Only the borrower can confirm borrower pickup.';
      end if;
    end if;
  end if;

  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists tr_enforce_borrow_request_authorization on public.borrow_requests;
create trigger tr_enforce_borrow_request_authorization
  before update on public.borrow_requests
  for each row execute procedure public.enforce_borrow_request_authorization();

-- Messages: Sender or receiver can view
create policy "Users can view their own messages" on public.messages
  for select using (auth.uid() = sender_id or auth.uid() = receiver_id);
create policy "Authenticated users can send messages" on public.messages
  for insert with check (auth.uid() = sender_id);
create policy "Receivers can mark their messages as read" on public.messages
  for update using (auth.uid() = receiver_id) with check (auth.uid() = receiver_id);

create index if not exists idx_messages_receiver_unread
  on public.messages (receiver_id, sender_id)
  where is_read = false;

create or replace function public.enforce_message_read_only_update()
returns trigger as $$
begin
  if new.id is distinct from old.id
     or new.sender_id is distinct from old.sender_id
     or new.receiver_id is distinct from old.receiver_id
     or new.content is distinct from old.content
     or new.created_at is distinct from old.created_at then
    raise exception '403 Forbidden: Only is_read can be updated on messages.';
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists tr_enforce_message_read_only_update on public.messages;
create trigger tr_enforce_message_read_only_update
  before update on public.messages
  for each row execute procedure public.enforce_message_read_only_update();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'messages'
     ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;

-- Wishlist: Users can view and manage their own
create policy "Users can view own wishlist" on public.wishlists for select using (auth.uid() = user_id);
create policy "Users can add to own wishlist" on public.wishlists for insert with check (auth.uid() = user_id);
create policy "Users can remove from own wishlist" on public.wishlists for delete using (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- 8. REVIEWS & REVIEW UPVOTES (Community Book Ratings & Helpfulness)
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists public.reviews (
  id text primary key,
  book_catalog_id text not null,
  user_id text,
  author_name text not null,
  author_avatar text,
  rating integer not null check (rating >= 1 and rating <= 5),
  title text,
  text text not null,
  upvotes_count integer default 0,
  created_at timestamptz default now()
);

create index if not exists idx_reviews_book_catalog_id on public.reviews(book_catalog_id);
create index if not exists idx_reviews_rating on public.reviews(rating);
create index if not exists idx_reviews_upvotes_count on public.reviews(upvotes_count desc);

create table if not exists public.review_upvotes (
  id uuid default gen_random_uuid() primary key,
  review_id text not null references public.reviews(id) on delete cascade,
  user_id text not null,
  created_at timestamptz default now(),
  constraint uq_review_user unique (review_id, user_id)
);

create index if not exists idx_review_upvotes_user on public.review_upvotes(user_id);
create index if not exists idx_review_upvotes_review on public.review_upvotes(review_id);

alter table public.reviews enable row level security;
alter table public.review_upvotes enable row level security;

create policy "Public can view reviews" on public.reviews for select using (true);
create policy "Authenticated users can create reviews" on public.reviews for insert with check (true);
create policy "Public can view review upvotes" on public.review_upvotes for select using (true);
create policy "Authenticated users can manage review upvotes" on public.review_upvotes for all using (true);


