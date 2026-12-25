begin;
-- Public settings and selected website images. Run after migrations 001?005.
 alter table public.events add column if not exists image_path text, add column if not exists image_alt text not null default '', add column if not exists image_caption text not null default '';
 grant select on public.site_settings to anon, authenticated;
 grant insert, update on public.site_settings to authenticated;
 drop policy if exists "Public website settings" on public.site_settings;
 create policy "Public website settings" on public.site_settings for select to anon, authenticated using (key in ('homepage','about'));
 drop policy if exists "Editors insert website settings" on public.site_settings;
 create policy "Editors insert website settings" on public.site_settings for insert to authenticated with check (key in ('homepage','about') and public.is_content_admin());
 drop policy if exists "Editors update website settings" on public.site_settings;
 create policy "Editors update website settings" on public.site_settings for update to authenticated using (key in ('homepage','about') and public.is_content_admin()) with check (key in ('homepage','about') and public.is_content_admin());
 drop policy if exists "Published website images" on storage.objects;
 create policy "Published website images" on storage.objects for select to anon, authenticated using (
 bucket_id = 'ministry-media' and metadata->>'mimetype' in ('image/jpeg','image/png','image/webp','image/gif') and (
 exists (select 1 from public.site_settings s where s.key in ('homepage','about') and s.value->>'image_path' = storage.objects.name)
 or exists (select 1 from public.events e where e.image_path = storage.objects.name and e.status in ('published','scheduled') and e.published_at is not null and e.published_at <= now())
 ));

commit;
