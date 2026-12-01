import { useEffect, useState } from "react";
import {
  ArrowRight,
  Bell,
  ChevronDown,
  CircleHelp,
  Construction,
  Eye,
  LockKeyhole,
  LogOut,
  Mail,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { Brand, Button, Card, DataTable, TextField } from "./components/ui.jsx";
import { roleMeta } from "./config/roles.js";
import AdministratorDashboard from "./layouts/AdministratorDashboard.jsx";
import LecturerDashboard from "./layouts/LecturerDashboard.jsx";
import StudentDashboard from "./layouts/StudentDashboard.jsx";
import HomePage from "./pages/HomePage.jsx";

/** Public sign-in interface. Authentication is intentionally not connected yet. */
function LoginPage({ onPreview }) {
  const [notice, setNotice] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    setNotice(
      "Sign-in is not connected yet. Authentication will be added in a later phase.",
    );
  };

  const showRecoveryNotice = (event) => {
    event.preventDefault();
    setNotice(
      "Password recovery will be available when authentication is connected.",
    );
  };

  return (
    <main className="login-page login-page-kenya">
      <div className="login-landscape" aria-hidden="true">
        <svg viewBox="0 0 1400 800" preserveAspectRatio="xMidYMax slice">
          <path
            className="login-mountain-far"
            d="M0 565 200 420l130 98 194-236 192 278 137-140 230 154 166-104 151 98v232H0Z"
          />
          <path className="login-mountain-near" d="m353 590 171-308 192 308Z" />
          <path
            className="login-snow"
            d="m492 342 32-60 39 72-32-16-15 18-12-15Z"
          />
          <path
            className="login-hills"
            d="M0 644q190-90 379 0t385-4q205-100 382 3t254-11v168H0Z"
          />
          <g className="login-acacia">
            <path d="M1120 716q22-118 4-207m-1 70-65-55m69 97 80-75m-82 20-5-63" />
            <path d="M1015 551q49-42 99 2 34-43 85-6 52-21 82 16-18 29-64 20-47 27-91 1-55 24-104-4Z" />
          </g>
          <g className="login-geometric">
            <path d="M0 0h240v10H10v220H0Z" />
            <path d="M24 24h156v7H31v150h-7Z" />
            <circle cx="50" cy="50" r="4" />
            <circle cx="71" cy="50" r="4" />
            <circle cx="92" cy="50" r="4" />
            <circle cx="113" cy="50" r="4" />
          </g>
        </svg>
      </div>

      <section className="login-showcase">
        <div className="showcase-orbit orbit-one" />
        <div className="showcase-orbit orbit-two" />
        <div className="showcase-content">
          <Brand inverse />
          <div className="showcase-copy">
            <span className="kicker">
              <Sparkles size={14} /> LEARNING, REIMAGINED
            </span>
            <h1>
              Make room for
              <br />
              what’s <em>next.</em>
            </h1>
            <p>
              A connected learning space for students, lecturers and
              institutions across Kenya.
            </p>
          </div>
          <div className="showcase-foot">
            <span>BUILT FOR COLLEGES &amp; TVET</span>
            <span>NAIROBI · KENYA</span>
          </div>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-box">
          <div className="mobile-brand">
            <Brand />
          </div>
          <div className="login-heading">
            <span className="login-icon">
              <LockKeyhole size={18} />
            </span>
            <div>
              <h2>Welcome back</h2>
              <p>Sign in to your EduFlow account</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <TextField
              label="Email address"
              icon={Mail}
              type="email"
              placeholder="you@college.ac.ke"
              autoComplete="email"
              required
            />
            <TextField
              label="Password"
              icon={LockKeyhole}
              type="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
            <div className="form-options">
              <label className="check-label">
                <input type="checkbox" /> <span>Remember me</span>
              </label>
              <a href="#help" onClick={showRecoveryNotice}>
                Forgot password?
              </a>
            </div>
            <Button type="submit" className="sign-in-button">
              Sign in <ArrowRight size={16} />
            </Button>
            {notice && (
              <div className="form-notice" role="status">
                {notice}
              </div>
            )}
          </form>

          <div className="login-divider">
            <span />
            <small>ACCOUNT ACCESS</small>
            <span />
          </div>
          <div className="access-note">
            <span>
              <ShieldCheck size={16} />
            </span>
            <p>
              Your institution provides your account access. Contact your
              college administrator if you need help.
            </p>
          </div>
          <div className="preview-box">
            <span className="preview-eyebrow">
              <Eye size={14} /> INTERFACE PREVIEWS
            </span>
            <p>
              Explore the role layouts. These previews don’t sign you in or load
              live data.
            </p>
            <div className="preview-links">
              {Object.entries(roleMeta).map(([key, role]) => {
                const RoleIcon = role.icon;
                return (
                  <button key={key} onClick={() => onPreview(key)}>
                    <RoleIcon size={15} />
                    <span>{role.label}</span>
                    <ArrowRight size={13} />
                  </button>
                );
              })}
            </div>
          </div>
          <div className="login-footer">
            © 2025 EduFlow LMS <span>·</span> Made for learning in Kenya
          </div>
        </div>
      </section>
    </main>
  );
}

/** Shared top navigation for the three role-based interface previews. */
function Topbar({ role, onMenu, onExit }) {
  return (
    <header className="topbar">
      <button
        className="icon-button mobile-menu"
        onClick={onMenu}
        aria-label="Open navigation"
      >
        <Menu size={19} />
      </button>
      <div className="topbar-context">
        <span>EduFlow LMS</span>
        <b>/</b>
        <span>{role.label} preview</span>
      </div>
      <div className="topbar-actions">
        <span className="preview-pill">
          <Eye size={13} /> Preview mode
        </span>
        <button className="icon-button" aria-label="Search">
          <Search size={18} />
        </button>
        <button className="icon-button notification" aria-label="Notifications">
          <Bell size={18} />
          <i />
        </button>
        <span className="top-divider" />
        <div className="profile-chip">
          <span className="avatar">{role.label.slice(0, 1)}</span>
          <span className="profile-name">
            {role.label}
            <small>Interface preview</small>
          </span>
          <ChevronDown size={14} />
        </div>
        <button className="exit-button" onClick={onExit}>
          <LogOut size={15} />
          <span>Exit</span>
        </button>
      </div>
    </header>
  );
}

/** Collapsible workspace menu, populated from the selected role configuration. */
function Sidebar({
  roleKey,
  active,
  onNavigate,
  onExit,
  mobileOpen,
  closeMobile,
}) {
  const role = roleMeta[roleKey];
  const RoleIcon = role.icon;

  return (
    <>
      <div
        className={`sidebar-backdrop ${mobileOpen ? "show" : ""}`}
        onClick={closeMobile}
      />
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <Brand />
          <button
            className="sidebar-close"
            onClick={closeMobile}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>
        <div className="institution-switch">
          <div className="institution-logo">
            <RoleIcon size={17} />
          </div>
          <span>
            <b>EduFlow workspace</b>
            <small>{role.label} interface</small>
          </span>
          <ChevronDown size={14} />
        </div>
        <span className="side-label">WORKSPACE</span>
        <nav className="side-nav" aria-label={`${role.label} navigation`}>
          {role.items.map(([label, Icon]) => (
            <button
              key={label}
              className={active === label ? "side-link active" : "side-link"}
              onClick={() => {
                onNavigate(label);
                closeMobile();
              }}
            >
              <Icon size={17} />
              <span>{label}</span>
              {label === "Assignments" && roleKey === "student" && (
                <i className="side-count">—</i>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <CircleHelp size={16} />
            <span>
              <b>Need help?</b>
              <small>Support links coming soon</small>
            </span>
            <ArrowRight size={14} />
          </div>
          <button className="side-link side-exit" onClick={onExit}>
            <LogOut size={17} />
            <span>Return to sign in</span>
          </button>
          <div className="sidebar-version">
            EduFlow LMS <span>FOUNDATION</span>
          </div>
        </div>
      </aside>
    </>
  );
}

/** Shared responsive shell for student, lecturer and administrator previews. */
function DashboardLayout({ roleKey, children, onExit }) {
  const role = roleMeta[roleKey];
  const [active, setActive] = useState("Overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={`app-shell ${collapsed ? "sidebar-collapsed" : ""}`}>
      <Sidebar
        roleKey={roleKey}
        active={active}
        onNavigate={setActive}
        onExit={onExit}
        mobileOpen={mobileOpen}
        closeMobile={() => setMobileOpen(false)}
      />
      <div className="app-main">
        <Topbar
          role={role}
          onMenu={() => setMobileOpen(true)}
          onExit={onExit}
        />
        <div className="workspace">
          <div className="workspace-head">
            <div className="breadcrumb">
              <span>{role.label}</span>
              <b>/</b>
              <span>{active}</span>
            </div>
            <button
              className="collapse-button"
              onClick={() => setCollapsed((value) => !value)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <PanelLeftOpen size={16} />
              ) : (
                <PanelLeftClose size={16} />
              )}
              <span>{collapsed ? "Expand menu" : "Collapse menu"}</span>
            </button>
          </div>
          {active === "Overview" ? children : <ComingSoon title={active} />}
        </div>
        <footer className="app-footer">
          <span>© 2025 EduFlow LMS</span>
          <span>Foundation preview · Not connected to live college data</span>
        </footer>
      </div>
    </div>
  );
}

/** Placeholder view used until each workspace section has a real feature. */
function ComingSoon({ title }) {
  return (
    <Card className="coming-card">
      <span className="coming-icon">
        <Construction size={21} />
      </span>
      <span className="eyebrow-label">FOUNDATION PHASE</span>
      <h2>{title} is being prepared</h2>
      <p>
        This area is part of the application structure. Course, assignment,
        exam, results and attendance workflows will be implemented in later
        phases.
      </p>
    </Card>
  );
}

/** Connects each role preview to its own small layout entry component. */
function RolePreview({ roleKey, onExit }) {
  const views = {
    student: <StudentDashboard />,
    lecturer: <LecturerDashboard />,
    administrator: <AdministratorDashboard />,
  };

  return (
    <DashboardLayout roleKey={roleKey} onExit={onExit}>
      {views[roleKey]}
    </DashboardLayout>
  );
}

export default function App() {
  const [role, setRole] = useState(null);
  const [path, setPath] = useState(getCurrentPage);

  // Keep the visible page in sync when browser back/forward navigation is used.
  useEffect(() => {
    const handlePopState = () => {
      setRole(null);
      setPath(getCurrentPage());
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const openLogin = () => {
    if (path !== "/login") {
      const url = new URL(window.location.href);
      url.searchParams.set("page", "login");
      window.history.pushState(
        {},
        "",
        `${url.pathname}${url.search}${url.hash}`,
      );
      setPath("/login");
    }
    setRole(null);
  };

  if (role) return <RolePreview roleKey={role} onExit={() => setRole(null)} />;
  return path === "/login" ? (
    <LoginPage onPreview={setRole} />
  ) : (
    <HomePage onLogin={openLogin} />
  );
}

/** Use a query route so the login page also works on static GitHub Pages hosting. */
function getCurrentPage() {
  const url = new URL(window.location.href);

  if (
    url.searchParams.get("page") === "login" ||
    url.pathname.endsWith("/login")
  ) {
    return "/login";
  }

  return url.pathname;
}
