# EduFlow LMS

EduFlow LMS is a React + Vite foundation for a college or TVET learning platform. It includes a public landing page, Supabase email authentication, a protected student profile table and clearly labeled interface previews for student, lecturer and administrator workspaces.

## Run locally

Requirements: Node.js 20.19+ or 22.12+.

> **Recommended:** Run the Vite commands below for development. Live Server cannot compile React JSX directly, so opening the source `index.html` can show a blank page.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite in the terminal. Keep that terminal running while you use the site. Stop the server with `Ctrl+C`.

In VS Code, use **Terminal → Run Task → EduFlow: start Vite** if the server is not already running, then press `F5` and select **EduFlow LMS (Vite)** to open it. This project is currently configured for `http://localhost:5180/`.

### If you want to use Live Server

Live Server is configured to use the workspace root. The root `index.html` forwards its default port (`5500`) to the built app in `dist`, and Vite emits relative asset paths for that preview. Run **Terminal → Run Task → EduFlow: build for Live Server**, then refresh `http://localhost:5500/index.html`. Rebuild after source changes so the preview includes them.

Create a production build with `npm run build`; preview that build with `npm run preview` (add the `preview` script if you need this command—the development server is the current local workflow).

## Current foundation

- React 19, Vite 8, Lucide React and responsive custom CSS.
- Blue-and-white design tokens, responsive login screen and application shell.
- Shared UI components in `src/components/ui.jsx`.
- Student, lecturer and administrator dashboard entry points under `src/layouts/`.
- Role navigation and labels in `src/config/roles.js`.
- Initial role workspace content in `src/pages/RoleDashboardHome.jsx`.
- Feature folders reserved for courses, assignments, exams, results and attendance.
- Supabase Auth handles student signup, sign-in and password reset. Profile rows are protected by Row Level Security and begin with pending institution verification.
- Lecturer and administrator access are not granted by public registration. Dashboard previews still do not load live college data.

## Project structure

```text
src/
  components/       Shared buttons, cards, fields, tables and brand
  config/           Role and navigation configuration
  features/         Future course and academic feature modules
  layouts/          Student, lecturer and administrator workspace entry points
  pages/            Login and initial workspace view content
  App.jsx           Application composition and local preview navigation
  main.jsx          React entry point
  styles.css        Responsive design system and layout styles
```

Course workflows, institutional admission verification and live academic data remain future work. See [`supabase/SETUP.md`](supabase/SETUP.md) for the required Supabase dashboard and database setup.
