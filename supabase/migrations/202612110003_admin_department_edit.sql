-- Allow a verified administrator to rename a department and keep existing
-- text-based academic directory references consistent in one transaction.
create or replace function public.admin_update_department(
  p_department_id uuid,
  p_name text,
  p_code text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_admin_id uuid := auth.uid();
  v_previous_name text;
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

  select d.name into v_previous_name
  from public.departments d
  where d.id = p_department_id
  for update;

  if v_previous_name is null then
    raise exception 'Department record not found.' using errcode = 'P0002';
  end if;

  update public.departments
  set name = btrim(p_name), code = nullif(btrim(p_code), '')
  where id = p_department_id
  returning id into v_department_id;

  if v_previous_name <> btrim(p_name) then
    update public.students set department = btrim(p_name) where department = v_previous_name;
    update public.lecturers set department = btrim(p_name) where department = v_previous_name;
    update public.courses set department = btrim(p_name) where department = v_previous_name;
  end if;

  return v_department_id;
end;
$$;

revoke all on function public.admin_update_department(uuid, text, text) from public, anon;
grant execute on function public.admin_update_department(uuid, text, text) to authenticated;
