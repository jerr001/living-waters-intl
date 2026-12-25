-- Explicit Data API permissions; row-level security continues to restrict rows and writes.
grant usage on schema public to anon, authenticated;
grant select on public.publications, public.events to anon, authenticated;
grant insert, update on public.publications, public.events to authenticated;
