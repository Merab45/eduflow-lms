-- Extend the existing catalogue without replacing or publishing imported records.
-- Source: The Siaya National Polytechnic, 2026 modularised programme catalogue.
create table if not exists public.catalogue_departments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  source_institution text not null,
  verification_status text not null default 'pending'
    check (verification_status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  unique (source_institution, name)
);

alter table public.courses
  add column if not exists catalogue_department_id uuid
    references public.catalogue_departments(id) on delete set null,
  add column if not exists examining_body text,
  add column if not exists study_mode text,
  add column if not exists intake text,
  add column if not exists source_institution text,
  add column if not exists source_url text,
  add column if not exists verification_status text not null default 'approved',
  add column if not exists source_course_key text,
  add column if not exists added_at timestamptz not null default now(),
  add column if not exists verified_at timestamptz,
  add column if not exists verified_by uuid references auth.users(id) on delete set null;

alter table public.courses drop constraint if exists courses_course_code_key;
alter table public.courses drop constraint if exists courses_verification_status_check;
alter table public.courses add constraint courses_verification_status_check
  check (verification_status in ('pending', 'approved', 'rejected'));

create unique index if not exists courses_local_code_unique_idx
  on public.courses (course_code)
  where source_course_key is null and course_code is not null;
create unique index if not exists courses_source_key_unique_idx
  on public.courses (source_course_key)
  where source_course_key is not null;
create index if not exists courses_department_level_status_idx
  on public.courses (department, level, verification_status, published);

comment on column public.courses.source_institution is
  'Institution that published an imported catalogue record; does not imply this college offers the course.';
comment on column public.courses.verification_status is
  'Imported catalogue records remain pending until an administrator confirms the college offers them.';
comment on column public.courses.source_course_key is
  'Stable source-and-course key used for safe, repeatable imports.';

alter table public.catalogue_departments enable row level security;
revoke all on public.catalogue_departments from public, anon, authenticated;

drop policy if exists "Published courses are visible publicly" on public.courses;
create policy "Approved published courses are visible publicly"
  on public.courses for select to anon, authenticated
  using (published = true and verification_status = 'approved');

insert into public.catalogue_departments (name, source_institution)
values
  ('Agriculture & Environmental Studies', 'The Siaya National Polytechnic'),
  ('Applied Science', 'The Siaya National Polytechnic'),
  ('Building & Civil Engineering', 'The Siaya National Polytechnic'),
  ('Business & Entrepreneurship', 'The Siaya National Polytechnic'),
  ('Computing & Informatics', 'The Siaya National Polytechnic'),
  ('Electrical & Electronics Engineering', 'The Siaya National Polytechnic'),
  ('Fashion Design & Cosmetology', 'The Siaya National Polytechnic'),
  ('Health Science', 'The Siaya National Polytechnic'),
  ('Hospitality & Tourism', 'The Siaya National Polytechnic'),
  ('Liberal Studies', 'The Siaya National Polytechnic'),
  ('Mechanical & Automotive Engineering', 'The Siaya National Polytechnic')
on conflict (source_institution, name) do nothing;

-- Raw facts below come from the official 2026 PDF. Unprovided study modes and
-- descriptions intentionally remain NULL. 2026 intake months are printed in
-- the catalogue as Jan/May/September.
with source_courses(course_code, name, department, level, entry_requirements, duration, examining_body) as (
  values
    ('HOR3','Horticulture','Agriculture & Environmental Studies','Level 3','Below KCSE','3 months','CDACC'),
    ('PKP3','Poultry Kienyeji Production','Agriculture & Environmental Studies','Level 3','Below KCSE','3 months','CDACC'),
    ('SMG3','Soil Management','Agriculture & Environmental Studies','Level 3','Below KCSE','3 months','CDACC'),
    ('AGE4','General Agriculture','Agriculture & Environmental Studies','Level 4','KCSE E & D-','6 months','TSNP'),
    ('BEE3','Bee Product Processing','Agriculture & Environmental Studies','Level 3','Below KCSE','3 months','CDACC'),
    ('BEE4','Bee Product Processing','Agriculture & Environmental Studies','Level 4','KCSE E & D-','6 months','CDACC'),
    ('HOR4','Horticulture','Agriculture & Environmental Studies','Level 4','KCSE E & D-','6 months','CDACC'),
    ('POP4','Poultry Production/Management','Agriculture & Environmental Studies','Level 4','KCSE E & D-','6 months','CDACC'),
    ('POL4','Poultry Layer/Broiler Production','Agriculture & Environmental Studies','Level 4','KCSE E & D-','6 months','CDACC'),
    ('SMG4','Soil Management','Agriculture & Environmental Studies','Level 4','KCSE E & D-','6 months','CDACC'),
    ('AGE5','Agricultural Extension','Agriculture & Environmental Studies','Level 5','KCSE D & D+','12 months','TSNP'),
    ('AGP5','Agripreneurship','Agriculture & Environmental Studies','Level 5','KCSE D & D+','12 months','TSNP/CDACC'),
    ('APT5','Animal Production','Agriculture & Environmental Studies','Level 5','KCSE D & D+','12 months','TSNP'),
    ('AQU5','Aquaculture Technology','Agriculture & Environmental Studies','Level 5','KCSE D & D+','12 months','TSNP/CDACC'),
    ('ENV5','Environmental Technology','Agriculture & Environmental Studies','Level 5','KCSE D & D+','12 months','TSNP'),
    ('HOR5','Horticulture Production/Technology','Agriculture & Environmental Studies','Level 5','KCSE D & D+','12 months','TSNP/CDACC'),
    ('SAR5','Sustainable Agriculture & Rural Devt.','Agriculture & Environmental Studies','Level 5','KCSE D & D+','12 months','CDACC'),
    ('SMG5','Soil Management','Agriculture & Environmental Studies','Level 5','KCSE D & D+','12 months','CDACC'),
    ('AGE6','Agricultural Extension','Agriculture & Environmental Studies','Level 6','KCSE C- & above','18 months','TSNP/CDACC'),
    ('AGP6','Agripreneurship','Agriculture & Environmental Studies','Level 6','KCSE C- & above','18 months','TSNP/CDACC'),
    ('APT6','Animal Production','Agriculture & Environmental Studies','Level 6','KCSE C- & above','18 months','TSNP'),
    ('ENV6','Environmental Science/ Technology','Agriculture & Environmental Studies','Level 6','KCSE C- & above','18 months','TSNP/CDACC'),
    ('APB6','Applied Biology','Applied Science','Level 6','KCSE C- & above','18 months','CDACC'),
    ('APST6','Applied Statistics','Applied Science','Level 6','KCSE C- & above','18 months','TSNP'),
    ('SLT5','Science Laboratory Technology','Applied Science','Level 5','KCSE D & D+','12 months','CDACC'),
    ('SLT6','Science Laboratory Technology','Applied Science','Level 6','KCSE C- & above','18 months','CDACC'),
    ('ACH6','Analytical Chemistry','Applied Science','Level 6','KCSE C- & above','18 months','TSNP'),
    ('APB5','Applied Biology','Applied Science','Level 5','KCSE D & D+','12 months','CDACC'),
    ('CVL6','Civil Engineering','Building & Civil Engineering','Level 6','KCSE C- & above','18 months','CDACC'),
    ('ARC6','Architecture','Building & Civil Engineering','Level 6','KCSE C- & above','18 months','TSNP'),
    ('LSV5','Land Survey','Building & Civil Engineering','Level 5','KCSE D & D+','12 months','TSNP/CDACC'),
    ('LSV6','Land Survey','Building & Civil Engineering','Level 6','KCSE C- & above','18 months','TSNP/CDACC'),
    ('PLB4','Plumbing','Building & Civil Engineering','Level 4','KCSE E & D-','6 months','CDACC'),
    ('PLB5','Plumbing','Building & Civil Engineering','Level 5','KCSE D & D+','12 months','CDACC'),
    ('TIL3','Tiling','Building & Civil Engineering','Level 3','Below KCSE','3 months','TSNP'),
    ('CAR3','Carpentry','Building & Civil Engineering','Level 3','Below KCSE','3 months','TSNP'),
    ('CAR4','Carpentry','Building & Civil Engineering','Level 4','KCSE E & D-','6 months','TSNP'),
    ('MAS3','Masonry','Building & Civil Engineering','Level 3','Below KCSE','3 months','TSNP'),
    ('MAS4','Masonry','Building & Civil Engineering','Level 4','KCSE E & D-','6 months','CDACC'),
    ('BLD6','Building Technology','Building & Civil Engineering','Level 6','KCSE C- & above','18 months','CDACC'),
    ('BLD3','Building Technology','Building & Civil Engineering','Level 3','Below KCSE','3 months','CDACC'),
    ('ACC6','Accountancy','Business & Entrepreneurship','Level 6','KCSE C- & above','18 months','TSNP/CDACC'),
    ('BFI6','Banking & Finance','Business & Entrepreneurship','Level 6','KCSE C- & above','18 months','CDACC'),
    ('COOP6','Cooperative Management','Business & Entrepreneurship','Level 6','KCSE C- & above','18 months','TSNP/CDACC'),
    ('COOP5','Cooperative Management','Business & Entrepreneurship','Level 5','KCSE D & D+','12 months','TSNP'),
    ('CRM6','Credit Management','Business & Entrepreneurship','Level 6','KCSE C- & above','18 months','TSNP/CDACC'),
    ('CRM5','Credit Management','Business & Entrepreneurship','Level 5','KCSE D & D+','12 months','TSNP'),
    ('PRM5','Project Management','Business & Entrepreneurship','Level 5','KCSE D & D+','12 months','TSNP'),
    ('BUM6','Business Management','Business & Entrepreneurship','Level 6','KCSE C- & above','18 months','TSNP'),
    ('BUM5','Business Management','Business & Entrepreneurship','Level 5','KCSE D & D+','12 months','TSNP'),
    ('HRM6','Human Resource Management','Business & Entrepreneurship','Level 6','KCSE C- & above','18 months','TSNP/CDACC'),
    ('HRM5','Human Resource Management','Business & Entrepreneurship','Level 5','KCSE D & D+','12 months','TSNP'),
    ('SCM6','Supply Chain Management','Business & Entrepreneurship','Level 6','KCSE C- & above','18 months','TSNP/CDACC'),
    ('SCM5','Supply Chain Management','Business & Entrepreneurship','Level 5','KCSE D & D+','12 months','TSNP'),
    ('MKT5','Marketing Management','Business & Entrepreneurship','Level 5','KCSE D & D+','12 months','TSNP'),
    ('MKT6','Marketing Management','Business & Entrepreneurship','Level 6','KCSE C- & above','18 months','TSNP'),
    ('OAD6','Office Administration','Business & Entrepreneurship','Level 6','KCSE C- & above','18 months','TSNP/CDACC'),
    ('OAD5','Office Administration','Business & Entrepreneurship','Level 5','KCSE D & D+','12 months','TSNP/CDACC'),
    ('STK4','Store Keeping','Business & Entrepreneurship','Level 4','KCSE E & D-','6 months','TSNP'),
    ('OAS4','Office Assistant','Business & Entrepreneurship','Level 4','KCSE E & D-','6 months','TSNP'),
    ('PRCM6','Procurement Management','Business & Entrepreneurship','Level 6','KCSE C- & above','18 months','TSNP'),
    ('ATD','Accounting Technician','Business & Entrepreneurship','Diploma','KCSE C- & above','18 months','KASNEB'),
    ('CPA','Certified Public Accountant','Business & Entrepreneurship','All Levels','KCSE C+ & above/ATD','Open','KASNEB'),
    ('CAMS','Certificate Accounting & Management Skills','Business & Entrepreneurship','Certificate','KCSE D & D+','12 months','KASNEB'),
    ('CS6','Computer Science','Computing & Informatics','Level 6','KCSE C- & above','18 months','CDACC'),
    ('RAM5','Records & Archives Management','Computing & Informatics','Level 5','KCSE D & D+','12 months','CDACC'),
    ('RAM6','Records & Archives Management','Computing & Informatics','Level 6','KCSE C- & above','18 months','CDACC'),
    ('ICT4','ICT Operations','Computing & Informatics','Level 4','KCSE E & D-','6 months','TSNP'),
    ('ICT5','ICT Technician','Computing & Informatics','Level 5','KCSE D & D+','12 months','TSNP/CDACC'),
    ('ICT6','ICT Technician','Computing & Informatics','Level 6','KCSE C- & above','18 months','CDACC'),
    ('LIS5','Library & Information Science','Computing & Informatics','Level 5','KCSE D & D+','12 months','TSNP'),
    ('NST5','Network System Technology','Computing & Informatics','Level 5','KCSE D & D+','12 months','TSNP'),
    ('SDT6','Software Development','Computing & Informatics','Level 6','KCSE C- & above','18 months','TSNP'),
    ('COMP','Computer Literacy (Basic Computer Packages)','Computing & Informatics','Open','Open','3 months','TSNP'),
    ('CRM','Computer Repair & Maintenance','Computing & Informatics','Open','Open','6 months','TSNP'),
    ('EIT4','Electrical Installation Technology','Electrical & Electronics Engineering','Level 4','KCSE E & D-','6 months','CDACC'),
    ('EET5','Electrical Engineering Technology','Electrical & Electronics Engineering','Level 5','KCSE D & D+','12 months','CDACC'),
    ('EET6','Electrical Engineering Technology','Electrical & Electronics Engineering','Level 6','KCSE C- & above','18 months','CDACC'),
    ('ETO5','Electrical Technician Operator','Electrical & Electronics Engineering','Level 5','KCSE D & D+','12 months','CDACC'),
    ('EEP6','Electrical Engineering (Power Option)','Electrical & Electronics Engineering','Level 6','KCSE C- & above','18 months','CDACC'),
    ('INS6','Instrumentation and Control Tech','Electrical & Electronics Engineering','Level 6','KCSE C- & above','18 months','CDACC'),
    ('IAR4','Industrial Automation & Robotics','Electrical & Electronics Engineering','Level 4','KCSE E & D-','6 months','TSNP'),
    ('SPV3','Solar PV System installation','Electrical & Electronics Engineering','Level 3','Below KCSE','3 months','TSNP'),
    ('SPV4','Solar PV System installation','Electrical & Electronics Engineering','Level 4','KCSE E & D-','6 months','TSNP'),
    ('SPV5','Solar PV System installation','Electrical & Electronics Engineering','Level 5','KCSE D & D+','12 months','TSNP'),
    ('TELE6','Telecommunication Eng','Electrical & Electronics Engineering','Level 6','KCSE C- & above','18 months','CDACC'),
    ('EWG','Electrical Wireman','Electrical & Electronics Engineering','Grade Test','Open','6 months','NITA'),
    ('COS3','Cosmetology','Fashion Design & Cosmetology','Level 3','Below KCSE','3 months','NITA'),
    ('COS4','Cosmetology (Beauty & Hairdressing)','Fashion Design & Cosmetology','Level 4','KCSE E & D-','6 months','TSNP/CDACC'),
    ('COS5','Cosmetology (Beauty & Hairdressing)','Fashion Design & Cosmetology','Level 5','KCSE D & D+','12 months','CDACC'),
    ('COS3','Cosmetology (Beauty & Hairdressing)','Fashion Design & Cosmetology','Level 3','Below KCSE','3 months','TSNP'),
    ('FAS3','Fashion Design','Fashion Design & Cosmetology','Level 3','Below KCSE','3 months','TSNP'),
    ('FAS4','Fashion Design','Fashion Design & Cosmetology','Level 4','KCSE E & D-','6 months','CDACC'),
    ('FAS5','Fashion Design','Fashion Design & Cosmetology','Level 5','KCSE D & D+','12 months','CDACC'),
    ('FAS6','Fashion Design Management','Fashion Design & Cosmetology','Level 6','KCSE C- & above','18 months','CDACC'),
    ('TAG','Tailoring','Fashion Design & Cosmetology','Grade Test','Open','6 months','NITA'),
    ('DMG','Dress Making','Fashion Design & Cosmetology','Grade Test','Open','6 months','NITA'),
    ('GMG','Garment Making','Fashion Design & Cosmetology','Grade Test','Open','6 months','NITA'),
    ('BTHG','Beauty Therapy','Fashion Design & Cosmetology','Grade Test','Open','6 months','NITA'),
    ('HRG','Hair Dressing','Fashion Design & Cosmetology','Grade Test','Open','6 months','NITA'),
    ('ND6','Nutrition & Dietetics','Health Science','Level 6','KCSE C- & above','18 months','CDACC'),
    ('ND5','Nutrition & Dietetics','Health Science','Level 5','KCSE D & D+','12 months','CDACC'),
    ('CHA6','Community Health Assistant','Health Science','Level 6','KCSE C- & above','18 months','TSNP'),
    ('CHA5','Community Health Assistant','Health Science','Level 5','KCSE D & D+','12 months','TSNP'),
    ('HRIM6','Health Records & Information Mgt','Health Science','Level 6','KCSE C (plain)','18 months','CDACC'),
    ('HRIM5','Health Records & Information Mgt','Health Science','Level 5','KCSE C- (minus)','12 months','CDACC'),
    ('ACO4','Accommodation Operation','Hospitality & Tourism','Level 4','KCSE E & D-','6 months','TSNP'),
    ('CAT5','Catering & Accommodation','Hospitality & Tourism','Level 5','KCSE D & D+','12 months','TSNP'),
    ('CAT6','Catering & Accommodation','Hospitality & Tourism','Level 6','KCSE C- & above','18 months','TSNP'),
    ('BT3','Baking Technology','Hospitality & Tourism','Level 3','Below KCSE','3 months','CDACC'),
    ('BT4','Baking Technology','Hospitality & Tourism','Level 4','KCSE E & D-','6 months','CDACC'),
    ('BT5','Baking Technology','Hospitality & Tourism','Level 5','KCSE D & D+','12 months','CDACC'),
    ('HK5','House Keeping & Accomodation','Hospitality & Tourism','Level 5','KCSE D & D+','12 months','CDACC'),
    ('HK6','House Keeping & Accomodation','Hospitality & Tourism','Level 6','KCSE C- & above','18 months','CDACC'),
    ('FBS3','Food & Beverage Service','Hospitality & Tourism','Level 3','Below KCSE','3 months','TSNP'),
    ('FBS4','Food & Beverage Service','Hospitality & Tourism','Level 4','KCSE E & D-','6 months','CDACC'),
    ('FBO5','Food & Beverage Operations','Hospitality & Tourism','Level 5','KCSE D & D+','12 months','CDACC'),
    ('FBM6','Food & Beverage Management','Hospitality & Tourism','Level 6','KCSE C- & above','18 months','CDACC'),
    ('FB3','Food Production','Hospitality & Tourism','Level 3','Below KCSE','3 months','TSNP'),
    ('FB4','Food Production','Hospitality & Tourism','Level 4','KCSE E & D-','6 months','CDACC'),
    ('MIX3','Mixology','Hospitality & Tourism','Level 3','Below KCSE','3 months','TSNP'),
    ('TTM6','Tour & Travel Manager','Hospitality & Tourism','Level 6','KCSE C- & above','18 months','TSNP'),
    ('TTO5','Tour & Travel Operator','Hospitality & Tourism','Level 5','KCSE D & D+','12 months','TSNP'),
    ('TGO5','Tour Guide Operator','Hospitality & Tourism','Level 5','KCSE D & D+','12 months','TSNP'),
    ('CPR5','Child Protection','Liberal Studies','Level 5','KCSE D & D+','12 months','TSNP'),
    ('CPR6','Child Protection','Liberal Studies','Level 6','KCSE C- & above','18 months','TSNP'),
    ('CSL5','Counseling','Liberal Studies','Level 5','KCSE D & D+','12 months','TSNP'),
    ('CSL5','Counseling','Liberal Studies','Level 6','KCSE C- & above','18 months','TSNP/CDACC'),
    ('SWK5','Social Work & Community Devt.','Liberal Studies','Level 5','KCSE D & D+','12 months','TSNP/CDACC'),
    ('SWK6','Social Work & Community Devt.','Liberal Studies','Level 6','KCSE C- & above','18 months','TSNP/CDACC'),
    ('AUB3','Autobody','Mechanical & Automotive Engineering','Level 3','Below KCSE','3 months','NITA'),
    ('AUB4','Autobody','Mechanical & Automotive Engineering','Level 4','KCSE E & D-','6 months','CDACC'),
    ('MVM3','Motor Vehicle Mechanics','Mechanical & Automotive Engineering','Level 3','Below KCSE','3 months','TSNP'),
    ('AUT5','Automotive Technician','Mechanical & Automotive Engineering','Level 5','KCSE D & D+','12 months','CDACC'),
    ('AUT6','Automotive Technician','Mechanical & Automotive Engineering','Level 6','KCSE C- & above','18 months','CDACC'),
    ('MVE3','Motor Vehicle Electrician','Mechanical & Automotive Engineering','Level 3','Below KCSE','3 months','TSNP/NITA'),
    ('MVE4','Motor Vehicle Electrician','Mechanical & Automotive Engineering','Level 4','KCSE E & D-','6 months','CDACC'),
    ('MPT5','Mechanical Plant Technology','Mechanical & Automotive Engineering','Level 5','KCSE D & D+','12 months','TSNP'),
    ('MPE6','Mechanical Plant Engineering','Mechanical & Automotive Engineering','Level 6','KCSE C- & above','18 months','CDACC'),
    ('ARCG','Arc Welding','Mechanical & Automotive Engineering','Grade Test','Below KCSE','3 months','NITA'),
    ('WEL4','Welding & Fabrication','Mechanical & Automotive Engineering','Level 4','KCSE E & D-','6 months','CDACC'),
    ('WEL5','Welding & Fabrication','Mechanical & Automotive Engineering','Level 5','KCSE D & D+','12 months','CDACC'),
    ('GASG','Gas Welding','Mechanical & Automotive Engineering','Grade Test','Open','6 months','NITA'),
    ('DRVA','Driving School Class A','Mechanical & Automotive Engineering','Open','Open','5 weeks','NTSA'),
    ('DRVB','Driving School Class B','Mechanical & Automotive Engineering','Open','Open','5 weeks','NTSA'),
    ('DRVC','Driving School Class C1','Mechanical & Automotive Engineering','Open','Open','5 weeks','NTSA'),
    ('REF','Driving School Refresher Course','Mechanical & Automotive Engineering','Open','Open','5 weeks','NTSA')
), mapped as (
  select s.*, d.id as department_id
  from source_courses s
  join public.catalogue_departments d
    on d.name = s.department
   and d.source_institution = 'The Siaya National Polytechnic'
)
insert into public.courses (
  course_code, name, department, level, entry_requirements, duration,
  examining_body, study_mode, intake, description, source_institution,
  source_url, verification_status, published, source_course_key,
  catalogue_department_id, added_at
)
select course_code, name, department, level, entry_requirements, duration,
  examining_body, null, 'Jan / May / September 2026', null,
  'The Siaya National Polytechnic',
  'https://siayapolytechnic.ac.ke/wp-content/uploads/2026/03/TSNP-COURSES-_UPDATED_YEAR-2026.pdf',
  'pending', false,
  lower(concat_ws('|', 'the siaya national polytechnic', course_code, name, level)),
  department_id, now()
from mapped
on conflict (source_course_key) where source_course_key is not null do nothing;

-- Admin-only catalogue access stays behind verified profile role checks.
drop function if exists public.admin_list_courses(text);
create function public.admin_list_courses(p_search text default null)
returns table (
  course_id uuid, name text, course_code text, department text,
  level text, duration text, entry_requirements text, description text,
  published boolean, updated_at timestamptz, examining_body text,
  study_mode text, intake text, source_institution text, source_url text,
  verification_status text, added_at timestamptz, verified_at timestamptz,
  catalogue_department_id uuid, source_course_key text
)
language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_require_verified_admin();
  return query
  select c.id, c.name, c.course_code, c.department, c.level, c.duration,
    c.entry_requirements, c.description, c.published, c.updated_at,
    c.examining_body, c.study_mode, c.intake, c.source_institution,
    c.source_url, c.verification_status, c.added_at, c.verified_at,
    c.catalogue_department_id, c.source_course_key
  from public.courses c
  where nullif(btrim(p_search), '') is null
     or c.name ilike '%' || btrim(p_search) || '%'
     or coalesce(c.course_code, '') ilike '%' || btrim(p_search) || '%'
     or c.department ilike '%' || btrim(p_search) || '%'
     or c.level ilike '%' || btrim(p_search) || '%'
  order by c.name, c.level;
end $$;

drop function if exists public.admin_save_course(uuid,text,text,text,text,text,text,text,boolean);
create function public.admin_save_course(
  p_course_id uuid, p_name text, p_course_code text, p_department text,
  p_level text, p_duration text, p_entry_requirements text,
  p_description text, p_published boolean, p_examining_body text default null,
  p_study_mode text default null, p_intake text default null
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_admin_id uuid; v_course_id uuid; v_status text;
begin
  perform public.admin_require_verified_admin();
  v_admin_id := auth.uid();
  if nullif(btrim(p_name), '') is null or nullif(btrim(p_department), '') is null
     or nullif(btrim(p_level), '') is null then
    raise exception 'Course name, department, and qualification level are required.' using errcode = '22023';
  end if;
  if p_course_id is null then
    insert into public.courses (
      name, course_code, department, level, duration, entry_requirements,
      description, examining_body, study_mode, intake, verification_status,
      published, verified_at, verified_by, added_at
    ) values (
      btrim(p_name), nullif(btrim(p_course_code), ''), btrim(p_department),
      btrim(p_level), nullif(btrim(p_duration), ''), nullif(btrim(p_entry_requirements), ''),
      nullif(btrim(p_description), ''), nullif(btrim(p_examining_body), ''),
      nullif(btrim(p_study_mode), ''), nullif(btrim(p_intake), ''), 'approved',
      coalesce(p_published, false), now(), v_admin_id, now()
    ) returning id into v_course_id;
  else
    select c.verification_status into v_status from public.courses c where c.id = p_course_id for update;
    if not found then raise exception 'Course not found.' using errcode = 'P0002'; end if;
    if coalesce(p_published, false) and v_status <> 'approved' then
      raise exception 'A course must be approved before publication.' using errcode = '42501';
    end if;
    update public.courses c set
      name = btrim(p_name), course_code = nullif(btrim(p_course_code), ''),
      department = btrim(p_department), level = btrim(p_level),
      duration = nullif(btrim(p_duration), ''),
      entry_requirements = nullif(btrim(p_entry_requirements), ''),
      description = nullif(btrim(p_description), ''),
      examining_body = nullif(btrim(p_examining_body), ''),
      study_mode = nullif(btrim(p_study_mode), ''),
      intake = nullif(btrim(p_intake), ''),
      catalogue_department_id = case
        when c.source_institution is null then null
        else (select d.id from public.catalogue_departments d
          where d.source_institution = c.source_institution
            and d.name = btrim(p_department))
      end,
      published = coalesce(p_published, false), updated_at = now()
    where c.id = p_course_id returning c.id into v_course_id;
  end if;
  return v_course_id;
end $$;

create or replace function public.admin_review_course(p_course_id uuid, p_approved boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare v_admin_id uuid;
begin
  perform public.admin_require_verified_admin();
  v_admin_id := auth.uid();
  update public.courses set
    verification_status = case when p_approved then 'approved' else 'rejected' end,
    verified_at = now(), verified_by = v_admin_id,
    published = case when p_approved then published else false end,
    updated_at = now()
  where id = p_course_id and source_institution is not null;
  if not found then raise exception 'Imported course not found.' using errcode = 'P0002'; end if;
end $$;

create or replace function public.admin_set_course_published(p_course_id uuid, p_published boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_require_verified_admin();
  update public.courses set published = coalesce(p_published, false), updated_at = now()
  where id = p_course_id and verification_status = 'approved';
  if not found then raise exception 'Only approved courses can be published.' using errcode = '42501'; end if;
end $$;

create or replace function public.admin_delete_course(p_course_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_require_verified_admin();
  delete from public.courses where id = p_course_id;
  if not found then raise exception 'Course not found.' using errcode = 'P0002'; end if;
end $$;

create or replace function public.admin_get_course_counts()
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_require_verified_admin();
  return (select jsonb_build_object(
    'total', count(*),
    'pending', count(*) filter (where verification_status = 'pending'),
    'approved', count(*) filter (where verification_status = 'approved'),
    'published', count(*) filter (where verification_status = 'approved' and published)
  ) from public.courses);
end $$;

revoke all on function public.admin_list_courses(text) from public, anon;
revoke all on function public.admin_save_course(uuid,text,text,text,text,text,text,text,boolean,text,text,text) from public, anon;
revoke all on function public.admin_review_course(uuid,boolean) from public, anon;
revoke all on function public.admin_set_course_published(uuid,boolean) from public, anon;
revoke all on function public.admin_delete_course(uuid) from public, anon;
revoke all on function public.admin_get_course_counts() from public, anon;
grant execute on function public.admin_list_courses(text) to authenticated;
grant execute on function public.admin_save_course(uuid,text,text,text,text,text,text,text,boolean,text,text,text) to authenticated;
grant execute on function public.admin_review_course(uuid,boolean) to authenticated;
grant execute on function public.admin_set_course_published(uuid,boolean) to authenticated;
grant execute on function public.admin_delete_course(uuid) to authenticated;
grant execute on function public.admin_get_course_counts() to authenticated;
