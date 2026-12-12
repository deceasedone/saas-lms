-- Everyone can browse companions. Lesson history and bookmarks are private.
-- Signed-in users can add rows only under their own Clerk user id.
-- Safe to run on the live database: it keeps all data except repeated bookmarks.

begin;

-- Keep one copy of each bookmark, then stop repeats from being saved.
delete from public.bookmarks a
  using public.bookmarks b
  where a.user_id = b.user_id
    and a.companion_id = b.companion_id
    and a.id > b.id;

alter table public.bookmarks
  add constraint bookmarks_user_companion_key unique (user_id, companion_id);

alter table public.bookmarks enable row level security;

drop policy if exists "All" on public.companions;
drop policy if exists "Clerk" on public.companions;
drop policy if exists "All" on public.session_history;
drop policy if exists "Clerk" on public.session_history;

-- The app never edits or deletes companions, so no rule allows it.
create policy "Anyone can browse companions" on public.companions
  for select to anon, authenticated using (true);
create policy "Users create their own companions" on public.companions
  for insert to authenticated with check (author = (select auth.jwt() ->> 'sub'));

create policy "Users see their own lessons" on public.session_history
  for select to authenticated using (user_id = (select auth.jwt() ->> 'sub'));
create policy "Users record their own lessons" on public.session_history
  for insert to authenticated with check (user_id = (select auth.jwt() ->> 'sub'));

create policy "Users see their own bookmarks" on public.bookmarks
  for select to authenticated using (user_id = (select auth.jwt() ->> 'sub'));
create policy "Users add their own bookmarks" on public.bookmarks
  for insert to authenticated with check (user_id = (select auth.jwt() ->> 'sub'));
create policy "Users remove their own bookmarks" on public.bookmarks
  for delete to authenticated using (user_id = (select auth.jwt() ->> 'sub'));

-- New Supabase projects may not grant these by default.
grant select on public.companions, public.session_history, public.bookmarks to anon, authenticated;
grant insert on public.companions, public.session_history, public.bookmarks to authenticated;
grant delete on public.bookmarks to authenticated;

commit;
