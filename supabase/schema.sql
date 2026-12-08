-- habits
create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 30),
  type text not null check (type in ('good', 'bad')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- habit_logs (one row per habit per day; rows are never deleted, is_done is flipped instead)
create table public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits (id),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  log_date date not null,
  is_done boolean not null default true,
  created_at timestamptz not null default now(),
  unique (habit_id, log_date)
);

create index habits_user_id_idx on public.habits (user_id);
create index habit_logs_user_date_idx on public.habit_logs (user_id, log_date);

-- row level security
alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;

-- grants (no delete on either table: habits are soft-deleted, logs are never removed)
grant select, insert, update on public.habits to authenticated;
grant select, insert, update on public.habit_logs to authenticated;

-- habits policies
create policy "Users can view their own habits"
  on public.habits for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert their own habits"
  on public.habits for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own habits"
  on public.habits for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- habit_logs policies
create policy "Users can view their own logs"
  on public.habit_logs for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert logs for their own habits"
  on public.habit_logs for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.habits h
      where h.id = habit_id and h.user_id = (select auth.uid())
    )
  );

create policy "Users can update their own logs"
  on public.habit_logs for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.habits h
      where h.id = habit_id and h.user_id = (select auth.uid())
    )
  );
