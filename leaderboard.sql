-- Rebríček (leaderboard). Supabase: SQL Editor -> New query -> vlož -> Run.
create table if not exists public.leaderboard (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  kid_id text not null,
  name text not null check (char_length(name) <= 20),
  color text,
  week text not null,
  week_xp int not null default 0 check (week_xp >= 0 and week_xp < 100000),
  total_xp int not null default 0 check (total_xp >= 0 and total_xp < 10000000),
  updated_at timestamptz not null default now(),
  primary key (user_id, kid_id)
);
alter table public.leaderboard enable row level security;
drop policy if exists "everyone signed in reads" on public.leaderboard;
create policy "everyone signed in reads" on public.leaderboard for select to authenticated using (true);
drop policy if exists "own rows write" on public.leaderboard;
create policy "own rows write" on public.leaderboard for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.leaderboard to authenticated;
