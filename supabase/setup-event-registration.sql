begin;
-- Optional event registration. Run after migration 010.
alter table public.events add column if not exists registration_enabled boolean not null default false;
alter table public.events add column if not exists registration_capacity integer;
alter table public.events add column if not exists registration_deadline timestamptz;
alter table public.events drop constraint if exists events_registration_capacity_valid;
alter table public.events add constraint events_registration_capacity_valid check (registration_capacity is null or registration_capacity between 1 and 10000);

create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  visitor_id uuid not null,
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254),
  consented_at timestamptz not null default now(),
  consent_version text not null default 'event-registration-v1',
  created_at timestamptz not null default now()
);
create unique index if not exists event_registrations_email_event_idx on public.event_registrations (event_id, lower(email));
create index if not exists event_registrations_visitor_idx on public.event_registrations (visitor_id, created_at desc);
create index if not exists event_registrations_recent_idx on public.event_registrations (created_at desc);
alter table public.event_registrations enable row level security;
revoke all on public.event_registrations from public, anon, authenticated;
grant select (id,event_id,name,email,consented_at,created_at) on public.event_registrations to authenticated;
grant delete on public.event_registrations to authenticated;

create or replace function public.is_event_registrar() returns boolean
language sql stable security definer set search_path = pg_catalog, public, pg_temp as $$
  select exists (select 1 from public.user_roles ur join public.roles r on r.id = ur.role_id where ur.user_id = auth.uid() and r.name in ('super_admin','ministry_admin'));
$$;
revoke all on function public.is_event_registrar() from public;
grant execute on function public.is_event_registrar() to authenticated;
drop policy if exists "Administrators read registrations" on public.event_registrations;
create policy "Administrators read registrations" on public.event_registrations for select to authenticated using (public.is_event_registrar());
drop policy if exists "Administrators remove registrations" on public.event_registrations;
create policy "Administrators remove registrations" on public.event_registrations for delete to authenticated using (public.is_event_registrar());

create or replace function public.register_for_event(p_event uuid, p_visitor uuid, p_name text, p_email text, p_consent boolean)
returns void language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
declare selected_event public.events%rowtype;
begin
  if p_event is null or p_visitor is null or p_consent is distinct from true or p_name is null or p_email is null
     or char_length(btrim(p_name)) not between 1 and 120 or char_length(btrim(p_email)) not between 3 and 254
     or btrim(p_email) !~ '^[^[:space:]@<>]+@[^[:space:]@<>]+\.[^[:space:]@<>]+$' then
    raise exception 'Invalid registration';
  end if;
  perform pg_advisory_xact_lock(7142101);
  select * into selected_event from public.events where id = p_event for update;
  if not found or not selected_event.registration_enabled or selected_event.status not in ('published','scheduled')
     or selected_event.published_at is null or selected_event.published_at > now() or selected_event.ends_at <= now()
     or (selected_event.registration_deadline is not null and selected_event.registration_deadline <= now()) then
    raise exception 'Registration unavailable';
  end if;
  if (select count(*) from public.event_registrations where visitor_id = p_visitor and created_at > now() - interval '1 hour') >= 5
     or (select count(*) from public.event_registrations where created_at > now() - interval '1 hour') >= 150 then
    raise exception 'Please try again later';
  end if;
  if selected_event.registration_capacity is not null and (select count(*) from public.event_registrations where event_id = p_event) >= selected_event.registration_capacity then
    raise exception 'Registration unavailable';
  end if;
  insert into public.event_registrations(event_id,visitor_id,name,email) values (p_event,p_visitor,btrim(p_name),lower(btrim(p_email)));
exception when unique_violation then
  raise exception 'Registration unavailable';
end $$;
revoke all on function public.register_for_event(uuid,uuid,text,text,boolean) from public;
grant execute on function public.register_for_event(uuid,uuid,text,text,boolean) to anon, authenticated;

commit;
