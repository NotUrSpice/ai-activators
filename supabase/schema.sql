-- AI Activators · Supabase Postgres Schema
-- Paste this entire file into: Supabase Dashboard -> SQL Editor -> New Query -> Run

create extension if not exists pgcrypto;

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  ref_code text not null unique,
  full_name text not null,
  email text not null,
  phone text not null,
  college text not null default 'College of Engineering Trivandrum (CET)',
  department text not null,
  semester text not null,
  github_url text,
  linkedin_url text,
  prior_experience text,
  motivation text not null,
  status text not null default 'submitted',
  submitted_at timestamptz not null default now()
);

-- Prevent duplicate submissions from the same email (case-insensitive)
create unique index if not exists applications_email_unique_idx
  on public.applications (lower(email));

-- Fast sorting for organizer review inside Supabase Table Editor
create index if not exists applications_submitted_at_idx
  on public.applications (submitted_at desc);

-- Explicit Data API privileges (INSERT only; public visitors cannot read rows)
grant usage on schema public to anon, authenticated;
grant insert on table public.applications to anon, authenticated;
revoke select, update, delete on table public.applications from anon, authenticated;

-- Security: Enable Row-Level Security (RLS)
alter table public.applications enable row level security;

-- Public visitors can ONLY submit (INSERT) new applications.
-- Public visitors CANNOT read, edit, or delete other applicants' personal details.
drop policy if exists "Allow public application insert" on public.applications;
create policy "Allow public application insert"
  on public.applications
  for insert
  to anon, authenticated
  with check (true);
