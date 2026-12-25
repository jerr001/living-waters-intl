begin;
-- Additional optional book marketplace links; run after migration 007.
alter table public.ministry_resources
  add column if not exists amazon_url text not null default '',
  add column if not exists selar_url text not null default '';

commit;
