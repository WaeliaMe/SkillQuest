create table if not exists public.sub_skill_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id text not null,
  sub_skill_id text not null,
  last_lesson_id text,
  completed_lessons_count integer not null default 0 check (completed_lessons_count >= 0),
  xp_earned integer not null default 0 check (xp_earned >= 0),
  updated_at timestamptz not null default now(),
  unique (user_id, sub_skill_id)
);

alter table public.sub_skill_progress enable row level security;

drop policy if exists "Users can view own sub_skill_progress" on public.sub_skill_progress;
create policy "Users can view own sub_skill_progress"
  on public.sub_skill_progress
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own sub_skill_progress" on public.sub_skill_progress;
create policy "Users can insert own sub_skill_progress"
  on public.sub_skill_progress
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own sub_skill_progress" on public.sub_skill_progress;
create policy "Users can update own sub_skill_progress"
  on public.sub_skill_progress
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.lesson_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sub_skill_id text not null,
  lesson_id text not null,
  quiz_score integer check (quiz_score >= 0 and quiz_score <= 100),
  completed_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

alter table public.lesson_completions enable row level security;

drop policy if exists "Users can view own lesson_completions" on public.lesson_completions;
create policy "Users can view own lesson_completions"
  on public.lesson_completions
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own lesson_completions" on public.lesson_completions;
create policy "Users can insert own lesson_completions"
  on public.lesson_completions
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own lesson_completions" on public.lesson_completions;
create policy "Users can update own lesson_completions"
  on public.lesson_completions
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.tutor_memory (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sub_skill_id text not null,
  lesson_id text,
  strengths text[] not null default '{}',
  focus_areas text[] not null default '{}',
  recommended_next_lesson_id text,
  summary_note text not null default '',
  updated_at timestamptz not null default now(),
  unique (user_id, sub_skill_id)
);

alter table public.tutor_memory enable row level security;

drop policy if exists "Users can view own tutor_memory" on public.tutor_memory;
create policy "Users can view own tutor_memory"
  on public.tutor_memory
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own tutor_memory" on public.tutor_memory;
create policy "Users can insert own tutor_memory"
  on public.tutor_memory
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own tutor_memory" on public.tutor_memory;
create policy "Users can update own tutor_memory"
  on public.tutor_memory
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
