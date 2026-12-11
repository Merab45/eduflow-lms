-- Secure account invitations for rostered students with no existing Auth link.
create or replace function public.admin_student_provision_target(
  p_admin_user_id uuid,
  p_student_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_student public.students%rowtype;
begin
  if not exists (
    select 1
    from public.profiles profile
    join auth.users admin_user on admin_user.id = profile.id
    where profile.id = p_admin_user_id
      and profile.role = 'administrator'
      and profile.account_status = 'active'
      and admin_user.email_confirmed_at is not null
  ) then
    raise exception 'Verified administrator access is required.' using errcode = '42501';
  end if;

  select * into v_student
  from public.students student
  where student.id = p_student_id
  for update;

  if not found or v_student.student_status <> 'Active' or v_student.is_demo then
    raise exception 'Only active, real student records can receive portal invitations.' using errcode = 'P0002';
  end if;

  if v_student.auth_user_id is not null or exists (
    select 1 from public.profiles profile
    where lower(profile.admission_number) = lower(v_student.admission_number)
  ) then
    raise exception 'Student record already has a linked portal account.' using errcode = '23505';
  end if;

  if exists (
    select 1 from auth.users auth_user
    where lower(auth_user.email) = lower(v_student.email)
  ) then
    raise exception 'An authentication account already uses this student email.' using errcode = '23505';
  end if;

  return jsonb_build_object(
    'id', v_student.id,
    'admission_number', v_student.admission_number,
    'first_name', v_student.first_name,
    'last_name', v_student.last_name,
    'email', v_student.email,
    'phone', v_student.phone
  );
end;
$$;

revoke all on function public.admin_student_provision_target(uuid, uuid) from public, anon, authenticated;
grant execute on function public.admin_student_provision_target(uuid, uuid) to service_role;

-- Show student portal linkage only when the directory's Auth foreign key exists.
drop function if exists public.admin_list_students(text, text, text, text, integer, integer);
create function public.admin_list_students(
  p_search text default null,
  p_status text default null,
  p_department text default null,
  p_course text default null,
  p_page_size integer default 25,
  p_page_offset integer default 0
)
returns table (
  student_id uuid,
  admission_number text,
  first_name text,
  last_name text,
  email text,
  phone text,
  gender text,
  course_enrolled text,
  department text,
  academic_year text,
  registration_date date,
  student_status text,
  is_demo boolean,
  auth_user_id uuid,
  account_activation_status text,
  password_reset_status text,
  last_password_reset_request timestamptz,
  total_count bigint
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.admin_require_verified_admin();
  return query
  with filtered as (
    select student.*, auth_user.id as linked_user_id, profile.account_status as linked_status,
      (select audit.request_status from public.password_reset_audit audit
       where audit.auth_user_id = auth_user.id order by audit.requested_at desc limit 1) as reset_state,
      (select audit.requested_at from public.password_reset_audit audit
       where audit.auth_user_id = auth_user.id order by audit.requested_at desc limit 1) as reset_requested_at
    from public.students student
    left join auth.users auth_user on auth_user.id = student.auth_user_id
    left join public.profiles profile on profile.id = auth_user.id and profile.role = 'student'
    where (nullif(btrim(p_search), '') is null or concat_ws(' ', student.first_name, student.last_name, student.admission_number, student.email, student.course_enrolled, student.department) ilike '%' || btrim(p_search) || '%')
      and (nullif(btrim(p_status), '') is null or student.student_status = p_status)
      and (nullif(btrim(p_department), '') is null or student.department = p_department)
      and (nullif(btrim(p_course), '') is null or student.course_enrolled = p_course)
  )
  select filtered.id, filtered.admission_number, filtered.first_name, filtered.last_name,
    filtered.email, filtered.phone, filtered.gender, filtered.course_enrolled,
    filtered.department, filtered.academic_year, filtered.registration_date,
    filtered.student_status, filtered.is_demo, filtered.linked_user_id,
    coalesce(filtered.linked_status, 'No portal account'),
    case when filtered.linked_status is null then 'No portal account'
      when filtered.reset_state = 'sent' then 'Reset Link Sent'
      when filtered.reset_state = 'pending' then 'Pending Reset'
      when filtered.reset_state = 'failed' then 'Failed'
      else 'Ready' end,
    filtered.reset_requested_at, count(*) over ()
  from filtered
  order by filtered.last_name, filtered.first_name, filtered.admission_number
  limit greatest(1, least(coalesce(p_page_size, 25), 100))
  offset greatest(0, coalesce(p_page_offset, 0));
end;
$$;

revoke all on function public.admin_list_students(text, text, text, text, integer, integer) from public, anon;
grant execute on function public.admin_list_students(text, text, text, text, integer, integer) to authenticated;

-- Recheck roster linkage on restored sessions and every protected student route.
create or replace function public.student_portal_session_valid()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null and exists (
    select 1
    from public.profiles profile
    join public.students student on student.auth_user_id = profile.id
    where profile.id = auth.uid()
      and profile.role = 'student'
      and profile.account_status = 'active'
      and student.student_status = 'Active'
      and not student.is_demo
  );
$$;

revoke all on function public.student_portal_session_valid() from public, anon;
grant execute on function public.student_portal_session_valid() to authenticated;

-- Password resets use the trusted directory-to-Auth foreign key, not email guessing.
create or replace function public.admin_password_reset_target(
  p_admin_user_id uuid,
  p_record_type text,
  p_record_id uuid
)
returns table (auth_user_id uuid, email text, account_status text)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.profiles profile
    join auth.users admin_user on admin_user.id = profile.id
    where profile.id = p_admin_user_id
      and profile.role = 'administrator'
      and profile.account_status = 'active'
      and admin_user.email_confirmed_at is not null
  ) then
    raise exception 'Verified administrator access is required.' using errcode = '42501';
  end if;

  if p_record_type = 'student' then
    return query
    select auth_user.id, auth_user.email::text, profile.account_status
    from public.students student
    join auth.users auth_user on auth_user.id = student.auth_user_id
    join public.profiles profile on profile.id = auth_user.id and profile.role = 'student'
    where student.id = p_record_id
      and student.student_status = 'Active'
      and not student.is_demo
      and profile.account_status in ('active', 'pending');
  elsif p_record_type = 'lecturer' then
    return query
    select auth_user.id, auth_user.email::text, profile.account_status
    from public.lecturers lecturer
    join auth.users auth_user on auth_user.email = lecturer.email
    join public.profiles profile on profile.id = auth_user.id and profile.role = 'lecturer'
    where lecturer.id = p_record_id
      and lecturer.employment_status = 'Active'
      and not lecturer.is_demo
      and profile.account_status in ('active', 'pending');
  else
    raise exception 'Unsupported account directory.' using errcode = '22023';
  end if;

  if not found then
    raise exception 'No active linked Auth account matches this directory record.' using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function public.admin_password_reset_target(uuid, text, uuid) from public, anon, authenticated;
grant execute on function public.admin_password_reset_target(uuid, text, uuid) to service_role;
