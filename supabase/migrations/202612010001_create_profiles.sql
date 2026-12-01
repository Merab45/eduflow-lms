-- Store the minimum profile data needed by EduFlow without storing passwords.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  admission_number text,
  phone text,
  role text not null default 'student'
    check (role in ('student', 'lecturer_pending', 'lecturer', 'administrator')),
  account_status text not null default 'pending'
    check (account_status in ('pending', 'active', 'suspended')),
  created_at timestamptz not null default now()
);

create unique index if not exists profiles_admission_number_unique
  on public.profiles (lower(admission_number))
  where admission_number is not null;

alter table public.profiles enable row level security;
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

-- Profile rows are created by this trusted trigger. Public sign-up always gets
-- the student role; client-provided role metadata is deliberately ignored.
create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (
    id,
    full_name,
    admission_number,
    phone,
    role,
    account_status
  )
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 160),
    nullif(left(coalesce(new.raw_user_meta_data ->> 'admission_number', ''), 80), ''),
    nullif(left(coalesce(new.raw_user_meta_data ->> 'phone', ''), 32), ''),
    'student',
    'pending'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute procedure public.create_profile_for_new_user();
