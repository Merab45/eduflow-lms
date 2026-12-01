-- Extend the existing profiles table with a minimal account review audit trail.
alter table public.profiles
  add column if not exists approved_at timestamptz,
  add column if not exists approved_by uuid references auth.users (id) on delete set null,
  add column if not exists rejected_at timestamptz,
  add column if not exists rejected_by uuid references auth.users (id) on delete set null;

comment on column public.profiles.approved_at is
  'Timestamp when an institution administrator approved this account.';
comment on column public.profiles.approved_by is
  'Auth user UUID of the administrator who approved this account.';
comment on column public.profiles.rejected_at is
  'Timestamp when an institution administrator rejected this account.';
comment on column public.profiles.rejected_by is
  'Auth user UUID of the administrator who rejected this account.';

-- This RPC is the only browser-callable way to see pending applicant email
-- addresses. Email addresses remain in auth.users and are never copied into
-- profiles. A caller must be an active administrator.
create or replace function public.admin_list_pending_accounts(p_search text default null)
returns table (
  user_id uuid,
  full_name text,
  email text,
  admission_number text,
  account_type text,
  registered_at timestamptz,
  account_status text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin_id uuid := auth.uid();
begin
  if v_admin_id is null or not exists (
    select 1
    from public.profiles as admin_profile
    where admin_profile.id = v_admin_id
      and admin_profile.role = 'administrator'
      and admin_profile.account_status = 'active'
  ) then
    raise exception 'Administrator access is required.' using errcode = '42501';
  end if;

  if not exists (
    select 1
    from auth.users as admin_auth_user
    where admin_auth_user.id = v_admin_id
      and admin_auth_user.email_confirmed_at is not null
  ) then
    raise exception 'Administrator email confirmation is required.' using errcode = '42501';
  end if;

  return query
  select
    applicant.id,
    applicant.full_name,
    auth_user.email::text,
    applicant.admission_number,
    case applicant.role
      when 'lecturer_pending' then 'lecturer'
      else applicant.role
    end,
    applicant.created_at,
    applicant.account_status
  from public.profiles as applicant
  join auth.users as auth_user on auth_user.id = applicant.id
  where applicant.account_status = 'pending'
    and applicant.role in ('student', 'lecturer_pending')
    and (
      nullif(btrim(p_search), '') is null
      or applicant.full_name ilike '%' || btrim(p_search) || '%'
      or coalesce(auth_user.email, '') ilike '%' || btrim(p_search) || '%'
      or coalesce(applicant.admission_number, '') ilike '%' || btrim(p_search) || '%'
    )
  order by applicant.created_at desc;
end;
$$;

-- Decisions happen in Postgres, not client state. The active administrator is
-- rechecked in the same transaction that locks and updates the applicant row.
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
  v_email_confirmed_at timestamptz;
  v_new_role text;
  v_new_status text;
  v_reviewed_at timestamptz := now();
begin
  if v_admin_id is null or not exists (
    select 1
    from public.profiles as admin_profile
    where admin_profile.id = v_admin_id
      and admin_profile.role = 'administrator'
      and admin_profile.account_status = 'active'
  ) then
    raise exception 'Administrator access is required.' using errcode = '42501';
  end if;

  if not exists (
    select 1
    from auth.users as admin_auth_user
    where admin_auth_user.id = v_admin_id
      and admin_auth_user.email_confirmed_at is not null
  ) then
    raise exception 'Administrator email confirmation is required.' using errcode = '42501';
  end if;

  if p_action is null or p_action not in ('approve', 'reject') then
    raise exception 'Choose approve or reject.' using errcode = '22023';
  end if;

  if p_target_user_id = v_admin_id then
    raise exception 'Administrators cannot review their own account.' using errcode = '42501';
  end if;

  select applicant.role, applicant.account_status, auth_user.email_confirmed_at
    into v_target_role, v_target_status, v_email_confirmed_at
  from public.profiles as applicant
  join auth.users as auth_user on auth_user.id = applicant.id
  where applicant.id = p_target_user_id
  for update of applicant;

  if not found then
    raise exception 'The account no longer exists.' using errcode = 'P0002';
  end if;

  if v_target_status <> 'pending'
    or v_target_role not in ('student', 'lecturer_pending') then
    raise exception 'This account is no longer awaiting approval.' using errcode = '22023';
  end if;

  if p_action = 'approve' and v_email_confirmed_at is null then
    raise exception 'The applicant must confirm their email before approval.' using errcode = '22023';
  end if;

  if p_action = 'approve' then
    v_new_role := case
      when v_target_role = 'lecturer_pending' then 'lecturer'
      else v_target_role
    end;
    v_new_status := 'active';

    update public.profiles
    set role = v_new_role,
        account_status = v_new_status,
        approved_at = v_reviewed_at,
        approved_by = v_admin_id,
        rejected_at = null,
        rejected_by = null
    where id = p_target_user_id;
  else
    v_new_role := v_target_role;
    v_new_status := 'suspended';

    update public.profiles
    set account_status = v_new_status,
        rejected_at = v_reviewed_at,
        rejected_by = v_admin_id
    where id = p_target_user_id;
  end if;

  return jsonb_build_object(
    'user_id', p_target_user_id,
    'role', v_new_role,
    'account_status', v_new_status,
    'reviewed_at', v_reviewed_at,
    'reviewed_by', v_admin_id
  );
end;
$$;

-- Admin overview exposes only aggregate counts and reviewed account activity.
create or replace function public.admin_get_overview()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin_id uuid := auth.uid();
  v_students bigint;
  v_lecturers bigint;
  v_pending_students bigint;
  v_pending_lecturers bigint;
  v_recent_activity jsonb;
begin
  if v_admin_id is null or not exists (
    select 1
    from public.profiles as admin_profile
    where admin_profile.id = v_admin_id
      and admin_profile.role = 'administrator'
      and admin_profile.account_status = 'active'
  ) then
    raise exception 'Administrator access is required.' using errcode = '42501';
  end if;

  if not exists (
    select 1
    from auth.users as admin_auth_user
    where admin_auth_user.id = v_admin_id
      and admin_auth_user.email_confirmed_at is not null
  ) then
    raise exception 'Administrator email confirmation is required.' using errcode = '42501';
  end if;

  select
    count(*) filter (where role = 'student' and account_status = 'active'),
    count(*) filter (where role = 'lecturer' and account_status = 'active'),
    count(*) filter (where role = 'student' and account_status = 'pending'),
    count(*) filter (where role = 'lecturer_pending' and account_status = 'pending')
  into v_students, v_lecturers, v_pending_students, v_pending_lecturers
  from public.profiles;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'user_id', reviewed.user_id,
        'full_name', reviewed.full_name,
        'role', reviewed.role,
        'action', reviewed.action,
        'reviewed_at', reviewed.reviewed_at,
        'reviewed_by_name', coalesce(nullif(reviewer.full_name, ''), 'Institution administrator')
      ) order by reviewed.reviewed_at desc
    ),
    '[]'::jsonb
  )
  into v_recent_activity
  from (
    select
      profile.id as user_id,
      profile.full_name,
      profile.role,
      case when profile.rejected_at is not null then 'rejected' else 'approved' end as action,
      coalesce(profile.rejected_at, profile.approved_at) as reviewed_at,
      coalesce(profile.rejected_by, profile.approved_by) as reviewer_id
    from public.profiles as profile
    where profile.approved_at is not null or profile.rejected_at is not null
    order by coalesce(profile.rejected_at, profile.approved_at) desc
    limit 8
  ) as reviewed
  left join public.profiles as reviewer on reviewer.id = reviewed.reviewer_id;

  return jsonb_build_object(
    'total_students', v_students,
    'total_lecturers', v_lecturers,
    'total_courses', null,
    'course_data_available', false,
    'pending_student_approvals', v_pending_students,
    'pending_lecturer_approvals', v_pending_lecturers,
    'recent_activity', v_recent_activity
  );
end;
$$;

revoke all on function public.admin_list_pending_accounts(text) from public, anon;
revoke all on function public.admin_review_account(uuid, text) from public, anon;
revoke all on function public.admin_get_overview() from public, anon;
grant execute on function public.admin_list_pending_accounts(text) to authenticated;
grant execute on function public.admin_review_account(uuid, text) to authenticated;
grant execute on function public.admin_get_overview() to authenticated;
