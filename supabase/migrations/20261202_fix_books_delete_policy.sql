-- =====================================================================
-- BookCircle Migration: Restore Owner DELETE & UPDATE Policies on books
-- Date: 2026-12-02
-- Purpose:
--   Ensure authenticated book owners can both UPDATE and DELETE their own
--   rows in public.books under Row Level Security.
-- =====================================================================

alter table if exists public.books enable row level security;

drop policy if exists "Users can update own books" on public.books;
create policy "Users can update own books" on public.books
  for update
  using (
    auth.uid() is not null
    and (
      lower(auth.uid()::text) = lower(owner_id)
      or lower(coalesce((select auth.jwt()->>'sub'), '')) = lower(owner_id)
    )
  );

drop policy if exists "Users can delete own books" on public.books;
create policy "Users can delete own books" on public.books
  for delete
  using (
    auth.uid() is not null
    and (
      lower(auth.uid()::text) = lower(owner_id)
      or lower(coalesce((select auth.jwt()->>'sub'), '')) = lower(owner_id)
    )
  );
