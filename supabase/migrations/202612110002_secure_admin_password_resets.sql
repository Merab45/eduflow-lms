-- Log password reset requests without storing passwords, tokens, or email bodies.
create table if not exists public.password_reset_audit (
  id uuid primary key default gen_random_uuid(),
  requested_by uuid not null references auth.users(id) on delete restrict,
  auth_user_id uuid not null references auth.users(id) on delete cascade,
  directory_record_id uuid not null,
  target_type text not null check (target_type in ('student', 'lecturer')),
  request_status text not null check (request_status in ('pending', 'sent', 'failed')),
  error_code text,
  requested_at timestamptz not null default now()
);

create index if not exists password_reset_audit_target_latest_idx
  on public.password_reset_audit (auth_user_id, requested_at desc);
alter table public.password_reset_audit enable row level security;
revoke all on public.password_reset_audit from public, anon, authenticated;

drop function if exists public.admin_list_students(text,text,text,text,integer,integer);
create function public.admin_list_students(
  p_search text default null, p_status text default null,
  p_department text default null, p_course text default null,
  p_page_size integer default 25, p_page_offset integer default 0
)
returns table (
  student_id uuid, admission_number text, first_name text, last_name text,
  email text, phone text, gender text, course_enrolled text, department text,
  academic_year text, registration_date date, student_status text,
  is_demo boolean, auth_user_id uuid, account_activation_status text,
  password_reset_status text, last_password_reset_request timestamptz,
  total_count bigint
)
language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_require_verified_admin();
  return query
  with filtered as (
    select s.*, u.id as linked_user_id, p.account_status as linked_status,
      (select a.request_status from public.password_reset_audit a
        where a.auth_user_id = u.id order by a.requested_at desc limit 1) as reset_state,
      (select a.requested_at from public.password_reset_audit a
        where a.auth_user_id = u.id order by a.requested_at desc limit 1) as reset_requested_at
    from public.students s
    left join auth.users u on lower(u.email) = lower(s.email)
    left join public.profiles p on p.id = u.id and p.role = 'student'
    where (nullif(btrim(p_search), '') is null
      or concat_ws(' ', s.first_name, s.last_name, s.admission_number, s.email,
        s.course_enrolled, s.department) ilike '%' || btrim(p_search) || '%')
      and (nullif(btrim(p_status), '') is null or s.student_status = p_status)
      and (nullif(btrim(p_department), '') is null or s.department = p_department)
      and (nullif(btrim(p_course), '') is null or s.course_enrolled = p_course)
  )
  select f.id, f.admission_number, f.first_name, f.last_name, f.email, f.phone,
    f.gender, f.course_enrolled, f.department, f.academic_year,
    f.registration_date, f.student_status, f.is_demo,
    case when f.linked_status is not null then f.linked_user_id else null end,
    coalesce(f.linked_status, 'No portal account'),
    case when f.linked_status is null then 'No portal account'
      when f.reset_state = 'sent' then 'Reset Link Sent'
      when f.reset_state = 'pending' then 'Pending Reset'
      when f.reset_state = 'failed' then 'Failed'
      else 'Ready' end,
    f.reset_requested_at, count(*) over ()
  from filtered f
  order by f.last_name, f.first_name, f.admission_number
  limit greatest(1, least(coalesce(p_page_size, 25), 100))
  offset greatest(0, coalesce(p_page_offset, 0));
end $$;

drop function if exists public.admin_list_lecturers(text,text,text,integer,integer);
create function public.admin_list_lecturers(
  p_search text default null, p_status text default null,
  p_department text default null, p_page_size integer default 25,
  p_page_offset integer default 0
)
returns table (
  lecturer_record_id uuid, lecturer_id text, first_name text, last_name text,
  email text, phone text, department text, subject_specialization text,
  employment_status text, date_employed date, is_demo boolean,
  auth_user_id uuid, account_activation_status text, password_reset_status text,
  last_password_reset_request timestamptz, total_count bigint
)
language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_require_verified_admin();
  return query
  with filtered as (
    select l.*, u.id as linked_user_id, p.account_status as linked_status,
      (select a.request_status from public.password_reset_audit a
        where a.auth_user_id = u.id order by a.requested_at desc limit 1) as reset_state,
      (select a.requested_at from public.password_reset_audit a
        where a.auth_user_id = u.id order by a.requested_at desc limit 1) as reset_requested_at
    from public.lecturers l
    left join auth.users u on lower(u.email) = lower(l.email)
    left join public.profiles p on p.id = u.id and p.role = 'lecturer'
    where (nullif(btrim(p_search), '') is null or concat_ws(' ', l.first_name,
      l.last_name, l.lecturer_id, l.email, l.subject_specialization, l.department)
      ilike '%' || btrim(p_search) || '%')
      and (nullif(btrim(p_status), '') is null or l.employment_status = p_status)
      and (nullif(btrim(p_department), '') is null or l.department = p_department)
  )
  select f.id, f.lecturer_id, f.first_name, f.last_name, f.email, f.phone,
    f.department, f.subject_specialization, f.employment_status, f.date_employed,
    f.is_demo, case when f.linked_status is not null then f.linked_user_id else null end,
    coalesce(f.linked_status, 'No portal account'),
    case when f.linked_status is null then 'No portal account'
      when f.reset_state = 'sent' then 'Reset Link Sent'
      when f.reset_state = 'pending' then 'Pending Reset'
      when f.reset_state = 'failed' then 'Failed'
      else 'Ready' end,
    f.reset_requested_at, count(*) over ()
  from filtered f
  order by f.last_name, f.first_name, f.lecturer_id
  limit greatest(1, least(coalesce(p_page_size, 25), 100))
  offset greatest(0, coalesce(p_page_offset, 0));
end $$;

-- This resolver is callable only by the password reset Edge Function's service role.
create or replace function public.admin_password_reset_target(
  p_admin_user_id uuid, p_record_type text, p_record_id uuid
)
returns table (auth_user_id uuid, email text, account_status text)
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (
    select 1 from public.profiles p join auth.users admin_user on admin_user.id = p.id
    where p.id = p_admin_user_id and p.role = 'administrator'
      and p.account_status = 'active' and admin_user.email_confirmed_at is not null
  ) then
    raise exception 'Verified administrator access is required.' using errcode = '42501';
  end if;

  if p_record_type = 'student' then
    return query
    select u.id, u.email::text, p.account_status
    from public.students s
    join auth.users u on lower(u.email) = lower(s.email)
    join public.profiles p on p.id = u.id and p.role = 'student'
    where s.id = p_record_id and s.student_status = 'Active'
      and p.account_status in ('active', 'pending');
  elsif p_record_type = 'lecturer' then
    return query
    select u.id, u.email::text, p.account_status
    from public.lecturers l
    join auth.users u on lower(u.email) = lower(l.email)
    join public.profiles p on p.id = u.id and p.role = 'lecturer'
    where l.id = p_record_id and l.employment_status = 'Active'
      and p.account_status in ('active', 'pending');
  else
    raise exception 'Unsupported account directory.' using errcode = '22023';
  end if;

  if not found then
    raise exception 'No active student or lecturer Auth account matches this directory record.' using errcode = 'P0002';
  end if;
end $$;

revoke all on function public.admin_list_students(text,text,text,text,integer,integer) from public, anon;
revoke all on function public.admin_list_lecturers(text,text,text,integer,integer) from public, anon;
revoke all on function public.admin_password_reset_target(uuid,text,uuid) from public, anon, authenticated;
grant execute on function public.admin_list_students(text,text,text,text,integer,integer) to authenticated;
grant execute on function public.admin_list_lecturers(text,text,text,integer,integer) to authenticated;
grant execute on function public.admin_password_reset_target(uuid,text,uuid) to service_role;
