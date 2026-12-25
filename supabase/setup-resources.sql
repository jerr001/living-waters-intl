begin;
-- Sermons and externally hosted book checkout. Run after migration 006.
create table if not exists public.ministry_resources (
 id uuid primary key default gen_random_uuid(),
 kind text not null check (kind in ('sermon','book','image')),
 slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 title text not null check (length(title) between 1 and 200),
 description text not null default '',
 media_path text,
 media_type text not null default '',
 cover_path text,
 price_label text not null default '',
 purchase_url text not null default '',
 status public.publication_status not null default 'draft',
 published_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check (status not in ('published','scheduled') or published_at is not null)
);
alter table public.ministry_resources enable row level security;
grant select on public.ministry_resources to anon, authenticated;
grant insert, update on public.ministry_resources to authenticated;
drop policy if exists "Public can read released resources" on public.ministry_resources;
create policy "Public can read released resources" on public.ministry_resources for select to anon, authenticated using (status in ('published','scheduled') and published_at is not null and published_at <= now());
drop policy if exists "Editors read resources" on public.ministry_resources;
create policy "Editors read resources" on public.ministry_resources for select to authenticated using (public.is_content_admin());
drop policy if exists "Editors create resources" on public.ministry_resources;
create policy "Editors create resources" on public.ministry_resources for insert to authenticated with check (public.is_content_admin());
drop policy if exists "Editors update resources" on public.ministry_resources;
create policy "Editors update resources" on public.ministry_resources for update to authenticated using (public.is_content_admin()) with check (public.is_content_admin());
drop policy if exists "Published resource media" on storage.objects;
create policy "Published resource media" on storage.objects for select to anon, authenticated using (
 bucket_id = 'ministry-media' and exists (
 select 1 from public.ministry_resources r where r.status in ('published','scheduled') and r.published_at is not null and r.published_at <= now() and (
 (r.cover_path = storage.objects.name and storage.objects.metadata->>'mimetype' in ('image/jpeg','image/png','image/webp','image/gif')) or
 (r.kind = 'sermon' and r.media_path = storage.objects.name and storage.objects.metadata->>'mimetype' in ('audio/mpeg','audio/mp4','audio/wav','audio/x-wav','video/mp4'))
 )));

commit;
