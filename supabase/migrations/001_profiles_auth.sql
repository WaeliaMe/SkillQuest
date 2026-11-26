create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text not null default 'SkillQuest Learner',
  handle text unique not null,
  headline text not null default 'Aspiring Digital Specialist',
  bio text not null default '',
  avatar_url text,
  xp integer not null default 0 check (xp >= 0),
  streak_days integer not null default 0 check (streak_days >= 0),
  weekly_goal_xp integer not null default 350 check (weekly_goal_xp >= 0),
  weekly_earned_xp integer not null default 0 check (weekly_earned_xp >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create or replace function public.handle_profile_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_profile_updated on public.profiles;
create trigger on_profile_updated
  before update on public.profiles
  for each row
  execute function public.handle_profile_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  email_prefix text;
  raw_name text;
  base_handle text;
  final_handle text;
begin
  email_prefix := split_part(coalesce(new.email, 'learner'), '@', 1);

  raw_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    nullif(email_prefix, ''),
    'SkillQuest Learner'
  );

  base_handle := lower(regexp_replace(email_prefix, '[^a-zA-Z0-9]+', '', 'g'));
  if length(base_handle) < 2 then
    base_handle := 'learner';
  end if;

  final_handle := base_handle || '-' || substr(replace(new.id::text, '-', ''), 1, 6);

  insert into public.profiles (id, email, display_name, handle)
  values (new.id, new.email, raw_name, final_handle)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();
