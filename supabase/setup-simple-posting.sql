begin;
-- Make event dates optional and allow selected article images to be published.
alter table public.events alter column starts_at drop not null;
alter table public.events alter column ends_at drop not null;
alter table public.events drop constraint if exists events_dates_pair;
alter table public.events add constraint events_dates_pair check ((starts_at is null) = (ends_at is null));
alter table public.events drop constraint if exists events_registration_needs_dates;
alter table public.events add constraint events_registration_needs_dates check (not registration_enabled or (starts_at is not null and ends_at is not null));
alter table public.publications add column if not exists image_path text;
drop policy if exists "Published article images" on storage.objects;
create policy "Published article images" on storage.objects for select to anon, authenticated using (
 bucket_id = 'ministry-media' and metadata->>'mimetype' in ('image/jpeg','image/png','image/webp','image/gif')
 and exists (select 1 from public.publications p where p.image_path=storage.objects.name and p.status in ('published','scheduled') and p.published_at is not null and p.published_at <= now())
);

commit;
