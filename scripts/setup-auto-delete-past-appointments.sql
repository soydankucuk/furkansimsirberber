-- ─────────────────────────────────────────────────────────────────────────────
-- Optional: automatically deletes appointments once their date is in the past.
-- Run this once in the Supabase SQL Editor (Project → SQL Editor → New query).
--
-- Example: if today is July 11, any row with appointment_date < 2026-07-11
-- (i.e. July 10 and earlier) gets deleted the next time the job runs.
--
-- ⚠️ This is a PERMANENT delete — once a past appointment is removed there is
-- no way to recover it (no "kaç müşteri geldi", no revenue history, etc. for
-- that day). If you might want that data later, consider lowering the risk
-- by increasing the retention window below (see the commented alternative).
-- ─────────────────────────────────────────────────────────────────────────────

-- 1. Enable the pg_cron extension (Supabase-managed Postgres extension for
--    scheduling recurring SQL jobs directly inside the database — no server,
--    no Vercel Cron, no Edge Function needed).
create extension if not exists pg_cron;

-- 2. Remove any previous version of this job so re-running this script is safe.
select cron.unschedule('delete-past-appointments')
where exists (select 1 from cron.job where jobname = 'delete-past-appointments');

-- 3. Schedule the daily cleanup.
--    Cron expression '0 0 * * *' = 00:00 UTC = 03:00 Türkiye saati (UTC+3),
--    every night — a quiet hour with no active bookings.
--    Keeps a 7-day buffer so you still have a short lookback window before
--    a day's appointments are permanently removed.
select cron.schedule(
  'delete-past-appointments',
  '0 0 * * *',
  $$ delete from public.appointments where appointment_date::date < current_date - interval '7 days'; $$
);

-- ── Alternative: delete the moment a day ends, no lookback at all ────────────
--
-- select cron.schedule(
--   'delete-past-appointments',
--   '0 0 * * *',
--   $$ delete from public.appointments where appointment_date::date < current_date; $$
-- );

-- ── Useful maintenance queries ────────────────────────────────────────────────
-- See all scheduled jobs:
--   select * from cron.job;
-- See job run history (success/failure, duration):
--   select * from cron.job_run_details order by start_time desc limit 20;
-- Disable the job entirely:
--   select cron.unschedule('delete-past-appointments');
