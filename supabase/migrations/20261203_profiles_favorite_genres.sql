-- Add favorite_genres column to public.profiles for cross-device reading preferences sync
-- Safe and idempotent to run multiple times in Supabase SQL Editor.

alter table if exists public.profiles
  add column if not exists favorite_genres jsonb;
