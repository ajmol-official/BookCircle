-- =====================================================================
-- BookCircle Migration: Authoritative Reader Reliability Aggregation
-- Date: 2026-12-02
-- Purpose:
--   1. Stop defaulting new users with 0 completed returns to '100% on schedule'
--   2. Automatically aggregate total_borrows, trust_score, and trust_tier on
--      public.profiles from completed borrow_requests rows via SECURITY DEFINER
--      so cross-user RLS privacy on borrow_requests stays strictly intact.
-- =====================================================================

-- 1. Fix default trust_score for newly created profiles
alter table if exists public.profiles
  alter column trust_score set default 'No returns yet';

-- Backfill existing zero-return profiles that carried the legacy placeholder
update public.profiles
set trust_score = 'No returns yet'
where coalesce(total_borrows, 0) = 0
  and trust_score = '100% on schedule';

-- 2. Aggregation helper: recomputes public reliability summary for a borrower
create or replace function public.recompute_reader_reliability(target_user_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total_returns integer := 0;
  v_on_time_count integer := 0;
  v_clean_on_time integer := 0;
  v_damage_count integer := 0;
  v_punctuality_pct integer := 0;
  v_trust_tier text := 'Tier 1 · Novice Reader';
  v_trust_score text := 'No returns yet';
begin
  if target_user_id is null or length(trim(target_user_id)) = 0 then
    return;
  end if;

  -- Only aggregate UUID-backed profiles
  if target_user_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return;
  end if;

  select
    count(*)::integer,
    count(*) filter (
      where coalesce(lender_feedback, '') not ilike '%Return: Late%'
        and coalesce(message, '') !~ '"daysLeft":-[0-9]+'
    )::integer,
    count(*) filter (
      where coalesce(condition_issue, false) = false
        and coalesce(condition_at_return, 'Good') <> 'Damaged'
        and coalesce(message, '') not ilike '%"conditionIssue":true%'
        and coalesce(message, '') not ilike '%"conditionVerified":"Damaged"%'
        and coalesce(lender_feedback, '') not ilike '%Return: Late%'
        and coalesce(message, '') !~ '"daysLeft":-[0-9]+'
    )::integer,
    count(*) filter (
      where coalesce(condition_issue, false) = true
        or coalesce(condition_at_return, 'Good') = 'Damaged'
        or coalesce(message, '') ilike '%"conditionIssue":true%'
        or coalesce(message, '') ilike '%"conditionVerified":"Damaged"%'
    )::integer
  into
    v_total_returns,
    v_on_time_count,
    v_clean_on_time,
    v_damage_count
  from public.borrow_requests
  where borrower_id = target_user_id
    and exchange_type = 'borrow'
    and status in ('completed', 'returned');

  if v_total_returns > 0 then
    v_punctuality_pct := round((v_clean_on_time::numeric / v_total_returns::numeric) * 100)::integer;
    v_trust_score := format('%s%% on schedule · %s/%s on time', v_punctuality_pct, v_on_time_count, v_total_returns);

    if v_total_returns >= 15 and v_on_time_count = v_total_returns and v_damage_count = 0 then
      v_trust_tier := 'Tier 5 · Exemplary Patron';
    elsif v_total_returns >= 5 and v_punctuality_pct >= 95 and v_damage_count = 0 then
      v_trust_tier := 'Tier 4 · Trusted Steward';
    elsif v_total_returns >= 3 and v_punctuality_pct >= 90 then
      v_trust_tier := 'Tier 3 · Punctual Neighbor';
    elsif v_total_returns >= 3 and v_on_time_count >= 1 then
      v_trust_tier := 'Tier 2 · Reliable Reader';
    else
      v_trust_tier := 'Tier 1 · Novice Reader';
    end if;
  end if;

  update public.profiles
  set
    total_borrows = v_total_returns,
    trust_tier = v_trust_tier,
    trust_score = v_trust_score
  where id = target_user_id::uuid;
end;
$$;

-- 3. Trigger on borrow_requests whenever a borrow completes or rating/condition changes
create or replace function public.trg_sync_reader_reliability()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    if old.exchange_type = 'borrow' and old.borrower_id is not null then
      perform public.recompute_reader_reliability(old.borrower_id);
    end if;
    return old;
  end if;

  if new.exchange_type = 'borrow' and new.borrower_id is not null then
    if tg_op = 'INSERT'
       or new.status is distinct from old.status
       or new.message is distinct from old.message
       or new.condition_issue is distinct from old.condition_issue
       or new.condition_at_return is distinct from old.condition_at_return
       or new.lender_feedback is distinct from old.lender_feedback then
      perform public.recompute_reader_reliability(new.borrower_id);
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists tr_sync_reader_reliability on public.borrow_requests;
create trigger tr_sync_reader_reliability
  after insert or update or delete on public.borrow_requests
  for each row execute procedure public.trg_sync_reader_reliability();
