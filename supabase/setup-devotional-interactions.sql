begin;
-- Devotional reactions and moderated comments. Run after migration 009.
create table if not exists public.devotional_comments (
 id uuid primary key default gen_random_uuid(),
 publication_id uuid not null references public.publications(id) on delete cascade,
 visitor_id uuid not null,
 author_name text not null check (char_length(author_name) between 1 and 80),
 body text not null check (char_length(body) between 1 and 1000),
 status text not null default 'pending' check (status in ('pending','approved','rejected')),
 created_at timestamptz not null default now()
);
create index if not exists devotional_comments_publication_idx on public.devotional_comments (publication_id, status, created_at desc);
create index if not exists devotional_comments_visitor_idx on public.devotional_comments (visitor_id, created_at desc);
create index if not exists devotional_comments_recent_idx on public.devotional_comments (created_at desc);
create table if not exists public.devotional_likes (
 publication_id uuid not null references public.publications(id) on delete cascade,
 visitor_id uuid not null,
 created_at timestamptz not null default now(),
 primary key (publication_id, visitor_id)
);
create index if not exists devotional_likes_recent_idx on public.devotional_likes (created_at desc);
alter table public.devotional_comments enable row level security;
alter table public.devotional_likes enable row level security;
revoke all on public.devotional_comments, public.devotional_likes from public, anon, authenticated;
grant select (id, publication_id, author_name, body, created_at) on public.devotional_comments to anon;
grant select (id, publication_id, author_name, body, status, created_at) on public.devotional_comments to authenticated;
grant update (status) on public.devotional_comments to authenticated;
drop policy if exists "Public read approved devotional comments" on public.devotional_comments;
create policy "Public read approved devotional comments" on public.devotional_comments for select to anon, authenticated using (
 status = 'approved' and exists (select 1 from public.publications p where p.id = publication_id and p.kind = 'devotional' and p.status in ('published','scheduled') and p.published_at is not null and p.published_at <= now())
);
drop policy if exists "Editors read devotional comments" on public.devotional_comments;
create policy "Editors read devotional comments" on public.devotional_comments for select to authenticated using (public.is_content_admin());
drop policy if exists "Editors moderate devotional comments" on public.devotional_comments;
create policy "Editors moderate devotional comments" on public.devotional_comments for update to authenticated using (public.is_content_admin()) with check (public.is_content_admin());

create or replace function public.devotional_like_state(p_publication uuid, p_visitor uuid)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
begin
 if p_publication is null or p_visitor is null or not exists (select 1 from public.publications p where p.id=p_publication and p.kind='devotional' and p.status in ('published','scheduled') and p.published_at is not null and p.published_at <= now()) then raise exception 'Devotional unavailable'; end if;
 return jsonb_build_object('count', (select count(*) from public.devotional_likes l where l.publication_id=p_publication), 'liked', exists(select 1 from public.devotional_likes l where l.publication_id=p_publication and l.visitor_id=p_visitor));
end $$;
create or replace function public.devotional_set_like(p_publication uuid, p_visitor uuid, p_liked boolean)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
begin
 if p_liked is null then raise exception 'Invalid request'; end if;
 perform public.devotional_like_state(p_publication,p_visitor);
 perform pg_advisory_xact_lock(7142001);
 if p_liked then
  if not exists(select 1 from public.devotional_likes l where l.publication_id=p_publication and l.visitor_id=p_visitor) and (select count(*) from public.devotional_likes where created_at > now() - interval '1 minute') >= 500 then raise exception 'Please try again later'; end if;
  insert into public.devotional_likes(publication_id,visitor_id) values (p_publication,p_visitor) on conflict do nothing;
 else delete from public.devotional_likes l where l.publication_id=p_publication and l.visitor_id=p_visitor; end if;
 return public.devotional_like_state(p_publication,p_visitor);
end $$;
create or replace function public.devotional_submit_comment(p_publication uuid, p_visitor uuid, p_author text, p_body text)
returns void language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
begin
 perform public.devotional_like_state(p_publication,p_visitor);
 if p_author is null or p_body is null or char_length(btrim(p_author)) not between 1 and 80 or char_length(btrim(p_body)) not between 1 and 1000 then raise exception 'Invalid comment'; end if;
 perform pg_advisory_xact_lock(7142002);
 if (select count(*) from public.devotional_comments where visitor_id=p_visitor and created_at > now() - interval '1 hour') >= 3 or (select count(*) from public.devotional_comments where created_at > now() - interval '1 hour') >= 100 then raise exception 'Please try again later'; end if;
 insert into public.devotional_comments(publication_id,visitor_id,author_name,body) values (p_publication,p_visitor,btrim(p_author),btrim(p_body));
end $$;
revoke all on function public.devotional_like_state(uuid,uuid) from public;
revoke all on function public.devotional_set_like(uuid,uuid,boolean) from public;
revoke all on function public.devotional_submit_comment(uuid,uuid,text,text) from public;
grant execute on function public.devotional_like_state(uuid,uuid), public.devotional_set_like(uuid,uuid,boolean), public.devotional_submit_comment(uuid,uuid,text,text) to anon, authenticated;

commit;
