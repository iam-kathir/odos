-- ODOS (One Day One Startup) — Initial Relational Schema & Strict RLS
-- Entrepreneurship Development Cell (EDC), CIT

create extension if not exists "pgcrypto";

-- Enums
do $$ begin
  create type public.admin_role as enum ('super_admin', 'admin', 'editor', 'viewer');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.lifecycle_status as enum ('draft', 'review', 'published', 'archived');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.video_status as enum ('unpublished', 'pending', 'released');
exception when duplicate_object then null;
end $$;

-- Admin Profiles & RBAC
create table if not exists public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  role public.admin_role not null default 'viewer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Website Settings (singleton row id = 1)
create table if not exists public.website_settings (
  id integer primary key default 1 check (id = 1),
  registration_form_url text not null default 'https://hzvmxsrc.formester.com/f/nbKADbu2V',
  interview_format_label text not null default 'Individual online interviews via Google Meet',
  instagram_url text,
  youtube_url text,
  linkedin_url text,
  spotify_url text,
  contact_email text,
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);

insert into public.website_settings (id)
values (1)
on conflict (id) do nothing;

-- Seasons
create table if not exists public.seasons (
  id uuid primary key default gen_random_uuid(),
  number integer not null unique,
  title text not null,
  tagline text,
  interview_format text not null default 'Google Meet',
  is_current boolean not null default false,
  status public.lifecycle_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Guests
create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  department text,
  graduation_year text,
  startup_name text,
  startup_stage text,
  bio text,
  photo_url text,
  linkedin_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Episodes
create table if not exists public.episodes (
  id uuid primary key default gen_random_uuid(),
  season_id uuid references public.seasons(id) on delete set null,
  guest_id uuid references public.guests(id) on delete set null,
  episode_number integer not null,
  slug text not null unique,
  title text not null,
  summary text,
  show_notes text,
  key_takeaways jsonb not null default '[]'::jsonb,
  chapters jsonb not null default '[]'::jsonb,
  duration_seconds integer,
  audio_url text,
  embed_url text,
  thumbnail_url text,
  youtube_url text,
  instagram_url text,
  video_state public.video_status not null default 'unpublished',
  status public.lifecycle_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Blogs & Startup Stories
create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  episode_id uuid references public.episodes(id) on delete set null,
  guest_id uuid references public.guests(id) on delete set null,
  slug text not null unique,
  title text not null,
  excerpt text,
  body_markdown text not null default '',
  cover_image_url text,
  reading_minutes integer default 4,
  status public.lifecycle_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Media Library
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  bucket text not null default 'odos-media',
  storage_path text not null unique,
  public_url text not null,
  mime_type text,
  byte_size integer,
  alt_text text,
  uploaded_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- Audit Logs
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id),
  actor_role public.admin_role,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Helper function for RLS role checks
create or replace function public.get_admin_role(uid uuid)
returns public.admin_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.admin_users where id = uid;
$$;

-- Enable Row Level Security on all tables
alter table public.admin_users enable row level security;
alter table public.website_settings enable row level security;
alter table public.seasons enable row level security;
alter table public.guests enable row level security;
alter table public.episodes enable row level security;
alter table public.stories enable row level security;
alter table public.media_assets enable row level security;
alter table public.audit_logs enable row level security;

-- Public Read Policies (ONLY published content)
create policy "Public can read website settings"
  on public.website_settings for select
  using (true);

create policy "Public can read published seasons"
  on public.seasons for select
  using (status = 'published');

create policy "Public can read published episodes"
  on public.episodes for select
  using (status = 'published');

create policy "Public can read published stories"
  on public.stories for select
  using (status = 'published');

create policy "Public can read guests with published episodes or stories"
  on public.guests for select
  using (
    exists (
      select 1 from public.episodes e
      where e.guest_id = guests.id and e.status = 'published'
    )
    or exists (
      select 1 from public.stories s
      where s.guest_id = guests.id and s.status = 'published'
    )
  );

-- Authenticated Admin Read Policies
create policy "Staff can read all seasons"
  on public.seasons for select to authenticated
  using (public.get_admin_role(auth.uid()) is not null);

create policy "Staff can read all episodes"
  on public.episodes for select to authenticated
  using (public.get_admin_role(auth.uid()) is not null);

create policy "Staff can read all stories"
  on public.stories for select to authenticated
  using (public.get_admin_role(auth.uid()) is not null);

create policy "Staff can read all guests"
  on public.guests for select to authenticated
  using (public.get_admin_role(auth.uid()) is not null);

create policy "Staff can read media assets"
  on public.media_assets for select to authenticated
  using (public.get_admin_role(auth.uid()) is not null);

create policy "Staff can read own admin profile"
  on public.admin_users for select to authenticated
  using (id = auth.uid() or public.get_admin_role(auth.uid()) = 'super_admin');

-- Write Policies by Role
create policy "Editors+ can insert/update episodes"
  on public.episodes for all to authenticated
  using (public.get_admin_role(auth.uid()) in ('super_admin', 'admin', 'editor'))
  with check (public.get_admin_role(auth.uid()) in ('super_admin', 'admin', 'editor'));

create policy "Editors+ can insert/update stories"
  on public.stories for all to authenticated
  using (public.get_admin_role(auth.uid()) in ('super_admin', 'admin', 'editor'))
  with check (public.get_admin_role(auth.uid()) in ('super_admin', 'admin', 'editor'));

create policy "Editors+ can insert/update guests"
  on public.guests for all to authenticated
  using (public.get_admin_role(auth.uid()) in ('super_admin', 'admin', 'editor'))
  with check (public.get_admin_role(auth.uid()) in ('super_admin', 'admin', 'editor'));

create policy "Admins+ can manage seasons"
  on public.seasons for all to authenticated
  using (public.get_admin_role(auth.uid()) in ('super_admin', 'admin'))
  with check (public.get_admin_role(auth.uid()) in ('super_admin', 'admin'));

create policy "Admins+ can update website settings"
  on public.website_settings for update to authenticated
  using (public.get_admin_role(auth.uid()) in ('super_admin', 'admin'))
  with check (public.get_admin_role(auth.uid()) in ('super_admin', 'admin'));

create policy "Super Admin can manage admin_users"
  on public.admin_users for all to authenticated
  using (public.get_admin_role(auth.uid()) = 'super_admin')
  with check (public.get_admin_role(auth.uid()) = 'super_admin');

create policy "Staff can insert audit logs"
  on public.audit_logs for insert to authenticated
  with check (public.get_admin_role(auth.uid()) is not null);

create policy "Admins+ can read audit logs"
  on public.audit_logs for select to authenticated
  using (public.get_admin_role(auth.uid()) in ('super_admin', 'admin'));


-- Updated_at trigger helper
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  tbl text;
begin
  foreach tbl in array array['admin_users', 'website_settings', 'seasons', 'guests', 'episodes', 'stories']
  loop
    execute format(
      'drop trigger if exists trg_%I_updated_at on public.%I; create trigger trg_%I_updated_at before update on public.%I for each row execute function public.touch_updated_at();',
      tbl, tbl, tbl, tbl
    );
  end loop;
end $$;

-- Media assets write policy (Editors+)
create policy "Editors+ can manage media assets"
  on public.media_assets for all to authenticated
  using (public.get_admin_role(auth.uid()) in ('super_admin', 'admin', 'editor'))
  with check (public.get_admin_role(auth.uid()) in ('super_admin', 'admin', 'editor'));

-- Tighten audit_logs insert to enforce actor_id = auth.uid()
drop policy if exists "Staff can insert audit logs" on public.audit_logs;
create policy "Staff can insert own audit logs"
  on public.audit_logs for insert to authenticated
  with check (
    public.get_admin_role(auth.uid()) is not null
    and actor_id = auth.uid()
  );

-- Performance indexes
create index if not exists idx_episodes_status_season_guest
  on public.episodes (status, season_id, guest_id);
create index if not exists idx_stories_status_episode_guest
  on public.stories (status, episode_id, guest_id);
create index if not exists idx_audit_logs_actor_entity
  on public.audit_logs (actor_id, entity_type, entity_id);
