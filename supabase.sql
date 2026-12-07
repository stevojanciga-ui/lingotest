-- Slovíčkovo database. Paste into Supabase: SQL Editor -> New query -> Run.

-- One row per child profile. The whole profile (lessons, words, points) is kept in "data".
create table if not exists public.kids (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);
alter table public.kids enable row level security;
drop policy if exists "own kids" on public.kids;
create policy "own kids" on public.kids for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Daily count of AI calls per account (photo reading, sentences), to cap cost.
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users on delete cascade,
  day date not null default current_date,
  calls int not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;
drop policy if exists "read own usage" on public.ai_usage;
create policy "read own usage" on public.ai_usage for select using (auth.uid() = user_id);

create or replace function public.bump_ai_usage() returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  insert into ai_usage (user_id, day, calls) values (auth.uid(), current_date, 1)
  on conflict (user_id, day) do update set calls = ai_usage.calls + 1
  returning calls into n;
  return n;
end $$;
revoke all on function public.bump_ai_usage() from public, anon;
grant execute on function public.bump_ai_usage() to authenticated;

-- Let signed-in users reach their own rows through the API (row level security still applies).
grant select, insert, update, delete on public.kids to authenticated;
grant select on public.ai_usage to authenticated;
