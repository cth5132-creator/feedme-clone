-- Snapshots of conversion results a user chose to keep. One row per user per final URL;
-- saving the same URL again overwrites the snapshot and moves saved_at forward.
create table public.saved_articles (
  id uuid not null default gen_random_uuid() primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  url text not null,
  title text not null,
  author text not null default '',
  site text not null,
  domain text not null,
  favicon text not null default '',
  content text not null,
  word_count integer not null default 0,
  saved_at timestamptz not null default now(),
  unique (user_id, url)
);

-- The list reads one user's rows newest first.
create index saved_articles_user_id_saved_at_idx
  on public.saved_articles (user_id, saved_at desc);

alter table public.saved_articles enable row level security;

-- Default privileges on public would also grant anon; grant only what the app uses.
revoke all on public.saved_articles from anon, authenticated;
grant select, insert, update, delete on public.saved_articles to authenticated;

create policy "Users can view their own saved articles"
  on public.saved_articles for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can save their own articles"
  on public.saved_articles for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can overwrite their own saved articles"
  on public.saved_articles for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own saved articles"
  on public.saved_articles for delete
  to authenticated
  using ((select auth.uid()) = user_id);
