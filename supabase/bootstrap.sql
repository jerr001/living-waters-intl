-- Initial setup for a NEW project with none of these migrations applied.
-- Run once in the Supabase SQL Editor. The transaction rolls back if any statement fails.
-- SQL Editor execution does not register migration history for the Supabase CLI.

begin;

-- 202612250001_foundation.sql
-- Initial foundation. Apply only after reviewing project-specific access requirements.
create extension if not exists pgcrypto;
create table public.profiles (id uuid primary key references auth.users(id) on delete cascade, display_name text, created_at timestamptz not null default now());
create table public.roles (id bigint generated always as identity primary key, name text not null unique);
create table public.user_roles (user_id uuid not null references public.profiles(id) on delete cascade, role_id bigint not null references public.roles(id) on delete cascade, primary key (user_id, role_id));
create table public.site_settings (key text primary key, value jsonb not null, updated_at timestamptz not null default now());
create type public.publication_status as enum ('draft', 'scheduled', 'published', 'archived');
create table public.publications (id uuid primary key default gen_random_uuid(), slug text not null unique, kind text not null check (kind in ('article','devotional','news')), title text not null, excerpt text, body text, status public.publication_status not null default 'draft', published_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index publications_public_idx on public.publications (published_at desc) where status = 'published';
alter table public.profiles enable row level security;
alter table public.roles enable row level security;
alter table public.user_roles enable row level security;
alter table public.site_settings enable row level security;
alter table public.publications enable row level security;
create policy "Published content is public" on public.publications for select using (status = 'published' and published_at is not null and published_at <= now());
-- No public write or administrator policies are granted until authorization is implemented.

-- 202612250002_editorial_admin.sql
-- Run after the foundation migration. Role assignment is performed by a trusted database administrator.
insert into public.roles (name) values ('super_admin'), ('ministry_admin'), ('content_editor') on conflict (name) do nothing;

create or replace function public.is_content_admin() returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.user_id = auth.uid() and r.name in ('super_admin', 'ministry_admin', 'content_editor')
  );
$$;
revoke all on function public.is_content_admin() from public;
grant execute on function public.is_content_admin() to authenticated;

drop policy "Published content is public" on public.publications;
create policy "Published content is public" on public.publications for select to anon, authenticated
  using (status in ('published', 'scheduled') and published_at is not null and published_at <= now());
create policy "Editors read publications" on public.publications for select to authenticated using (public.is_content_admin());
create policy "Editors create publications" on public.publications for insert to authenticated with check (public.is_content_admin());
create policy "Editors update publications" on public.publications for update to authenticated using (public.is_content_admin()) with check (public.is_content_admin());
-- Deletion is intentionally not exposed. Archive instead.

-- 202612250003_events.sql
create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(title) between 1 and 200),
  description text not null default '',
  venue text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  time_zone text not null default 'UTC',
  status public.publication_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at),
  check (status not in ('published', 'scheduled') or published_at is not null)
);
create index events_upcoming_idx on public.events (starts_at, ends_at) where status in ('published', 'scheduled');
alter table public.events enable row level security;
create policy "Public can read released events" on public.events for select to anon, authenticated
  using (status in ('published', 'scheduled') and published_at is not null and published_at <= now());
create policy "Editors read events" on public.events for select to authenticated using (public.is_content_admin());
create policy "Editors create events" on public.events for insert to authenticated with check (public.is_content_admin());
create policy "Editors update events" on public.events for update to authenticated using (public.is_content_admin()) with check (public.is_content_admin());

-- 202612250004_api_grants.sql
-- Explicit Data API permissions; row-level security continues to restrict rows and writes.
grant usage on schema public to anon, authenticated;
grant select on public.publications, public.events to anon, authenticated;
grant insert, update on public.publications, public.events to authenticated;

-- 202612250005_media_storage.sql
-- Private shared library for ministry editors. Run once after migration 004.
-- These files are not automatically published or intended for purchased books or pastoral records.
do $$
begin
  if exists (select 1 from storage.buckets where id = 'ministry-media') then
    raise exception 'The ministry-media bucket already exists; inspect its visibility and policies before continuing.';
  end if;
end $$;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ministry-media', 'ministry-media', false, 52428800,
  array['image/jpeg','image/png','image/webp','image/gif','audio/mpeg','audio/mp4','audio/wav','audio/x-wav','video/mp4','application/pdf']);
create policy "Ministry editors upload media" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'ministry-media' and public.is_content_admin());
create policy "Ministry editors read media" on storage.objects
  for select to authenticated
  using (bucket_id = 'ministry-media' and public.is_content_admin());

commit;
