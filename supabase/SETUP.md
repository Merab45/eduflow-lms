# Supabase Auth setup

The React app uses Supabase Auth for student registration, sign-in and password
reset. It never stores passwords in EduFlow. Public registration creates
student accounts only; lecturer and administrator access must be granted by the
institution.

## Apply the database migration

1. Open the Supabase project dashboard and choose **SQL Editor**.
2. Open `supabase/migrations/202612010001_create_profiles.sql` in this project.
3. Paste the SQL into a new query and run it.

This creates a profile row when an Auth user is created. Row-level security
allows each signed-in user to read only their own profile. Public signup cannot
choose a privileged role. Student profiles start with `account_status = 'pending'`;
the institution should verify the admission number and approve the student
before future protected course data is exposed.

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
flow is implemented. An authorized institution administrator can approve a
lecturer through a trusted administrative process. Do not grant roles using
browser-side metadata.
