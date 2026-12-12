-- The database as it was on 12 December 2026, before its access rules were
-- tightened. Run the next file straight after this one.

create table public.companions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name varchar,
  subject varchar,
  topic varchar,
  style varchar,
  voice varchar,
  duration bigint, -- minutes
  author varchar -- Clerk user id
);

create table public.session_history (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id varchar, -- Clerk user id
  companion_id uuid constraint session_history_companion_id_fkey
    references public.companions (id) on update cascade on delete cascade
);

create table public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id varchar not null, -- Clerk user id
  companion_id uuid not null constraint fk_companion
    references public.companions (id) on delete cascade,
  created_at timestamptz default now()
);

alter table public.companions enable row level security;
alter table public.session_history enable row level security;

create policy "All" on public.companions for select to anon using (true);
create policy "Clerk" on public.companions for all to authenticated
  using ((select auth.jwt()) is not null)
  with check ((select auth.jwt()) is not null);

create policy "All" on public.session_history for select to anon using (true);
create policy "Clerk" on public.session_history for all to authenticated
  using ((select auth.jwt()) is not null)
  with check ((select auth.jwt()) is not null);
