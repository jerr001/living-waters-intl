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
