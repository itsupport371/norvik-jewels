-- Norvik Jewels — Live gold rate (6 Dec 2026)
-- Client confirmed the API (gold-api.com) and formula to use for a live
-- 24K/10g gold rate, replacing the hardcoded TEST_GOLD_RATE_24K_PER_10G
-- constant in lib/pricing.ts (kept there only as a fallback if this table
-- or the live feed is ever unreachable — see lib/gold-rate.ts).
--
-- Two different writers need to update this single row, and this project
-- has no service-role key (RLS-only, same as every other table here):
--   1. The admin's own session, via /admin/settings (manual override, or
--      the "Refresh Now" button) — same pattern as every other admin write
--      in this project (0002_admin_write_policy.sql etc.): gated by the
--      ADMIN_EMAILS allow-list, checked against auth.jwt().
--   2. A Vercel Cron job (app/api/cron/update-gold-rate/route.ts), which
--      runs with NO logged-in session at all — there is no JWT to check,
--      so it can't use the same policy. Instead it calls the
--      `update_gold_rate_from_cron` function below, which runs as
--      SECURITY DEFINER (bypassing RLS internally) but only after checking
--      a shared secret passed in as an argument — the one deliberate,
--      narrowly-scoped exception to this table's RLS, not a general bypass.
--
-- IMPORTANT — before running this in the Supabase SQL Editor: the secret
-- below must match the CRON_SECRET environment variable set in Vercel
-- (Project Settings -> Environment Variables). It's already filled in here
-- with a real generated value — just make sure the SAME value is also set
-- as CRON_SECRET in Vercel. If it's ever rotated, update it in BOTH places.

create table app_settings (
  id int primary key default 1,
  gold_rate_24k_per_10g numeric not null,
  gold_rate_updated_at timestamptz not null default now(),
  gold_rate_source text not null default 'manual', -- 'manual' | 'api'
  constraint app_settings_singleton check (id = 1)
);

insert into app_settings (id, gold_rate_24k_per_10g, gold_rate_source)
values (1, 141776, 'manual');

alter table app_settings enable row level security;

-- Every page that prices a product reads this (server-side, via
-- lib/gold-rate.ts) — needs to be readable with no session at all, same as
-- the public `products` table.
create policy "Anyone can read app settings"
  on app_settings for select
  using (true);

-- Manual override / "Refresh Now" from /admin/settings — same admin
-- allow-list as every other write in this project.
create policy "Admins can update app settings"
  on app_settings for update
  using (
    (auth.jwt() ->> 'email') in ('itsupport@norvikgold.com')
  )
  with check (
    (auth.jwt() ->> 'email') in ('itsupport@norvikgold.com')
  );

-- Used ONLY by the scheduled Vercel Cron job — see the big comment above.
-- SECURITY DEFINER so it can update the row even though the UPDATE policy
-- above only allows the admin; deliberately narrow (only this one row,
-- only these three columns, only with the correct secret, only within a
-- sane rate range so a bad API response can't write something wild).
create or replace function update_gold_rate_from_cron(p_rate numeric, p_secret text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_secret is distinct from 'Ud9eEGQwbVWATZFxCReIwN96kPz0KzvWF-iMiCWmYZY' then
    raise exception 'invalid secret';
  end if;

  if p_rate is null or p_rate <= 0 or p_rate > 500000 then
    raise exception 'rate out of sane range: %', p_rate;
  end if;

  update app_settings
  set gold_rate_24k_per_10g = p_rate,
      gold_rate_updated_at = now(),
      gold_rate_source = 'api'
  where id = 1;
end;
$$;

-- The cron route calls this with no logged-in session, i.e. as the `anon`
-- role — grant execute specifically to that role, nothing broader. The
-- secret check inside the function (above) is what actually protects the
-- write; this grant just lets anon reach the function at all.
grant execute on function update_gold_rate_from_cron(numeric, text) to anon;
