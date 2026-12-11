# Supabase Auth setup

The React app uses Supabase Auth for student registration, sign-in and password
reset. It never stores passwords in EduFlow. Public registration creates
student accounts only; lecturer and administrator access must be granted by the
institution.

## Apply the database migration

1. Open the Supabase project dashboard and choose **SQL Editor**.
2. Open `supabase/migrations/202612010001_create_profiles.sql` in this project.
3. Paste the SQL into a new query and run it.
4. Run `supabase/migrations/202612020001_admin_approval_workflows.sql` to add
   approval audit fields and administrator-only RPC functions.
5. Run `supabase/migrations/202612020002_create_course_catalogue.sql` to add the
   public course catalogue used by the landing page.
6. Run `supabase/migrations/202612090001_admin_lecturer_directory.sql` to add
   the administrator-only lecturer directory RPC.
7. Run `supabase/migrations/202612090002_admin_directory_and_catalogue_management.sql`
   to add the administrator-only student directory and course management RPCs,
   plus the department table and management RPCs.
8. `202612090003_seed_demo_students.sql` is retired and intentionally does
   nothing; do not expect the old 1,000-row demo directory.
9. Run `supabase/migrations/202612090004_student_and_lecturer_management.sql`
   to create the secured `public.students` and `public.lecturers` tables and
   seed exactly 200 fictional student records and 20 fictional lecturer records.
10. Run `supabase/migrations/202612110001_import_external_course_catalogue.sql`
    to add source and review fields to the existing courses table, create a
    source-specific department relationship, and import 147 courses from the
    2026 Siaya National Polytechnic catalogue as unpublished and pending.
11. Run `supabase/migrations/202612110002_secure_admin_password_resets.sql`
    to show linked Auth-account status in the student/lecturer lists and create
    a private reset-request audit log. The log contains no password or token.
12. Run `supabase/migrations/202612110003_admin_department_edit.sql` to allow
    verified administrators to rename departments while updating matching
    student, lecturer and course department labels in the same transaction.

This creates a profile row when an Auth user is created. Row-level security
allows each signed-in user to read only their own profile. Public signup cannot
choose a privileged role. Student profiles start with `account_status = 'pending'`;
the institution should verify the admission number and approve the student
before future protected course data is exposed.

## Role and account status behavior

Email confirmation and institutional approval are separate checks. Supabase
Auth's `email_confirmed_at` confirms the email; `profiles.account_status`
records institutional approval. EduFlow allows a workspace only when the email
is confirmed, the profile role is recognized, and `account_status = 'active'`.
`pending` goes to the verification page, `suspended` is denied, and missing or
unsupported profile data produces an account configuration error. The
`lecturer_pending` role remains pending even if its status field is changed.

The public signup trigger always creates a pending student. Do not promote roles
or approve applications with direct browser writes. The Pending approvals page
uses the database `admin_review_account` function. It checks the caller's active
administrator profile, locks the pending applicant, requires confirmed email
for approval, updates the existing role/status fields, and records the reviewer
and timestamp. Rejections use `account_status = 'suspended'` and record a
rejection timestamp and reviewer. Student accounts keep the `student` role;
approved `lecturer_pending` profiles become `lecturer`.

## Provision the first administrator

No public signup creates an administrator. A trusted project owner must first
identify and verify an existing Auth user, then promote that user's profile from
the Supabase SQL Editor. Replace the UUID with the intended user's UUID from
**Authentication → Users**:

```sql
update public.profiles
set role = 'administrator', account_status = 'active'
where id = 'AUTH-USER-UUID'
  and exists (
    select 1
    from auth.users
    where auth.users.id = public.profiles.id
      and auth.users.email_confirmed_at is not null
  );
```

Confirm exactly one profile was updated. The migration revokes profile writes
from browser clients. Never grant an administrator role from browser metadata,
or expose a service-role key in the app.

## Configure email confirmation and redirects

1. In **Authentication → URL Configuration**, set the Site URL to the deployed
   EduFlow URL.
2. Add the local URL `http://localhost:5180/**` and the deployed EduFlow URL to
   the allowed Redirect URLs.
3. In **Authentication → Providers → Email**, keep email confirmation enabled.
4. Configure SMTP before relying on confirmation or reset emails in production.

The app sends confirmation and password-reset links back to its current origin
and the login route. Confirm that this exact deployed URL is allowed.

## Configure GitHub Pages builds

`.env.local` is ignored by Git and is used for local development. The GitHub
Pages workflow reads build-time values from Actions repository variables named:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Add them under **Repository Settings → Secrets and variables → Actions →
Variables**. The publishable key is designed for browser use; never add a
Supabase secret or service-role key to a `VITE_` variable or the browser app.

## Lecturer and administrator access

The public form deliberately does not create lecturer or administrator roles.
Lecturer self-registration remains blocked until a server-verified invitation
flow is implemented. Institution staff may provision a `lecturer_pending`
profile using a trusted process; an active administrator can then approve it.
Only the course catalogue and department directory exist among the academic
record tables. Assignment, exam, attendance, and results records are not
connected yet, so reports describe that limitation. Give each future table its
own RLS policies before displaying institutional records; the existing
`profiles` policy protects only the signed-in user's profile. Admin RPC
functions expose only the data needed by a verified administrator and validate
the administrator role server-side.

The student and lecturer seed rows are fictional directory data, not Auth
profiles. Their reserved `.invalid` email addresses and placeholder phone
numbers cannot be used as real contact details or sign-in accounts. Replace
them with institution-verified records before operational use. Records remain
in the Supabase tables after logout and refresh. The administration dashboard
uses administrator-only RPC functions; direct browser table access is revoked.

## Publish verified courses

The course catalogue starts empty. The migration creates `public.courses` with
name, code, department, level, duration, entry requirements, description and a
`published` flag. The public landing page can read only rows where `published`
is true. Students and anonymous visitors cannot add or change course records.

An active administrator can add and edit courses in the Courses page. Replace
placeholder form content with institution-approved details and keep records
unpublished until they are ready to appear publicly. For trusted manual setup,
an institution owner can also add verified records from the Supabase SQL Editor:

```sql
insert into public.courses (
  name,
  course_code,
  department,
  level,
  duration,
  entry_requirements,
  description,
  published
)
values (
  'Verified course name',
  'Verified course code',
  'Verified department',
  'Verified level',
  'Verified duration',
  'Verified entry requirements',
  'Approved public description',
  false
);
```

Set `published` to `true` only after the course information is confirmed.
Unpublished records remain hidden from the public catalogue. The migration does
not seed or invent sample courses.

## Imported Siaya National Polytechnic catalogue

The 2026 catalogue import is source data only. Every imported row records
`source_institution = 'The Siaya National Polytechnic'`, the PDF source URL,
and `verification_status = 'pending'`; imported courses are not published.
The public site only shows courses whose verification status is `approved` and
whose publication flag is true. An administrator must review each imported
record, approve it only if Lakeview Crest College confirms that it offers that
course, and publish it separately. Re-running the migration does not duplicate
the import and does not overwrite existing verified courses. Study mode and
course descriptions remain blank because the source PDF does not provide them.

The SQL migration has been prepared in this project, but the remote Supabase
database is changed only after the migrations are applied in the project or
Supabase SQL Editor. The local `.env.local` contains only the publishable
browser key, which cannot perform these privileged database writes.

## Administrator-initiated password resets

Password resets go through the `admin-password-reset` Supabase Edge Function.
The function verifies the caller's confirmed Auth session and trusted active
administrator profile, confirms the selected directory row is linked to an
active student or lecturer Auth profile, then asks Supabase Auth to send its
standard recovery email. The directory's fictional `.invalid` seed addresses
have no matching Auth account; their reset controls are intentionally disabled.

After applying both migrations, install/use the Supabase CLI, sign in, and link
the existing project. Configure Edge Function secrets in Supabase (never as
`VITE_` variables):

```sh
supabase login
supabase link --project-ref kjxrkflcxvoxpzywftyx
supabase functions deploy admin-password-reset
supabase secrets set ALLOWED_APP_ORIGINS="https://merab45.github.io,http://localhost:5180"
supabase secrets set PUBLIC_APP_URL="https://merab45.github.io/eduflow-lms"
supabase secrets set LOCAL_APP_URL="http://localhost:5180"
```

Supabase provides the project URL, anon/publishable key, and service-role key
inside the Edge Function runtime. Keep the service-role key there only. Make
sure Supabase Auth has SMTP configured and its allowed Redirect URLs include
`https://merab45.github.io/eduflow-lms/**` and `http://localhost:5180/**`.
Reset links return to the existing password-reset route. Do not mark this flow
operational until the function is deployed and a real student/lecturer test
account successfully receives and uses a reset email.
