-- Administrator-only directory, catalogue, and department functions.
create or replace function public.admin_list_students(p_search text default null)
returns table (
  user_id uuid,
  full_name text,
  email text,
  admission_number text,
  account_status text,
  registered_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin_id uuid := auth.uid();
begin
  if v_admin_id is null or not exists (
    select 1 from public.profiles p
    where p.id = v_admin_id and p.role = 'administrator' and p.account_status = 'active'
  ) or not exists (
    select 1 from auth.users u
    where u.id = v_admin_id and u.email_confirmed_at is not null
  ) then
    raise exception 'Verified administrator access is required.' using errcode = '42501';
  end if;

  return query
  select p.id, p.full_name, u.email::text, p.admission_number, p.account_status, p.created_at
  from public.profiles p
  join auth.users u on u.id = p.id
  where p.role = 'student'
    and p.account_status in ('active', 'suspended')
    and (
      nullif(btrim(p_search), '') is null
      or p.full_name ilike '%' || btrim(p_search) || '%'
      or coalesce(u.email, '') ilike '%' || btrim(p_search) || '%'
      or coalesce(p.admission_number, '') ilike '%' || btrim(p_search) || '%'
    )
  order by p.full_name asc, p.created_at desc;
end;
$$;

create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(btrim(name)) between 2 and 120),
  code text unique check (code is null or char_length(btrim(code)) between 2 and 24),
  created_at timestamptz not null default now()
);

alter table public.departments enable row level security;
revoke all on table public.departments from public, anon, authenticated;

create or replace function public.admin_list_courses(p_search text default null)
returns table (
  course_id uuid,
  name text,
  course_code text,
  department text,
  level text,
  duration text,
  entry_requirements text,
  description text,
  published boolean,
  updated_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin_id uuid := auth.uid();
begin
  if v_admin_id is null or not exists (
    select 1 from public.profiles p
    where p.id = v_admin_id and p.role = 'administrator' and p.account_status = 'active'
  ) or not exists (
    select 1 from auth.users u
    where u.id = v_admin_id and u.email_confirmed_at is not null
  ) then
    raise exception 'Verified administrator access is required.' using errcode = '42501';
  end if;

  return query
  select c.id, c.name, c.course_code, c.department, c.level, c.duration,
    c.entry_requirements, c.description, c.published, c.updated_at
  from public.courses c
  where nullif(btrim(p_search), '') is null
    or c.name ilike '%' || btrim(p_search) || '%'
    or coalesce(c.course_code, '') ilike '%' || btrim(p_search) || '%'
    or c.department ilike '%' || btrim(p_search) || '%'
    or c.level ilike '%' || btrim(p_search) || '%'
  order by c.name asc;
end;
$$;

create or replace function public.admin_save_course(
  p_course_id uuid,
  p_name text,
  p_course_code text,
  p_department text,
  p_level text,
  p_duration text,
  p_entry_requirements text,
  p_description text,
  p_published boolean
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin_id uuid := auth.uid();
  v_course_id uuid;
begin
  if v_admin_id is null or not exists (
    select 1 from public.profiles p
    where p.id = v_admin_id and p.role = 'administrator' and p.account_status = 'active'
  ) or not exists (
    select 1 from auth.users u
    where u.id = v_admin_id and u.email_confirmed_at is not null
  ) then
    raise exception 'Verified administrator access is required.' using errcode = '42501';
  end if;

  if nullif(btrim(p_name), '') is null
    or nullif(btrim(p_department), '') is null
    or nullif(btrim(p_level), '') is null then
    raise exception 'Course name, department, and level are required.' using errcode = '22023';
  end if;

  if p_course_id is null then
    insert into public.courses (name, course_code, department, level, duration,
      entry_requirements, description, published)
    values (btrim(p_name), nullif(btrim(p_course_code), ''), btrim(p_department),
      btrim(p_level), nullif(btrim(p_duration), ''),
      nullif(btrim(p_entry_requirements), ''), nullif(btrim(p_description), ''),
      coalesce(p_published, false))
    returning id into v_course_id;
  else
    update public.courses
    set name = btrim(p_name), course_code = nullif(btrim(p_course_code), ''),
      department = btrim(p_department), level = btrim(p_level),
      duration = nullif(btrim(p_duration), ''),
      entry_requirements = nullif(btrim(p_entry_requirements), ''),
      description = nullif(btrim(p_description), ''),
      published = coalesce(p_published, false), updated_at = now()
    where id = p_course_id
    returning id into v_course_id;

    if v_course_id is null then
      raise exception 'Course not found.' using errcode = 'P0002';
    end if;
  end if;

  return v_course_id;
end;
$$;

create or replace function public.admin_list_departments()
returns table (department_id uuid, name text, code text, created_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin_id uuid := auth.uid();
begin
  if v_admin_id is null or not exists (
    select 1 from public.profiles p
    where p.id = v_admin_id and p.role = 'administrator' and p.account_status = 'active'
  ) or not exists (
    select 1 from auth.users u
    where u.id = v_admin_id and u.email_confirmed_at is not null
  ) then
    raise exception 'Verified administrator access is required.' using errcode = '42501';
  end if;

  return query select d.id, d.name, d.code, d.created_at
  from public.departments d order by d.name asc;
end;
$$;

create or replace function public.admin_save_department(p_name text, p_code text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin_id uuid := auth.uid();
  v_department_id uuid;
begin
  if v_admin_id is null or not exists (
    select 1 from public.profiles p
    where p.id = v_admin_id and p.role = 'administrator' and p.account_status = 'active'
  ) or not exists (
    select 1 from auth.users u
    where u.id = v_admin_id and u.email_confirmed_at is not null
  ) then
    raise exception 'Verified administrator access is required.' using errcode = '42501';
  end if;

  if nullif(btrim(p_name), '') is null then
    raise exception 'Department name is required.' using errcode = '22023';
  end if;

  insert into public.departments (name, code)
  values (btrim(p_name), nullif(btrim(p_code), ''))
  returning id into v_department_id;

  return v_department_id;
end;
$$;

revoke all on function public.admin_list_students(text) from public, anon;
revoke all on function public.admin_list_courses(text) from public, anon;
revoke all on function public.admin_save_course(uuid,text,text,text,text,text,text,text,boolean) from public, anon;
revoke all on function public.admin_list_departments() from public, anon;
revoke all on function public.admin_save_department(text,text) from public, anon;

grant execute on function public.admin_list_students(text) to authenticated;
grant execute on function public.admin_list_courses(text) to authenticated;
grant execute on function public.admin_save_course(uuid,text,text,text,text,text,text,text,boolean) to authenticated;
grant execute on function public.admin_list_departments() to authenticated;
grant execute on function public.admin_save_department(text,text) to authenticated;
