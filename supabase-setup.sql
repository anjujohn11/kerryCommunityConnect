-- ====================================================================
-- Kerry Parivar Adhyatmika Samithi - Supabase Database Schema
-- Event: Ayyappa Pooja & Padi Pooja 2027 (Kielduff Community Centre, Kerry)
-- ====================================================================

-- 1. Create public.rsvps table
create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 100),
  phone text not null default 'Not provided',
  status text not null check (status in ('yes', 'maybe', 'no')),
  count integer not null default 1 check (count >= 0 and count <= 25),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index for chronological fast lookups
create index if not exists rsvps_created_at_idx
  on public.rsvps (created_at desc);

-- Enable Row-Level Security
alter table public.rsvps enable row level security;

-- 2. Grant permissions to anon and authenticated users
grant select, insert on public.rsvps to anon, authenticated;
grant update, delete on public.rsvps to authenticated;

-- 3. RLS Policies
-- Allow anyone to read the RSVP count and guest list for live counter
drop policy if exists "Public can view RSVPs" on public.rsvps;
create policy "Public can view RSVPs"
  on public.rsvps
  for select
  to anon, authenticated
  using (true);

-- Allow public to submit an RSVP
drop policy if exists "Public can insert RSVP" on public.rsvps;
create policy "Public can insert RSVP"
  on public.rsvps
  for insert
  to anon, authenticated
  with check (
    char_length(trim(name)) between 2 and 100
    and status in ('yes', 'maybe', 'no')
    and count >= 0
    and count <= 25
  );

-- Allow admin full management
drop policy if exists "Admin can manage RSVPs" on public.rsvps;
create policy "Admin can manage RSVPs"
  on public.rsvps
  for all
  to authenticated
  using (true)
  with check (true);
