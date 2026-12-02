-- Public course catalogue: institutions add only verified course details.
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 180),
  course_code text unique,
  department text not null check (char_length(btrim(department)) between 2 and 120),
  level text not null check (char_length(btrim(level)) between 2 and 80),
  duration text,
  entry_requirements text,
  description text,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists courses_published_name_idx
  on public.courses (name)
  where published = true;

create index if not exists courses_published_department_level_idx
  on public.courses (department, level)
  where published = true;

comment on table public.courses is
  'Institution-managed course catalogue. Only published records are visible on the public EduFlow landing page.';
comment on column public.courses.published is
  'Only verified institution course records marked published are displayed publicly.';

alter table public.courses enable row level security;
revoke all on table public.courses from public, anon, authenticated;
grant select on table public.courses to anon, authenticated;

drop policy if exists "Published courses are visible publicly" on public.courses;
create policy "Published courses are visible publicly"
  on public.courses
  for select
  to anon, authenticated
  using (published = true);
