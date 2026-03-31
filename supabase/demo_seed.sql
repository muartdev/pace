-- Replace YOUR_USER_ID with a real auth.users id from your Supabase project.
insert into public.profiles (
  id,
  wake_time,
  sleep_time,
  main_goal,
  daily_available_hours,
  tone_preference,
  nightly_review_time,
  strictness_level
)
values (
  'YOUR_USER_ID',
  '07:00',
  '23:00',
  'work',
  6,
  'balanced',
  '21:30',
  'balanced'
)
on conflict (id) do update
set
  wake_time = excluded.wake_time,
  sleep_time = excluded.sleep_time,
  main_goal = excluded.main_goal,
  daily_available_hours = excluded.daily_available_hours,
  tone_preference = excluded.tone_preference,
  nightly_review_time = excluded.nightly_review_time,
  strictness_level = excluded.strictness_level;

insert into public.tasks (
  user_id,
  title,
  notes,
  planned_date,
  planned_time,
  estimated_duration_minutes,
  priority,
  category,
  repeat_type,
  is_frog_task,
  status
)
values
  (
    'YOUR_USER_ID',
    'Deep work block',
    'Push the most important project forward before noon.',
    current_date,
    '09:00',
    90,
    'critical',
    'work',
    'none',
    true,
    'pending'
  ),
  (
    'YOUR_USER_ID',
    'Walk and reset',
    'Short recovery block.',
    current_date,
    '12:30',
    30,
    'medium',
    'health',
    'daily',
    false,
    'pending'
  ),
  (
    'YOUR_USER_ID',
    'Admin clean-up',
    'Clear small tasks and close open loops.',
    current_date,
    '16:00',
    45,
    'medium',
    'work',
    'none',
    false,
    'pending'
  ),
  (
    'YOUR_USER_ID',
    'Read 20 pages',
    'Keep the routine going.',
    current_date + interval '1 day',
    '20:30',
    30,
    'low',
    'study',
    'daily',
    false,
    'pending'
  );
