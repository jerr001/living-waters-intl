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
