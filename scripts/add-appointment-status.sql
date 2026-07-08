-- ─────────────────────────────────────────────────────────────────────────────
-- One-time migration for the /admin dashboard.
-- Run this once in the Supabase SQL Editor (Project → SQL Editor → New query).
-- Safe to re-run: every statement is idempotent.
-- ─────────────────────────────────────────────────────────────────────────────

-- 1. Add the `status` column (defaults every existing/new row to "pending").
alter table public.appointments
  add column if not exists status text not null default 'pending';

alter table public.appointments
  drop constraint if exists appointments_status_check;

alter table public.appointments
  add constraint appointments_status_check
  check (status in ('pending', 'approved', 'cancelled', 'completed'));

create index if not exists appointments_date_idx
  on public.appointments (appointment_date);

-- 2. RLS: allow the signed-in admin (barber) to read every appointment.
drop policy if exists "Yetkili kullanıcı tüm randevuları okur" on public.appointments;
create policy "Yetkili kullanıcı tüm randevuları okur"
  on public.appointments for select
  to authenticated
  using (true);

-- 3. RLS: allow the signed-in admin to update appointment status.
drop policy if exists "Yetkili kullanıcı randevu durumunu günceller" on public.appointments;
create policy "Yetkili kullanıcı randevu durumunu günceller"
  on public.appointments for update
  to authenticated
  using (true)
  with check (true);

-- 4. Enable Realtime change events for this table (used for live sync in the
--    admin dashboard). No-op if already added to the publication.
alter publication supabase_realtime add table public.appointments;
