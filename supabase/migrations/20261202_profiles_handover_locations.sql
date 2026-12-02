-- Add preferred_handover_locations column to public.profiles for cross-device sync
-- Safe and idempotent to run multiple times in Supabase SQL Editor.

alter table if exists public.profiles
  add column if not exists preferred_handover_locations jsonb;
