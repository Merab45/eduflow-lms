-- Persistent academic records. These synthetic directory rows are not Auth users.
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  admission_number text not null unique,
  first_name text not null,
  last_name text not null,
  email text not null unique,
  phone text not null,
  gender text not null check (gender in ('Female', 'Male', 'Other', 'Prefer not to say')),
  course_enrolled text not null,
  department text not null,
  academic_year text not null,
  registration_date date not null,
  student_status text not null check (student_status in ('Active', 'Inactive', 'Graduated')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lecturers (
  id uuid primary key default gen_random_uuid(),
  lecturer_id text not null unique,
  first_name text not null,
  last_name text not null,
  email text not null unique,
  phone text not null,
  department text not null,
  subject_specialization text not null,
  employment_status text not null check (employment_status in ('Active', 'On leave', 'Inactive')),
  date_employed date not null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists students_status_department_idx
  on public.students (student_status, department);
create index if not exists students_course_idx
  on public.students (course_enrolled);
create index if not exists lecturers_status_department_idx
  on public.lecturers (employment_status, department);

alter table public.students enable row level security;
alter table public.lecturers enable row level security;
revoke all on table public.students from public, anon, authenticated;
revoke all on table public.lecturers from public, anon, authenticated;

-- The seed uses reserved .invalid emails and clearly synthetic contact numbers.
with catalogue as (
  select
    array[
      'Amani', 'Akinyi', 'Amara', 'Baraka', 'Brian', 'Chebet', 'Chirchir', 'Daniel',
      'Eliud', 'Faith', 'Hassan', 'Imani', 'Jabali', 'Kamau', 'Kendi', 'Kevin',
      'Linet', 'Malaika', 'Mercy', 'Mumbi', 'Naliaka', 'Njeri', 'Nyambura', 'Otieno',
      'Pendo', 'Peter', 'Ruth', 'Said', 'Samira', 'Wanjiku', 'Wekesa', 'Winnie',
      'Yusuf', 'Zawadi', 'Abdi', 'Adhiambo', 'Chepkemoi', 'Mwende', 'Naserian', 'Teresia'
    ]::text[] as first_names,
    array[
      'Achieng', 'Adhiambo', 'Barasa', 'Cheruiyot', 'Gathoni', 'Gitau', 'Hassan',
      'Juma', 'Kamau', 'Kariuki', 'Kimani', 'Kiptoo', 'Maina', 'Mbugua', 'Mumo',
      'Muriuki', 'Mutua', 'Njoroge', 'Ochieng', 'Odhiambo', 'Okello', 'Omondi',
      'Onyango', 'Wanjala', 'Waweru'
    ]::text[] as surnames,
    array[
      'Diploma in Information Technology', 'Certificate in Business Management',
      'Diploma in Electrical Engineering', 'Certificate in Hospitality Operations',
      'Diploma in Civil Engineering', 'Certificate in Applied Science',
      'Diploma in Agriculture', 'Certificate in Computer Systems'
    ]::text[] as courses,
    array[
      'Information and Communication Technology', 'Business Studies',
      'Electrical and Electronic Engineering', 'Hospitality and Tourism',
      'Building and Civil Engineering', 'Applied Sciences',
      'Agriculture and Environmental Studies', 'Information and Communication Technology'
    ]::text[] as departments
), generated as (
  select
    n,
    catalogue.first_names[((n - 1) % cardinality(catalogue.first_names)) + 1] as first_name,
    catalogue.surnames[(((n - 1) / cardinality(catalogue.first_names)) + 1)] as last_name,
    catalogue.courses[((n - 1) % cardinality(catalogue.courses)) + 1] as course_name,
    catalogue.departments[((n - 1) % cardinality(catalogue.departments)) + 1] as department_name
  from generate_series(1, 200) as series(n)
  cross join catalogue
)
insert into public.students (
  admission_number, first_name, last_name, email, phone, gender,
  course_enrolled, department, academic_year, registration_date,
  student_status, is_demo
)
select
  'DEMO/EDU/2026/' || lpad(n::text, 3, '0'),
  first_name,
  last_name,
  'student' || lpad(n::text, 4, '0') || '@students.eduflow.invalid',
  '+254000' || lpad(n::text, 6, '0'),
  (array['Female', 'Male', 'Female', 'Male', 'Prefer not to say']::text[])[((n - 1) % 5) + 1],
  course_name,
  department_name,
  'Year ' || (((n - 1) % 3) + 1)::text,
  date '2024-01-01' + ((n * 3) % 1050),
  case when n % 10 = 0 then 'Graduated' when n % 8 = 0 then 'Inactive' else 'Active' end,
  true
from generated
on conflict (admission_number) do nothing;

with catalogue as (
  select
    array[
      'Miriam', 'Joseph', 'Beatrice', 'David', 'Grace', 'Samuel', 'Esther', 'Patrick',
      'Lucy', 'Michael', 'Janet', 'George', 'Lydia', 'Francis', 'Hellen', 'Peter',
      'Rose', 'Martin', 'Caroline', 'James'
    ]::text[] as first_names,
    array[
      'Wanjala', 'Mwangi', 'Naliaka', 'Omondi', 'Cherono', 'Kiptoo', 'Atieno',
      'Mutiso', 'Njoroge', 'Muthoni', 'Ochieng', 'Kariuki', 'Wambui', 'Barasa',
      'Nyambura', 'Maina', 'Chebet', 'Kamau', 'Adhiambo', 'Mbugua'
    ]::text[] as surnames,
    array[
      'Information and Communication Technology', 'Business Studies',
      'Electrical and Electronic Engineering', 'Hospitality and Tourism',
      'Building and Civil Engineering', 'Applied Sciences',
      'Agriculture and Environmental Studies'
    ]::text[] as departments,
    array[
      'Software Engineering', 'Accounting and Finance', 'Renewable Energy Systems',
      'Culinary Arts', 'Structural Engineering', 'Analytical Chemistry',
      'Crop Science', 'Networking and Cybersecurity'
    ]::text[] as specializations
), generated as (
  select
    n,
    catalogue.first_names[n] as first_name,
    catalogue.surnames[n] as last_name,
    catalogue.departments[((n - 1) % cardinality(catalogue.departments)) + 1] as department_name,
    catalogue.specializations[((n - 1) % cardinality(catalogue.specializations)) + 1] as specialization
  from generate_series(1, 20) as series(n)
  cross join catalogue
)
insert into public.lecturers (
  lecturer_id, first_name, last_name, email, phone, department,
  subject_specialization, employment_status, date_employed, is_demo
)
select
  'DEMO-LECT-' || lpad(n::text, 4, '0'),
  first_name,
  last_name,
  'lecturer' || lpad(n::text, 4, '0') || '@staff.eduflow.invalid',
  '+254001' || lpad(n::text, 6, '0'),
  department_name,
  specialization,
  case when n % 9 = 0 then 'On leave' when n % 13 = 0 then 'Inactive' else 'Active' end,
  date '2018-01-01' + (n * 97),
  true
from generated
on conflict (lecturer_id) do nothing;

create or replace function public.admin_require_verified_admin()
returns void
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
end;
$$;
revoke all on function public.admin_require_verified_admin() from public, anon, authenticated;

-- Replace the legacy profile/demo directory RPC with the structured table RPC.
drop function if exists public.admin_list_students(text);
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
    select s.*
    from public.students s
    where (nullif(btrim(p_search), '') is null or concat_ws(' ', s.first_name, s.last_name, s.admission_number, s.email, s.course_enrolled, s.department) ilike '%' || btrim(p_search) || '%')
      and (nullif(btrim(p_status), '') is null or s.student_status = p_status)
      and (nullif(btrim(p_department), '') is null or s.department = p_department)
      and (nullif(btrim(p_course), '') is null or s.course_enrolled = p_course)
  )
  select f.id, f.admission_number, f.first_name, f.last_name, f.email, f.phone,
    f.gender, f.course_enrolled, f.department, f.academic_year,
    f.registration_date, f.student_status, f.is_demo, count(*) over ()
  from filtered f
  order by f.last_name, f.first_name, f.admission_number
  limit greatest(1, least(coalesce(p_page_size, 25), 100))
  offset greatest(0, coalesce(p_page_offset, 0));
end;
$$;

create or replace function public.admin_save_student(
  p_student_id uuid,
  p_admission_number text,
  p_first_name text,
  p_last_name text,
  p_email text,
  p_phone text,
  p_gender text,
  p_course_enrolled text,
  p_department text,
  p_academic_year text,
  p_registration_date date,
  p_student_status text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform public.admin_require_verified_admin();
  if nullif(btrim(p_admission_number), '') is null
    or nullif(btrim(p_first_name), '') is null
    or nullif(btrim(p_last_name), '') is null
    or nullif(btrim(p_email), '') is null
    or nullif(btrim(p_course_enrolled), '') is null
    or nullif(btrim(p_department), '') is null
    or p_registration_date is null
    or p_student_status not in ('Active', 'Inactive', 'Graduated') then
    raise exception 'Required student fields are missing or invalid.' using errcode = '22023';
  end if;
  if p_student_id is null then
    insert into public.students (
      admission_number, first_name, last_name, email, phone, gender,
      course_enrolled, department, academic_year, registration_date, student_status
    ) values (
      btrim(p_admission_number), btrim(p_first_name), btrim(p_last_name), lower(btrim(p_email)),
      btrim(p_phone), p_gender, btrim(p_course_enrolled), btrim(p_department),
      btrim(p_academic_year), p_registration_date, p_student_status
    ) returning id into v_id;
  else
    update public.students set
      admission_number = btrim(p_admission_number), first_name = btrim(p_first_name),
      last_name = btrim(p_last_name), email = lower(btrim(p_email)), phone = btrim(p_phone),
      gender = p_gender, course_enrolled = btrim(p_course_enrolled), department = btrim(p_department),
      academic_year = btrim(p_academic_year), registration_date = p_registration_date,
      student_status = p_student_status, updated_at = now()
    where id = p_student_id returning id into v_id;
    if v_id is null then raise exception 'Student record not found.' using errcode = 'P0002'; end if;
  end if;
  return v_id;
end;
$$;

create or replace function public.admin_delete_student(p_student_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.admin_require_verified_admin();
  delete from public.students where id = p_student_id;
  if not found then raise exception 'Student record not found.' using errcode = 'P0002'; end if;
end;
$$;

drop function if exists public.admin_list_lecturers(text);
create function public.admin_list_lecturers(
  p_search text default null,
  p_status text default null,
  p_department text default null,
  p_page_size integer default 25,
  p_page_offset integer default 0
)
returns table (
  lecturer_record_id uuid,
  lecturer_id text,
  first_name text,
  last_name text,
  email text,
  phone text,
  department text,
  subject_specialization text,
  employment_status text,
  date_employed date,
  is_demo boolean,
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
    select l.* from public.lecturers l
    where (nullif(btrim(p_search), '') is null or concat_ws(' ', l.first_name, l.last_name, l.lecturer_id, l.email, l.subject_specialization, l.department) ilike '%' || btrim(p_search) || '%')
      and (nullif(btrim(p_status), '') is null or l.employment_status = p_status)
      and (nullif(btrim(p_department), '') is null or l.department = p_department)
  )
  select f.id, f.lecturer_id, f.first_name, f.last_name, f.email, f.phone,
    f.department, f.subject_specialization, f.employment_status, f.date_employed,
    f.is_demo, count(*) over ()
  from filtered f
  order by f.last_name, f.first_name, f.lecturer_id
  limit greatest(1, least(coalesce(p_page_size, 25), 100))
  offset greatest(0, coalesce(p_page_offset, 0));
end;
$$;

create or replace function public.admin_save_lecturer(
  p_lecturer_record_id uuid,
  p_lecturer_id text,
  p_first_name text,
  p_last_name text,
  p_email text,
  p_phone text,
  p_department text,
  p_subject_specialization text,
  p_employment_status text,
  p_date_employed date
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform public.admin_require_verified_admin();
  if nullif(btrim(p_lecturer_id), '') is null
    or nullif(btrim(p_first_name), '') is null
    or nullif(btrim(p_last_name), '') is null
    or nullif(btrim(p_email), '') is null
    or nullif(btrim(p_department), '') is null
    or nullif(btrim(p_subject_specialization), '') is null
    or p_date_employed is null
    or p_employment_status not in ('Active', 'On leave', 'Inactive') then
    raise exception 'Required lecturer fields are missing or invalid.' using errcode = '22023';
  end if;
  if p_lecturer_record_id is null then
    insert into public.lecturers (
      lecturer_id, first_name, last_name, email, phone, department,
      subject_specialization, employment_status, date_employed
    ) values (
      btrim(p_lecturer_id), btrim(p_first_name), btrim(p_last_name), lower(btrim(p_email)),
      btrim(p_phone), btrim(p_department), btrim(p_subject_specialization),
      p_employment_status, p_date_employed
    ) returning id into v_id;
  else
    update public.lecturers set
      lecturer_id = btrim(p_lecturer_id), first_name = btrim(p_first_name),
      last_name = btrim(p_last_name), email = lower(btrim(p_email)), phone = btrim(p_phone),
      department = btrim(p_department), subject_specialization = btrim(p_subject_specialization),
      employment_status = p_employment_status, date_employed = p_date_employed,
      updated_at = now()
    where id = p_lecturer_record_id returning id into v_id;
    if v_id is null then raise exception 'Lecturer record not found.' using errcode = 'P0002'; end if;
  end if;
  return v_id;
end;
$$;

create or replace function public.admin_delete_lecturer(p_lecturer_record_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.admin_require_verified_admin();
  delete from public.lecturers where id = p_lecturer_record_id;
  if not found then raise exception 'Lecturer record not found.' using errcode = 'P0002'; end if;
end;
$$;

create or replace function public.admin_record_filter_options()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_departments jsonb;
  v_courses jsonb;
  v_lecturer_departments jsonb;
begin
  perform public.admin_require_verified_admin();
  select coalesce(jsonb_agg(d.department order by d.department), '[]'::jsonb)
    into v_departments from (select distinct department from public.students) d;
  select coalesce(jsonb_agg(c.course_enrolled order by c.course_enrolled), '[]'::jsonb)
    into v_courses from (select distinct course_enrolled from public.students) c;
  select coalesce(jsonb_agg(d.department order by d.department), '[]'::jsonb)
    into v_lecturer_departments from (select distinct department from public.lecturers) d;
  return jsonb_build_object(
    'student_departments', v_departments,
    'student_courses', v_courses,
    'lecturer_departments', v_lecturer_departments
  );
end;
$$;

-- Counts reflect persistent academic records and existing course/department tables.
create or replace function public.admin_get_overview()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_students bigint;
  v_lecturers bigint;
  v_courses bigint;
  v_departments bigint;
  v_pending_students bigint;
  v_pending_lecturers bigint;
  v_recent_activity jsonb;
begin
  perform public.admin_require_verified_admin();
  select count(*) into v_students from public.students;
  select count(*) into v_lecturers from public.lecturers;
  select count(*) into v_courses from public.courses;
  select count(*) into v_departments from public.departments;
  select
    count(*) filter (where role = 'student' and account_status = 'pending'),
    count(*) filter (where role = 'lecturer_pending' and account_status = 'pending')
  into v_pending_students, v_pending_lecturers
  from public.profiles;

  select coalesce(jsonb_agg(jsonb_build_object(
    'user_id', a.user_id,
    'full_name', a.full_name,
    'role', a.role,
    'action', a.action,
    'reviewed_at', a.reviewed_at,
    'reviewed_by_name', coalesce(nullif(r.full_name, ''), 'Institution administrator')
  ) order by a.reviewed_at desc), '[]'::jsonb)
  into v_recent_activity
  from (
    select p.id as user_id, p.full_name, p.role,
      case when p.rejected_at is not null then 'rejected' else 'approved' end as action,
      coalesce(p.rejected_at, p.approved_at) as reviewed_at,
      coalesce(p.rejected_by, p.approved_by) as reviewer_id
    from public.profiles p
    where p.approved_at is not null or p.rejected_at is not null
    order by coalesce(p.rejected_at, p.approved_at) desc
    limit 8
  ) a
  left join public.profiles r on r.id = a.reviewer_id;

  return jsonb_build_object(
    'total_students', v_students,
    'total_lecturers', v_lecturers,
    'total_courses', v_courses,
    'total_departments', v_departments,
    'course_data_available', true,
    'department_data_available', true,
    'pending_student_approvals', v_pending_students,
    'pending_lecturer_approvals', v_pending_lecturers,
    'recent_activity', v_recent_activity
  );
end;
$$;

revoke all on function public.admin_list_students(text,text,text,text,integer,integer) from public, anon;
revoke all on function public.admin_save_student(uuid,text,text,text,text,text,text,text,text,text,date,text) from public, anon;
revoke all on function public.admin_delete_student(uuid) from public, anon;
revoke all on function public.admin_list_lecturers(text,text,text,integer,integer) from public, anon;
revoke all on function public.admin_save_lecturer(uuid,text,text,text,text,text,text,text,text,date) from public, anon;
revoke all on function public.admin_delete_lecturer(uuid) from public, anon;
revoke all on function public.admin_record_filter_options() from public, anon;
revoke all on function public.admin_get_overview() from public, anon;

grant execute on function public.admin_list_students(text,text,text,text,integer,integer) to authenticated;
grant execute on function public.admin_save_student(uuid,text,text,text,text,text,text,text,text,text,date,text) to authenticated;
grant execute on function public.admin_delete_student(uuid) to authenticated;
grant execute on function public.admin_list_lecturers(text,text,text,integer,integer) to authenticated;
grant execute on function public.admin_save_lecturer(uuid,text,text,text,text,text,text,text,text,date) to authenticated;
grant execute on function public.admin_delete_lecturer(uuid) to authenticated;
grant execute on function public.admin_record_filter_options() to authenticated;
grant execute on function public.admin_get_overview() to authenticated;
