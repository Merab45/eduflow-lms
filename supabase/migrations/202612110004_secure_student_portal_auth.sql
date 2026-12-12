-- Link each real student directory row to at most one Auth account.
alter table public.students
  add column if not exists auth_user_id uuid references auth.users (id) on delete set null;

create unique index if not exists students_auth_user_id_unique
  on public.students (auth_user_id)
  where auth_user_id is not null;

-- Backfill only unambiguous matches where admission number and email both agree.
update public.students as student
set auth_user_id = profile.id
from public.profiles as profile
join auth.users as auth_user on auth_user.id = profile.id
where student.auth_user_id is null
  and profile.role = 'student'
  and lower(profile.admission_number) = lower(student.admission_number)
  and lower(auth_user.email) = lower(student.email)
  and not exists (
    select 1
    from public.students as already_linked
    where already_linked.auth_user_id = profile.id
  );

-- Private resolver used only by the student-login Edge Function.
create or replace function public.student_portal_login_target(p_identifier text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_match_count integer;
  v_target jsonb;
begin
  if nullif(btrim(p_identifier), '') is null then
    return null;
  end if;

  select count(*) into v_match_count
  from public.students student
  where lower(student.admission_number) = lower(btrim(p_identifier))
     or lower(student.email) = lower(btrim(p_identifier));

  if v_match_count <> 1 then
    return null;
  end if;

  select jsonb_build_object(
    'student_id', student.id,
    'admission_number', student.admission_number,
    'email', student.email,
    'student_status', student.student_status,
    'is_demo', student.is_demo,
    'auth_user_id', student.auth_user_id,
    'profile_role', profile.role,
    'account_status', profile.account_status,
    'email_confirmed_at', auth_user.email_confirmed_at
  ) into v_target
  from public.students as student
  left join public.profiles as profile on profile.id = student.auth_user_id
  left join auth.users as auth_user on auth_user.id = student.auth_user_id
  where lower(student.admission_number) = lower(btrim(p_identifier))
     or lower(student.email) = lower(btrim(p_identifier))
  limit 1;

  return v_target;
end;
$$;

-- The preflight response contains no email or student details. The Edge Function
-- still repeats all checks inside the trusted database trigger at account creation.
create or replace function public.student_registration_check(
  p_admission_number text,
  p_email text,
  p_full_name text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_student public.students%rowtype;
  v_auth_email_exists boolean;
begin
  select * into v_student
  from public.students student
  where lower(student.admission_number) = lower(btrim(p_admission_number))
  for update;

  if not found then
    return jsonb_build_object('eligible', false, 'code', 'STUDENT_RECORD_NOT_FOUND');
  end if;

  if v_student.is_demo then
    return jsonb_build_object('eligible', false, 'code', 'DEMO_RECORD_NOT_ELIGIBLE');
  end if;

  if v_student.student_status <> 'Active' then
    return jsonb_build_object('eligible', false, 'code', 'STUDENT_INACTIVE');
  end if;

  if lower(v_student.email) <> lower(btrim(p_email)) then
    return jsonb_build_object('eligible', false, 'code', 'STUDENT_DETAILS_DO_NOT_MATCH');
  end if;

  if regexp_replace(lower(btrim(concat_ws(' ', v_student.first_name, v_student.last_name))), '[[:space:]]+', ' ', 'g')
     <> regexp_replace(lower(btrim(coalesce(p_full_name, ''))), '[[:space:]]+', ' ', 'g') then
    return jsonb_build_object('eligible', false, 'code', 'FULL_NAME_DOES_NOT_MATCH');
  end if;

  if v_student.auth_user_id is not null or exists (
    select 1 from public.profiles profile
    where lower(profile.admission_number) = lower(v_student.admission_number)
  ) then
    return jsonb_build_object('eligible', false, 'code', 'STUDENT_ACCOUNT_ALREADY_LINKED');
  end if;

  select exists (
    select 1 from auth.users auth_user
    where lower(auth_user.email) = lower(v_student.email)
  ) into v_auth_email_exists;

  if v_auth_email_exists then
    return jsonb_build_object('eligible', false, 'code', 'EMAIL_ALREADY_REGISTERED');
  end if;

  return jsonb_build_object('eligible', true, 'code', 'ELIGIBLE');
end;
$$;

revoke all on function public.student_portal_login_target(text) from public, anon, authenticated;
drop function if exists public.student_registration_check(text, text);
revoke all on function public.student_registration_check(text, text, text) from public, anon, authenticated;
grant execute on function public.student_portal_login_target(text) to service_role;
grant execute on function public.student_registration_check(text, text, text) to service_role;

-- Public signup requests carrying a student ID must match one real, active
-- directory record. The database row, not browser-submitted metadata, supplies
-- the profile name, phone, admission number and active status.
create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admission_number text := nullif(btrim(new.raw_user_meta_data ->> 'admission_number'), '');
  v_student public.students%rowtype;
begin
  if v_admission_number is null then
    -- Keep trusted Auth account creation compatible with administrator setup;
    -- accounts without a verified student ID remain pending and cannot enter a workspace.
    insert into public.profiles (id, full_name, phone, role, account_status)
    values (
      new.id,
      left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 160),
      nullif(left(coalesce(new.raw_user_meta_data ->> 'phone', ''), 32), ''),
      'student',
      'pending'
    )
    on conflict (id) do nothing;
    return new;
  end if;

  select * into v_student
  from public.students student
  where lower(student.admission_number) = lower(v_admission_number)
  for update;

  if not found
    or v_student.is_demo
    or v_student.student_status <> 'Active'
    or lower(v_student.email) <> lower(new.email)
    or regexp_replace(lower(btrim(concat_ws(' ', v_student.first_name, v_student.last_name))), '[[:space:]]+', ' ', 'g')
       <> regexp_replace(lower(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', ''))), '[[:space:]]+', ' ', 'g') then
    raise exception 'Student record is not eligible for portal registration.'
      using errcode = 'P0001';
  end if;

  if v_student.auth_user_id is not null and v_student.auth_user_id <> new.id then
    raise exception 'Student record is already linked to a portal account.'
      using errcode = '23505';
  end if;

  if exists (
    select 1 from public.profiles profile
    where lower(profile.admission_number) = lower(v_student.admission_number)
      and profile.id <> new.id
  ) then
    raise exception 'Student record is already linked to a portal account.'
      using errcode = '23505';
  end if;

  insert into public.profiles (
    id, full_name, admission_number, phone, role, account_status
  ) values (
    new.id,
    left(concat_ws(' ', v_student.first_name, v_student.last_name), 160),
    v_student.admission_number,
    v_student.phone,
    'student',
    'active'
  )
  on conflict (id) do nothing;

  update public.students
  set auth_user_id = new.id, updated_at = now()
  where id = v_student.id
    and (auth_user_id is null or auth_user_id = new.id);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute procedure public.create_profile_for_new_user();

-- Student approval is based on the active roster and the exact Auth email.
create or replace function public.admin_review_account(
  p_target_user_id uuid,
  p_action text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin_id uuid := auth.uid();
  v_target_role text;
  v_target_status text;
  v_target_admission text;
  v_email text;
  v_email_confirmed_at timestamptz;
  v_new_role text;
  v_new_status text;
  v_reviewed_at timestamptz := now();
begin
  if v_admin_id is null or not exists (
    select 1 from public.profiles profile
    where profile.id = v_admin_id and profile.role = 'administrator'
      and profile.account_status = 'active'
  ) or not exists (
    select 1 from auth.users admin_user
    where admin_user.id = v_admin_id and admin_user.email_confirmed_at is not null
  ) then
    raise exception 'Verified administrator access is required.' using errcode = '42501';
  end if;

  if p_action not in ('approve', 'reject') then
    raise exception 'Action must be approve or reject.' using errcode = '22023';
  end if;

  select profile.role, profile.account_status, profile.admission_number,
         auth_user.email::text, auth_user.email_confirmed_at
  into v_target_role, v_target_status, v_target_admission, v_email, v_email_confirmed_at
  from public.profiles profile
  join auth.users auth_user on auth_user.id = profile.id
  where profile.id = p_target_user_id
  for update of profile;

  if not found then
    raise exception 'Account not found.' using errcode = 'P0002';
  end if;
  if v_target_status <> 'pending' then
    raise exception 'Account is no longer pending review.' using errcode = '55000';
  end if;
  if v_email_confirmed_at is null then
    raise exception 'Applicant email must be confirmed before approval.' using errcode = '22023';
  end if;
  if p_action = 'approve' and v_target_role = 'student' and not exists (
    select 1 from public.students student
    where lower(student.admission_number) = lower(v_target_admission)
      and lower(student.email) = lower(v_email)
      and student.student_status = 'Active'
      and not student.is_demo
  ) then
    raise exception 'Only a verified active student record can be approved.' using errcode = '42501';
  end if;

  if v_target_role not in ('student', 'lecturer_pending') then
    raise exception 'This account type cannot be reviewed here.' using errcode = '22023';
  end if;

  v_new_status := case when p_action = 'approve' then 'active' else 'suspended' end;
  v_new_role := case when p_action = 'approve' and v_target_role = 'lecturer_pending'
                     then 'lecturer' else v_target_role end;

  update public.profiles
  set role = v_new_role,
      account_status = v_new_status,
      approved_at = case when p_action = 'approve' then v_reviewed_at else approved_at end,
      approved_by = case when p_action = 'approve' then v_admin_id else approved_by end,
      rejected_at = case when p_action = 'reject' then v_reviewed_at else rejected_at end,
      rejected_by = case when p_action = 'reject' then v_admin_id else rejected_by end
  where id = p_target_user_id;

  return jsonb_build_object(
    'user_id', p_target_user_id, 'action', p_action,
    'role', v_new_role, 'account_status', v_new_status,
    'reviewed_at', v_reviewed_at, 'reviewed_by', v_admin_id
  );
end;
$$;

revoke all on function public.admin_review_account(uuid, text) from public, anon;
grant execute on function public.admin_review_account(uuid, text) to authenticated;
