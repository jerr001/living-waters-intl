begin;
-- Run after the resource and book-link setup scripts.
alter table public.ministry_resources add column if not exists youtube_video_id text;
alter table public.ministry_resources drop constraint if exists ministry_resources_youtube_id_format;
alter table public.ministry_resources add constraint ministry_resources_youtube_id_format
  check (youtube_video_id is null or youtube_video_id ~ '^[A-Za-z0-9_-]{11}$');
commit;
