-- Norvik Jewels — Careers page (28 Dec 2026)
-- Client: "career page add and form". Same RLS-only pattern as
-- 0007_contact_messages.sql and 0009_bespoke_enquiries.sql: no service-role
-- key, no email service configured anywhere in this project, so this table
-- IS where a submitted application actually lands — the admin reads it
-- straight from Supabase (Table Editor), same as contact messages and
-- bespoke enquiries, until/unless a real email/ATS pipeline is added later.
--
-- No resume FILE upload (would need a new Storage bucket + upload code and
-- a bucket policy Neha would have to create in Supabase first, same
-- "don't add a feature that needs infra which isn't confirmed set up yet"
-- reasoning used elsewhere in this project) — `resume_link` is a plain text
-- field instead, for a Google Drive / LinkedIn / portfolio link.

create table career_applications (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  position text not null,
  experience text,
  resume_link text,
  message text,
  created_at timestamptz not null default now()
);

alter table career_applications enable row level security;

-- Anyone (including a logged-out visitor) can submit the form.
create policy "Anyone can submit a career application"
  on career_applications for insert
  with check (true);

-- Same admin email-allowlist pattern as 0002_admin_write_policy.sql,
-- 0007_contact_messages.sql and 0009_bespoke_enquiries.sql — keep in sync
-- if admins change.
create policy "Admins can view career applications"
  on career_applications for select
  using (
    (auth.jwt() ->> 'email') in ('itsupport@norvikgold.com')
  );
