-- Offerly — private placement tracker
-- Run this once in the Supabase SQL editor (or via the Supabase CLI).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  college text,
  branch text,
  graduation_year int,
  role text not null default 'admin' check (role in ('admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  normalized_name text not null unique,
  domain text,
  logo_url text,
  industry text,
  careers_url text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete restrict,
  category text not null check (category in ('on_campus', 'off_campus')),
  role_title text not null,
  employment_type text,
  location text,
  work_mode text,
  source text not null,
  source_url text,
  applied_on date not null,
  status text not null default 'active' check (
    status in (
      'active',
      'offer',
      'offer_accepted',
      'offer_declined',
      'rejected',
      'withdrawn',
      'no_response',
      'not_shortlisted'
    )
  ),
  package text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create table if not exists public.rounds (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  sequence int not null,
  type text not null check (
    type in (
      'shortlisting',
      'online_assessment',
      'screening_call',
      'technical_interview',
      'hr_interview',
      'group_discussion',
      'managerial_interview',
      'other'
    )
  ),
  label text not null,
  outcome text not null check (
    outcome in ('pending', 'passed', 'failed', 'not_attended', 'cancelled')
  ),
  scheduled_at timestamptz,
  completed_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (application_id, sequence),
  constraint rounds_application_owner_fk
    foreign key (application_id, user_id)
    references public.applications(id, user_id)
    on delete cascade
);

create index if not exists applications_user_category_idx
  on public.applications(user_id, category);
create index if not exists applications_user_status_idx
  on public.applications(user_id, status);
create index if not exists applications_user_applied_idx
  on public.applications(user_id, applied_on desc);
create index if not exists rounds_application_idx
  on public.rounds(application_id, sequence);
create index if not exists rounds_user_idx
  on public.rounds(user_id);

-- ---------------------------------------------------------------------------
-- Updated-at triggers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists applications_set_updated_at on public.applications;
create trigger applications_set_updated_at
before update on public.applications
for each row execute function public.set_updated_at();

drop trigger if exists rounds_set_updated_at on public.rounds;
create trigger rounds_set_updated_at
before update on public.rounds
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- New auth user -> profile
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(
      nullif(new.raw_user_meta_data->>'full_name', ''),
      split_part(new.email, '@', 1)
    ),
    'admin'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- On-campus shortlist gate
-- Every on-campus application starts with one shortlisting round.
-- ---------------------------------------------------------------------------

create or replace function public.create_shortlisting_round()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.category = 'on_campus' then
    insert into public.rounds (
      application_id,
      user_id,
      sequence,
      type,
      label,
      outcome
    )
    values (
      new.id,
      new.user_id,
      1,
      'shortlisting',
      'Shortlisting',
      'pending'
    )
    on conflict (application_id, sequence) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists applications_create_shortlist on public.applications;
create trigger applications_create_shortlist
after insert on public.applications
for each row execute function public.create_shortlisting_round();

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.companies enable row level security;
alter table public.applications enable row level security;
alter table public.rounds enable row level security;

-- Profiles: each user can only read and update her own profile.
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles for select
to authenticated
using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

-- Companies: global read, authenticated insert, creator-only update/delete.
drop policy if exists "companies_select_authenticated" on public.companies;
create policy "companies_select_authenticated"
on public.companies for select
to authenticated
using (true);

drop policy if exists "companies_insert_authenticated" on public.companies;
create policy "companies_insert_authenticated"
on public.companies for insert
to authenticated
with check (auth.uid() = created_by);

drop policy if exists "companies_update_creator" on public.companies;
create policy "companies_update_creator"
on public.companies for update
to authenticated
using (auth.uid() = created_by)
with check (auth.uid() = created_by);

drop policy if exists "companies_delete_creator" on public.companies;
create policy "companies_delete_creator"
on public.companies for delete
to authenticated
using (auth.uid() = created_by);

-- Applications: strictly own rows.
drop policy if exists "applications_select_own" on public.applications;
create policy "applications_select_own"
on public.applications for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "applications_insert_own" on public.applications;
create policy "applications_insert_own"
on public.applications for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "applications_update_own" on public.applications;
create policy "applications_update_own"
on public.applications for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "applications_delete_own" on public.applications;
create policy "applications_delete_own"
on public.applications for delete
to authenticated
using (auth.uid() = user_id);

-- Rounds: own rows, and the parent application must also belong to the user.
drop policy if exists "rounds_select_own" on public.rounds;
create policy "rounds_select_own"
on public.rounds for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "rounds_insert_own" on public.rounds;
create policy "rounds_insert_own"
on public.rounds for insert
to authenticated
with check (
  auth.uid() = user_id
  and exists (
    select 1
    from public.applications a
    where a.id = application_id
      and a.user_id = auth.uid()
  )
);

drop policy if exists "rounds_update_own" on public.rounds;
create policy "rounds_update_own"
on public.rounds for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "rounds_delete_own" on public.rounds;
create policy "rounds_delete_own"
on public.rounds for delete
to authenticated
using (auth.uid() = user_id);
