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
