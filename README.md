# EduFlow LMS

EduFlow LMS is a React application foundation for colleges and TVET institutions in Kenya. It includes a public landing page, Supabase email authentication, a student profile table with row-level security, and clearly labelled role interface previews. Course, assignment, examination, results and attendance workflows are future features; the previews do not contain live college records.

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

Create an ignored `.env.local` file in the project root for local Auth:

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

1. Run the SQL migration in `supabase/migrations/202612010001_create_profiles.sql` in the Supabase SQL Editor.
2. In **Authentication → URL Configuration**, set the Site URL to `https://merab45.github.io/eduflow-lms/` and allow that URL plus `https://merab45.github.io/eduflow-lms/**` and `http://localhost:5180/**` as redirect URLs.
3. Keep email confirmation enabled and configure production SMTP before relying on confirmation or reset emails.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env.local` for local development.

The public form creates student accounts only. The database trigger assigns the student role and pending status; it ignores browser role claims. Lecturer/admin access requires a trusted institution-managed process. Lecturer self-registration is intentionally unavailable until a server-verified invitation and approval workflow exists. Do not relax RLS to make the client work.

If either environment variable is missing, the app shows an Auth configuration message. Dashboard screens remain sample previews and do not load protected academic data. A successful sign-in does not mean course and assessment features have been implemented.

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
  layouts/          Student, lecturer and administrator previews
  lib/              Supabase client setup
  pages/            Landing, login, registration and preview pages
  App.jsx           Application composition and query-based page navigation
  styles.css        Shared design tokens and application styles
supabase/
  migrations/       Profile schema, trigger and RLS policy
  SETUP.md          Supabase setup notes
public/             Favicon and social preview image
.github/workflows/  GitHub Pages build and deployment
```
