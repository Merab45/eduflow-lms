-- Expose the existing lecturer profiles and Auth emails only to verified admins.
create or replace function public.admin_list_lecturers(p_search text default null)
returns table (
  user_id uuid,
  full_name text,
  email text,
  staff_id text,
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
    lecturer.id,
    lecturer.full_name,
    auth_user.email::text,
    lecturer.admission_number,
    lecturer.account_status,
    lecturer.created_at
  from public.profiles as lecturer
  join auth.users as auth_user on auth_user.id = lecturer.id
  where lecturer.role = 'lecturer'
    and lecturer.account_status in ('active', 'suspended')
    and (
      nullif(btrim(p_search), '') is null
      or lecturer.full_name ilike '%' || btrim(p_search) || '%'
      or coalesce(auth_user.email, '') ilike '%' || btrim(p_search) || '%'
      or coalesce(lecturer.admission_number, '') ilike '%' || btrim(p_search) || '%'
    )
  order by lecturer.full_name asc, lecturer.created_at desc;
end;
$$;

revoke all on function public.admin_list_lecturers(text) from public, anon;
grant execute on function public.admin_list_lecturers(text) to authenticated;
