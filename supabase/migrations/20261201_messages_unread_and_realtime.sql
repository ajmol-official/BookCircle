-- =====================================================================
-- BookCircle Migration: Messages Read-State RLS & Realtime Publication
-- Date: 2026-12-01
-- Target: Live Supabase PostgreSQL
-- =====================================================================

-- 1. Index for fast unread lookups and mark-as-read updates
create index if not exists idx_messages_receiver_unread
  on public.messages (receiver_id, sender_id)
  where is_read = false;

-- 2. Allow recipients to mark incoming messages as read
drop policy if exists "Receivers can mark their messages as read" on public.messages;
create policy "Receivers can mark their messages as read" on public.messages
  for update
  using (auth.uid() = receiver_id)
  with check (auth.uid() = receiver_id);

-- 3. Prevent tampering with immutable message fields on UPDATE (only is_read may change)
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

-- 4. Enable Supabase Realtime postgres_changes on public.messages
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
