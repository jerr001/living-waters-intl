-- For an existing project with migrations 001 to 004 already applied. Run once.
-- Stops without changes if the bucket already exists.

begin;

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
