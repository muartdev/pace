create extension if not exists pgcrypto;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'main_goal_enum') then
    create type main_goal_enum as enum ('study', 'work', 'fitness', 'routine', 'personal');
  end if;
  if not exists (select 1 from pg_type where typname = 'tone_preference_enum') then
    create type tone_preference_enum as enum ('soft', 'balanced', 'strict');
  end if;
  if not exists (select 1 from pg_type where typname = 'task_priority_enum') then
    create type task_priority_enum as enum ('low', 'medium', 'high', 'critical');
  end if;
  if not exists (select 1 from pg_type where typname = 'task_category_enum') then
    create type task_category_enum as enum ('study', 'work', 'health', 'life', 'custom');
  end if;
  if not exists (select 1 from pg_type where typname = 'repeat_type_enum') then
    create type repeat_type_enum as enum ('none', 'daily', 'weekly');
  end if;
  if not exists (select 1 from pg_type where typname = 'task_status_enum') then
    create type task_status_enum as enum ('pending', 'in_progress', 'completed', 'skipped', 'postponed');
  end if;
  if not exists (select 1 from pg_type where typname = 'miss_reason_enum') then
    create type miss_reason_enum as enum (
      'no_time',
      'low_energy',
      'forgot',
      'task_too_big',
      'procrastinated',
      'wrong_timing',
      'other'
    );
  end if;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  wake_time time not null,
  sleep_time time not null,
  main_goal main_goal_enum not null,
  daily_available_hours numeric(4, 1) not null check (daily_available_hours > 0 and daily_available_hours <= 24),
  tone_preference tone_preference_enum not null default 'balanced',
  nightly_review_time time not null default '21:00',
  strictness_level tone_preference_enum not null default 'balanced',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0),
  notes text,
  planned_date date,
  planned_time time,
  estimated_duration_minutes integer not null default 30 check (estimated_duration_minutes > 0 and estimated_duration_minutes <= 720),
  priority task_priority_enum not null default 'medium',
  category task_category_enum not null default 'custom',
  repeat_type repeat_type_enum not null default 'none',
  is_frog_task boolean not null default false,
  status task_status_enum not null default 'pending',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.task_logs (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  action_type text not null,
  action_time timestamptz not null default timezone('utc', now()),
  metadata jsonb not null default '{}'::jsonb
);

create table if not exists public.daily_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  review_date date not null,
  planned_count integer not null default 0,
  completed_count integer not null default 0,
  skipped_count integer not null default 0,
  postponed_count integer not null default 0,
  completion_rate integer not null default 0 check (completion_rate >= 0 and completion_rate <= 100),
  summary_text text not null,
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, review_date)
);

create table if not exists public.missed_task_reasons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  task_id uuid not null references public.tasks (id) on delete cascade,
  review_date date not null,
  reason miss_reason_enum not null,
  note text,
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, task_id, review_date)
);

create index if not exists idx_tasks_user_date on public.tasks (user_id, planned_date);
create index if not exists idx_tasks_user_status on public.tasks (user_id, status);
create index if not exists idx_tasks_user_priority on public.tasks (user_id, priority);
create index if not exists idx_task_logs_user_time on public.task_logs (user_id, action_time desc);
create index if not exists idx_task_logs_task on public.task_logs (task_id);
create index if not exists idx_daily_reviews_user_date on public.daily_reviews (user_id, review_date desc);
create index if not exists idx_missed_reasons_user_date on public.missed_task_reasons (user_id, review_date desc);
create index if not exists idx_missed_reasons_task on public.missed_task_reasons (task_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

drop trigger if exists trg_tasks_updated_at on public.tasks;
create trigger trg_tasks_updated_at
before update on public.tasks
for each row
execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.task_logs enable row level security;
alter table public.daily_reviews enable row level security;
alter table public.missed_task_reasons enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles
for select
using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles
for insert
with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles
for update
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own"
on public.profiles
for delete
using (auth.uid() = id);

drop policy if exists "tasks_select_own" on public.tasks;
create policy "tasks_select_own"
on public.tasks
for select
using (auth.uid() = user_id);

drop policy if exists "tasks_insert_own" on public.tasks;
create policy "tasks_insert_own"
on public.tasks
for insert
with check (auth.uid() = user_id);

drop policy if exists "tasks_update_own" on public.tasks;
create policy "tasks_update_own"
on public.tasks
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "tasks_delete_own" on public.tasks;
create policy "tasks_delete_own"
on public.tasks
for delete
using (auth.uid() = user_id);

drop policy if exists "task_logs_select_own" on public.task_logs;
create policy "task_logs_select_own"
on public.task_logs
for select
using (auth.uid() = user_id);

drop policy if exists "task_logs_insert_own" on public.task_logs;
create policy "task_logs_insert_own"
on public.task_logs
for insert
with check (auth.uid() = user_id);

drop policy if exists "daily_reviews_select_own" on public.daily_reviews;
create policy "daily_reviews_select_own"
on public.daily_reviews
for select
using (auth.uid() = user_id);

drop policy if exists "daily_reviews_insert_own" on public.daily_reviews;
create policy "daily_reviews_insert_own"
on public.daily_reviews
for insert
with check (auth.uid() = user_id);

drop policy if exists "daily_reviews_update_own" on public.daily_reviews;
create policy "daily_reviews_update_own"
on public.daily_reviews
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "missed_reasons_select_own" on public.missed_task_reasons;
create policy "missed_reasons_select_own"
on public.missed_task_reasons
for select
using (auth.uid() = user_id);

drop policy if exists "missed_reasons_insert_own" on public.missed_task_reasons;
create policy "missed_reasons_insert_own"
on public.missed_task_reasons
for insert
with check (auth.uid() = user_id);

drop policy if exists "missed_reasons_update_own" on public.missed_task_reasons;
create policy "missed_reasons_update_own"
on public.missed_task_reasons
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
