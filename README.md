# EduFlow LMS

EduFlow LMS is a React application foundation for colleges and TVET institutions in Kenya. It includes a public landing page, Supabase email authentication, profile-based role routing, and distinct student, lecturer and administrator workspaces. The workspace shells are connected to the signed-in profile, but course, assignment, examination, results and attendance records are not implemented yet and therefore show empty states.

## Technology

- React 19 and Vite 8
- Lucide React icons and responsive CSS
- Supabase Auth and a protected `profiles` table
- GitHub Actions deployment to GitHub Pages

## Run locally

Use Node.js 20.19+ or 22.12+.

```bash
npm ci
npm run dev
```

Open the Vite URL shown in the terminal (the VS Code task uses `http://localhost:5180/`). Keep the dev server running while using the site.

Copy `.env.example` to `.env.local` in the project root and replace the placeholders with your Supabase project URL and browser-safe publishable key:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Restart Vite after changing environment variables. Use only the browser-safe publishable key. Never put a Supabase secret/service-role key, database password, or private credential in a `VITE_` variable.

## Build and preview

```bash
npm run build
npm run preview
```

Vite writes the production site to `dist/`. The build uses relative asset paths so it works from the GitHub Pages project subpath and the configured Live Server build preview. To use VS Code Live Server, run the `EduFlow: build for Live Server` task first, then open `http://localhost:5500/index.html`; rebuild after source changes.

## Supabase setup

1. Run `supabase/migrations/202612010001_create_profiles.sql` in the Supabase SQL Editor if the `profiles` table is not already installed.
2. Run `supabase/migrations/202612020001_admin_approval_workflows.sql` to add approval audit columns and admin-only RPCs.
3. Follow `supabase/SETUP.md` to securely provision the first administrator. Never make the first public signup an admin automatically.
4. In **Authentication → URL Configuration**, set the Site URL to `https://merab45.github.io/eduflow-lms/` and allow that URL plus `https://merab45.github.io/eduflow-lms/**` and `http://localhost:5180/**` as redirect URLs.
5. Keep email confirmation enabled and configure production SMTP before relying on confirmation or reset emails.
6. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env.local` for local development.

Student account access is restricted to institution-verified roster entries. Student registration checks the admission number and registered email against an active, non-demo `students` record before Supabase Auth signup. Student Login resolves admission numbers only inside a server-side Supabase Edge Function and returns a session only after Auth, student status, trusted profile role and account status pass. Active roster records without an Auth account can be invited by an authorized administrator from Student Management. See `supabase/STUDENT_AUTH_SETUP.md` for the required migration and Edge Function deployment steps. Demo rows are not real student accounts and are blocked. Do not relax RLS to make the client work.

The role routes are represented with query URLs so direct links and refresh work on GitHub Pages without SPA server rewrites. Examples include `/?page=student-login`, `/?page=student/dashboard`, `/?page=lecturer/courses`, and `/?page=admin/reports`. The app also recognizes the corresponding path routes in local Vite development.

If either environment variable or the admin migration is missing, the affected screen shows a configuration message. A successful sign-in confirms only the Supabase identity/profile and workspace access; it does not mean course and assessment features have been implemented. The approval RPCs still need to be applied and exercised against Supabase before the approval workflow can be considered verified.

## GitHub Pages

This repository is the project site `Merab45/eduflow-lms`, published at [https://merab45.github.io/eduflow-lms/](https://merab45.github.io/eduflow-lms/). The Vite build command sets the relative base path, and `.github/workflows/deploy.yml` builds and publishes **only `dist/`**.

To configure the repository:

1. In GitHub, open **Settings → Pages** and choose **GitHub Actions** as the build and deployment source.
2. Under **Settings → Secrets and variables → Actions → Variables**, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. The publishable key is intended for frontend use; RLS and database policies must protect data.
3. Push changes to `main`, or run **Actions → Deploy EduFlow LMS to GitHub Pages → Run workflow**.
4. Confirm the workflow run completes successfully, then open the project URL above. Do not use `https://merab45.github.io/` as the app URL; that is the account root, not this repository's project page.

The workflow runs `npm ci` and `npm run build`, uploads `dist/`, and deploys that artifact with the official Pages actions. The deployed URL and workflow status should be confirmed in GitHub Actions after each publish.

## Troubleshooting

- **Blank page on GitHub Pages:** confirm Pages is set to **GitHub Actions**, open the repository project URL (including `/eduflow-lms/`), and inspect the latest workflow run. The source `index.html` imports `/src/main.jsx`; it is for Vite development. Production Pages must serve the built `dist/index.html` and its bundled assets.
- **Blank page in Live Server:** Live Server does not compile JSX. Run the Live Server build task first, then refresh port `5500`.
- **Auth unavailable:** check both local `.env.local` values or both repository Actions variables. Restart Vite or run a new GitHub Actions deployment after changing them.
- **Confirmation/reset link fails:** make sure the exact local/deployed return URL is in Supabase's allowed redirect list, and check email provider/SMTP setup.
- **Profile not visible:** apply the migration and keep the signed-in user's own-profile RLS policy enabled.
- **Photos missing:** student showcase images are sourced from Wikimedia Commons and course examples from Unsplash; these image hosts need to be reachable. Wikimedia image credits and licence links are shown in the footer.

## Main project structure

```text
src/
  components/       Shared UI controls
  config/           Role and navigation configuration
  features/         Future academic feature modules
  layouts/          Student, lecturer and administrator workspace entry points
  lib/              Supabase client setup
  pages/            Landing, login, registration, approvals and role workspace views
  App.jsx           Application composition, profile checks and query-based routing
  styles.css        Shared design tokens and application styles
supabase/
  migrations/       Profile schema, RLS and administrator approval RPCs
  SETUP.md          Supabase setup notes
public/             Favicon and social preview image
.github/workflows/  GitHub Pages build and deployment
```
