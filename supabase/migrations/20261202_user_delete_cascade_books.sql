-- Cascade-delete user books & reading statuses when an account or profile is removed,
-- and clean up any already-orphaned rows from previously deleted accounts/profiles.
-- Safe and idempotent to run multiple times in Supabase SQL Editor.

-- 1. One-time cleanup for orphaned books:
--    a) Any book with a UUID owner_id whose profile no longer exists in public.profiles
--    b) Any legacy book (null or non-UUID owner_id) with no matching active profile by id or full_name
delete from public.books b
where (
  b.owner_id is not null
  and b.owner_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  and not exists (select 1 from public.profiles p where p.id::text = b.owner_id)
) or (
  (b.owner_id is null or b.owner_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$')
  and not exists (select 1 from public.profiles p where p.id::text = coalesce(b.owner_id, ''))
  and not exists (select 1 from public.profiles p where lower(trim(p.full_name)) = lower(trim(b.owner_name)))
);

-- 2. Clean up orphaned reading statuses whose user_id no longer exists in public.profiles
delete from public.user_reading_status urs
where urs.user_id is not null
  and urs.user_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  and not exists (select 1 from public.profiles p where p.id::text = urs.user_id);

-- 3. Cancel still-open pending requests on deleted users' profiles (while preserving completed history)
update public.borrow_requests br
set status = case
  when br.status in ('pending_claim') then 'claim_cancelled'
  else 'cancelled'
end
where br.status in ('pending_approval', 'pending_claim', 'pending')
  and (
    (br.owner_id is not null
      and br.owner_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      and not exists (select 1 from public.profiles p where p.id::text = br.owner_id))
    or
    (br.borrower_id is not null
      and br.borrower_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      and not exists (select 1 from public.profiles p where p.id::text = br.borrower_id))
  );

-- 4. Trigger function to automatically remove user books & reading statuses on account/profile delete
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
