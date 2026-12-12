import { useEffect, useState } from "react";
import {
  ArrowRight,
  Bell,
  ChevronDown,
  CircleHelp,
  Construction,
  Eye,
  EyeOff,
  LockKeyhole,
  LoaderCircle,
  LogOut,
  Mail,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { Brand, Button, Card, TextField } from "./components/ui.jsx";
import { roleMeta } from "./config/roles.js";
import { school } from "./config/school.js";
import AdministratorDashboard from "./layouts/AdministratorDashboard.jsx";
import LecturerDashboard from "./layouts/LecturerDashboard.jsx";
import StudentDashboard from "./layouts/StudentDashboard.jsx";
import {
  authConfigurationError,
  setRememberAuthSession,
  supabase,
} from "./lib/supabase.js";
import CreateAccountPage from "./pages/CreateAccountPage.jsx";
import AdminApprovalsPage from "./pages/AdminApprovalsPage.jsx";
import AdminLecturersPage from "./pages/AdminLecturersPage.jsx";
import {
  AdminCoursesPage,
  AdminDepartmentsPage,
  AdminReportsPage,
  AdminSettingsPage,
  AdminStudentsPage,
} from "./pages/AdminWorkspacePages.jsx";
import HomePage, { collegePhotos } from "./pages/HomePage.jsx";
import CollegeInfoPage from "./pages/CollegeInfoPage.jsx";

/** Public sign-in interface connected to Supabase Auth. */
function LoginPage({
  onRegister,
  onSignIn,
  onResetPassword,
  onAdminLogin,
  onStudentLogin,
  onStandardLogin,
  isAdministratorLogin = false,
  isStudentLogin = false,
  isLecturerLogin = false,
}) {
  const [notice, setNotice] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setNotice("");

    try {
      const formData = new FormData(event.currentTarget);
      const error = await onSignIn({
        email: email.trim(),
        password: formData.get("password"),
        rememberMe,
        expectedRole: isAdministratorLogin ? "administrator" : isStudentLogin ? "student" : isLecturerLogin ? "lecturer" : null,
      });

      if (error) setNotice(error);
    } catch {
      setNotice("We could not reach the authentication service. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const showRecoveryNotice = async (event) => {
    event.preventDefault();

    if (!email.trim()) {
      setNotice("Enter your registered institution email address to request a password reset.");
      return;
    }
    if (!email.includes("@")) {
      setNotice("Password reset requires your registered institution email address. Contact the College office if you cannot access it.");
      return;
    }

    setIsSubmitting(true);
    setNotice("");

    try {
      const error = await onResetPassword(email.trim());
      setNotice(
        error || `If that address has a ${school.name} account, password reset instructions are on the way.`,
      );
    } catch {
      setNotice("We could not reach the authentication service. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="login-page login-page-kenya login-page-auth">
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
        <img
          className="login-showcase-image"
          src={collegePhotos[4].image}
          alt="Students learning together at a Kenyan university"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
        <div className="login-showcase-overlay" />
        <div className="showcase-orbit orbit-one" aria-hidden="true" />
        <div className="showcase-orbit orbit-two" aria-hidden="true" />
        <div className="showcase-content">
          <Brand inverse />
          <div className="showcase-copy">
            <span className="kicker">
              <Sparkles size={14} /> {school.name.toUpperCase()}
            </span>
            <h1>
              {school.motto.split(",")[0]}
              <br />
              {school.motto.split(",")[1]?.trim() || "Every learner can lead."}
            </h1>
            <p>
              A welcoming college community where learners grow, explore and prepare for what comes next.
            </p>
          </div>
          <div className="showcase-foot">
            <span>LEARNING TODAY, LEADING TOMORROW</span>
            <span>OFFICIAL COLLEGE WEBSITE</span>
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
              <h2>{isAdministratorLogin ? "Administrator sign in" : isStudentLogin ? "Student sign in" : isLecturerLogin ? "Staff sign in" : "Welcome back"}</h2>
              <p>
                {isAdministratorLogin
                  ? `Use your authorized ${school.name} administrator account.`
                  : isStudentLogin
                    ? `Access your ${school.name} student portal.`
                    : isLecturerLogin
                      ? `Use your authorized ${school.name} staff account.`
                      : `Sign in to your ${school.name} account`}
              </p>
            </div>
          </div>

          {authConfigurationError && (
            <div className="form-notice auth-configuration-notice" role="status">
              {authConfigurationError}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <TextField
              label={isStudentLogin ? "Admission number or institution email" : "Institution email"}
              icon={Mail}
              type="text"
              placeholder={isStudentLogin ? "e.g. EDU/2026/001 or your email" : "Enter your institution email"}
              autoComplete="username"
              inputMode="email"
              name="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            {isStudentLogin && <p className="login-credential-hint">Use the admission number or institution email already registered for your student account.</p>}
            <TextField
              label="Password"
              icon={LockKeyhole}
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="current-password"
              name="password"
              required
              trailingAction={(
                <button
                  className="login-password-toggle"
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              )}
            />
            <div className="form-options">
              <label className="check-label" title="Supabase keeps the signed-in session on this device">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                /> <span>Remember me</span>
              </label>
              <a href="#help" onClick={showRecoveryNotice}>
                Forgot password?
              </a>
            </div>
            <Button type="submit" className="sign-in-button" disabled={isSubmitting}>
              {isSubmitting ? <LoaderCircle className="auth-spinner" size={16} /> : <>
                Sign in <ArrowRight size={16} />
              </>}
            </Button>
            {notice && (
              <div className="form-notice" role="status">
                {notice}
              </div>
            )}
          </form>

          {isAdministratorLogin ? (
            <p className="auth-switch-link">
              Not an administrator?{" "}
              <button type="button" onClick={onStandardLogin}>
                Student or lecturer sign in
              </button>
            </p>
          ) : isLecturerLogin ? (
            <p className="auth-switch-link">
              Student?{" "}
              <button type="button" onClick={onStudentLogin}>
                Sign in to Student Portal
              </button>
            </p>
          ) : (
            <>
              <p className="auth-switch-link">
                Don&apos;t have an account?{" "}
                <button type="button" onClick={onRegister}>
                  Create one
                </button>
              </p>
              <p className="auth-switch-link auth-admin-switch">
                College administrator?{" "}
                <button type="button" onClick={onAdminLogin}>
                  Sign in separately
                </button>
              </p>
            </>
          )}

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
              Lakeview Crest College provides account access. Contact the College office if you need help.
            </p>
          </div>
          <div className="login-footer">
            © {new Date().getFullYear()} {school.name} <span>·</span> {school.motto}
          </div>
        </div>
      </section>
    </main>
  );
}

/** Lets a user choose a new password after following a recovery email. */
function PasswordResetPage({ onUpdatePassword, onBackToLogin }) {
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirmation = String(form.get("confirmPassword") ?? "");

    if (
      password.length < 8 ||
      !/[a-z]/.test(password) ||
      !/[A-Z]/.test(password) ||
      !/\d/.test(password)
    ) {
      setNotice("Use at least 8 characters with uppercase, lowercase and a number.");
      return;
    }

    if (password !== confirmation) {
      setNotice("The passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    setNotice("");

    try {
      const error = await onUpdatePassword(password);
      if (error) setNotice(error);
    } catch {
      setNotice("We could not update your password. Request a new reset link and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="login-page login-page-kenya">
      <section className="login-panel">
        <div className="login-box password-reset-box">
          <div className="mobile-brand"><Brand /></div>
          <div className="login-heading">
            <span className="login-icon"><LockKeyhole size={18} /></span>
            <div>
              <h2>Choose a new password</h2>
              <p>Use a strong password for your {school.name} account.</p>
            </div>
          </div>
          <form onSubmit={handleSubmit}>
            <TextField
              label="New password"
              icon={LockKeyhole}
              type="password"
              name="password"
              autoComplete="new-password"
              required
            />
            <TextField
              label="Confirm new password"
              icon={LockKeyhole}
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              required
            />
            <Button type="submit" className="sign-in-button" disabled={isSubmitting}>
              {isSubmitting ? <LoaderCircle className="auth-spinner" size={16} /> : "Update password"}
            </Button>
            {notice && <div className="form-notice" role="alert">{notice}</div>}
          </form>
          <p className="auth-switch-link">
            <button type="button" onClick={onBackToLogin}>Back to sign in</button>
          </p>
        </div>
      </section>
    </main>
  );
}

/** Shared top navigation for authenticated role workspaces. */
function Topbar({ role, profile, onMenu, onExit, onNavigate, menuExpanded = false }) {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const profileName = profile?.full_name?.trim() || role.label;
  const searchResults = role.items.filter(([label]) =>
    label.toLowerCase().includes(searchTerm.trim().toLowerCase()),
  );

  return (
    <header className="topbar">
      <button
        className="icon-button mobile-menu"
        onClick={onMenu}
        aria-label={menuExpanded ? "Close navigation" : "Open navigation"}
        aria-expanded={menuExpanded}
      >
        {menuExpanded ? <X size={19} /> : <Menu size={19} />}
      </button>
      <div className="topbar-context">
        <span>{school.name}</span>
        <b>/</b>
        <span>{role.label} workspace</span>
      </div>
      <div className="topbar-actions">
        <span className="preview-pill">
          <ShieldCheck size={13} /> Signed in
        </span>
        <div className="topbar-popover-wrap">
          <button
            className="icon-button"
            type="button"
            aria-label="Search workspace sections"
            aria-expanded={searchOpen}
            onClick={() => {
              setSearchOpen((open) => !open);
              setNotificationsOpen(false);
            }}
          >
            <Search size={18} />
          </button>
          {searchOpen && (
            <div className="topbar-popover workspace-search-popover">
              <label>
                Search workspace
                <input
                  autoFocus
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder={`Search ${role.label.toLowerCase()} sections`}
                />
              </label>
              {searchTerm.trim() && (
                <div className="workspace-search-results" role="listbox" aria-label="Matching workspace sections">
                  {searchResults.length ? searchResults.map(([label, Icon, destination]) => (
                    <button
                      key={destination}
                      type="button"
                      role="option"
                      aria-selected="false"
                      onClick={() => {
                        onNavigate(destination);
                        setSearchOpen(false);
                        setSearchTerm("");
                      }}
                    >
                      <Icon size={15} /> {label}
                    </button>
                  )) : <p>No matching workspace sections.</p>}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="topbar-popover-wrap">
          <button
            className="icon-button notification"
            type="button"
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            onClick={() => {
              setNotificationsOpen((open) => !open);
              setSearchOpen(false);
            }}
          >
            <Bell size={18} />
          </button>
          {notificationsOpen && (
            <div className="topbar-popover notification-popover" role="status">
              <strong>Notifications</strong>
              <p>There are no notifications. Alerts will appear here when notification services are connected.</p>
            </div>
          )}
        </div>
        <span className="top-divider" />
        <div className="profile-menu-wrap">
          <button
            className="profile-chip"
            type="button"
            aria-haspopup="menu"
            aria-expanded={profileMenuOpen}
            onClick={() => setProfileMenuOpen((open) => !open)}
          >
            <span className="avatar">{profileName.slice(0, 1)}</span>
            <span className="profile-name">
              {profileName}
              <small>{role.label} account</small>
            </span>
            <ChevronDown size={14} />
          </button>
          {profileMenuOpen && (
            <div className="profile-menu" role="menu">
              <span className="profile-menu-title">{profileName}</span>
              <span className="profile-menu-role">{role.label} · Active account</span>
              <button type="button" role="menuitem" onClick={onExit}>
                <LogOut size={14} /> Sign out
              </button>
            </div>
          )}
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
  const navGroups = roleKey === "administrator"
    ? [
        ["OVERVIEW", role.items.filter(([, , destination]) => destination === "/admin/dashboard")],
        ["PEOPLE & ACCESS", role.items.filter(([, , destination]) => ["/admin/approvals", "/admin/students", "/admin/lecturers"].includes(destination))],
        ["ACADEMIC CATALOGUE", role.items.filter(([, , destination]) => ["/admin/courses", "/admin/departments"].includes(destination))],
        ["REPORTING & SYSTEM", role.items.filter(([, , destination]) => ["/admin/reports", "/admin/settings"].includes(destination))],
      ]
    : [["WORKSPACE", role.items]];

  return (
    <>
      <div
        className={`sidebar-backdrop ${mobileOpen ? "show" : ""}`}
        onClick={closeMobile}
      />
      <aside
        className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}
        inert={roleKey === "administrator" && !mobileOpen ? true : undefined}
        aria-hidden={roleKey === "administrator" && !mobileOpen}
      >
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
              <b>{school.shortName} portal</b>
              <small>{role.label} account</small>
          </span>
          <ChevronDown size={14} />
        </div>
        <nav className="side-nav" aria-label={`${role.label} navigation`}>
          {navGroups.map(([groupLabel, items]) => (
            <div className="side-nav-group" key={groupLabel}>
              <span className="side-label">{groupLabel}</span>
              {items.map(([label, Icon, destination]) => (
                <button
                  key={label}
                  className={active === destination ? "side-link active" : "side-link"}
                  onClick={() => {
                    onNavigate(destination);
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
            </div>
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
            {school.shortName} <span>LEARNING PORTAL</span>
          </div>
        </div>
      </aside>
    </>
  );
}

/** Shared responsive shell; each role gets its own navigation and dashboard content. */
function DashboardLayout({ roleKey, path, profile, children, onExit, onNavigate }) {
  const role = roleMeta[roleKey];
  const [mobileOpen, setMobileOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const active = role.items.find(([, , destination]) => destination === path)?.[0] ?? "Overview";

  useEffect(() => {
    if (roleKey !== "administrator" || !drawerOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [drawerOpen, roleKey]);

  return (
    <div className={`app-shell ${collapsed ? "sidebar-collapsed" : ""} ${roleKey === "administrator" ? "admin-drawer-shell" : ""}`}>
      <Sidebar
        roleKey={roleKey}
        active={active}
        onNavigate={onNavigate}
        onExit={onExit}
        mobileOpen={roleKey === "administrator" ? drawerOpen : mobileOpen}
        closeMobile={() => {
          if (roleKey === "administrator") setDrawerOpen(false);
          else setMobileOpen(false);
        }}
      />
      <div className="app-main">
        <Topbar
          role={role}
          profile={profile}
          onMenu={() => {
            if (roleKey === "administrator") setDrawerOpen((open) => !open);
            else setMobileOpen(true);
          }}
          onExit={onExit}
          onNavigate={onNavigate}
          menuExpanded={roleKey === "administrator" ? drawerOpen : mobileOpen}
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
          {path === "/admin/approvals" ? (
            <AdminApprovalsPage />
          ) : path === "/admin/lecturers" ? (
            <AdminLecturersPage />
          ) : path === "/admin/students" ? (
            <AdminStudentsPage />
          ) : path === "/admin/courses" ? (
            <AdminCoursesPage />
          ) : path === "/admin/departments" ? (
            <AdminDepartmentsPage />
          ) : path === "/admin/reports" ? (
            <AdminReportsPage />
          ) : path === "/admin/settings" ? (
            <AdminSettingsPage profile={profile} />
          ) : active === "Overview" ? (
            children
          ) : (
            <ComingSoon title={active} />
          )}
        </div>
        <footer className="app-footer">
          <span>© {new Date().getFullYear()} {school.name}</span>
          <span>Course, assessment and academic records are not connected yet</span>
        </footer>
      </div>
    </div>
  );
}

function StudentDashboardLayout(props) {
  return <DashboardLayout {...props} roleKey="student" />;
}

function LecturerDashboardLayout(props) {
  return <DashboardLayout {...props} roleKey="lecturer" />;
}

function AdminDashboardLayout(props) {
  return <DashboardLayout {...props} roleKey="administrator" />;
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

function AuthStatusPage({
  title,
  message,
  onLogin,
  onSignOut,
  onRefresh,
  isRefreshing = false,
  actionLabel = "Sign in",
}) {
  return (
    <main className="auth-status-page">
      <Card className="auth-status-card">
        <span className="login-icon"><ShieldCheck size={20} /></span>
        <span className="eyebrow-label">EDUFLOW ACCOUNT</span>
        <h1>{title}</h1>
        <p>{message}</p>
        <div className="auth-status-actions">
          {onLogin && <Button onClick={onLogin}>{actionLabel}</Button>}
          {onRefresh && (
            <Button variant="quiet" onClick={onRefresh} disabled={isRefreshing}>
              {isRefreshing ? <LoaderCircle className="auth-spinner" size={15} /> : <RefreshCw size={15} />}
              Check approval status
            </Button>
          )}
          {onSignOut && <Button variant="secondary" onClick={onSignOut}>Sign out</Button>}
        </div>
      </Card>
    </main>
  );
}

function routeForProfile(session, profile) {
  if (!profile) return "/account-configuration-error";

  const emailConfirmed = Boolean(
    session?.user?.email_confirmed_at || session?.user?.confirmed_at,
  );
  if (!emailConfirmed) return "/verification-pending";
  if (profile.role === "lecturer_pending") return "/verification-pending";
  if (profile.account_status === "pending") return "/verification-pending";
  if (profile.account_status === "suspended") return "/account-suspended";
  if (profile.account_status !== "active") return "/account-configuration-error";

  const roleRoute = {
    student: "/student/dashboard",
    lecturer: "/lecturer/dashboard",
    administrator: "/admin/dashboard",
  };
  return roleRoute[profile.role] ?? "/account-configuration-error";
}

function roleForPath(path) {
  if (path.startsWith("/student/")) return "student";
  if (path.startsWith("/lecturer/")) return "lecturer";
  if (path.startsWith("/admin/")) return "administrator";
  return null;
}

const pendingProfileReads = new Map();

function readOwnProfile(userId) {
  const pendingRead = pendingProfileReads.get(userId);
  if (pendingRead) return pendingRead;

  const query = supabase
    .from("profiles")
    .select("full_name, admission_number, role, account_status")
    .eq("id", userId)
    .maybeSingle();
  const request = query.then((response) => response);
  pendingProfileReads.set(userId, request);
  const clearPendingRead = () => {
    if (pendingProfileReads.get(userId) === request) {
      pendingProfileReads.delete(userId);
    }
  };
  request.then(clearPendingRead, clearPendingRead);

  return request;
}

export default function App() {
  const [path, setPath] = useState(getCurrentPage);
  const [authSession, setAuthSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(supabase));
  const [profileState, setProfileState] = useState({
    userId: null,
    profile: null,
    loading: false,
    error: null,
  });
  const [studentAccess, setStudentAccess] = useState({ userId: null, checked: false, allowed: false, error: null });

  // Restore the Supabase session and keep React in sync with auth changes.
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return undefined;
    }

    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      setAuthSession(error ? null : data.session);
      setAuthLoading(false);
    }).catch(() => {
      if (!active) return;
      setAuthSession(null);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setAuthSession(session);
      setAuthLoading(false);
      if (event === "PASSWORD_RECOVERY") {
        const recoveryUrl = new URL(window.location.href);
        recoveryUrl.searchParams.set("page", "password-reset");
        window.history.replaceState(
          {},
          "",
          `${recoveryUrl.pathname}${recoveryUrl.search}`,
        );
        setPath("/password-reset");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Load the caller's own profile; RLS prevents reading another user's row.
  useEffect(() => {
    if (!supabase || !authSession?.user?.id) {
      setProfileState({ userId: null, profile: null, loading: false, error: null });
      return undefined;
    }

    let active = true;
    const userId = authSession.user.id;
    setProfileState({ userId, profile: null, loading: true, error: null });
    readOwnProfile(userId)
      .then(({ data, error }) => {
        if (!active) return;
        setProfileState({
          userId,
          profile: data,
          loading: false,
          error: error
            ? "We could not load your account profile. Please contact the College office for help."
            : null,
        });
      })
      .catch(() => {
        if (active) {
          setProfileState({
            userId,
            profile: null,
            loading: false,
            error: "We could not load your account profile. Please contact the College office for help.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [authSession?.user?.id]);

  // A previously issued Auth session must still have an active, explicitly linked roster record.
  useEffect(() => {
    const userId = authSession?.user?.id;
    if (!supabase || !userId || profileState.userId !== userId || profileState.loading || profileState.profile?.role !== "student") {
      if (!userId || profileState.profile?.role !== "student") {
        setStudentAccess({ userId: null, checked: false, allowed: false, error: null });
      }
      return undefined;
    }

    let active = true;
    setStudentAccess({ userId, checked: false, allowed: false, error: null });
    supabase.rpc("student_portal_session_valid")
      .then(({ data, error }) => {
        if (!active) return;
        setStudentAccess({
          userId,
          checked: true,
          allowed: !error && data === true,
          error: error ? "Student roster access could not be verified. Apply the student authentication migrations and try again." : null,
        });
      })
      .catch(() => {
        if (active) setStudentAccess({ userId, checked: true, allowed: false, error: "Student roster access could not be verified. Try again or contact the College office." });
      });
    return () => { active = false; };
  }, [authSession?.user?.id, profileState.userId, profileState.loading, profileState.profile?.role, profileState.profile?.account_status]);

  // Keep the visible page in sync when browser back/forward navigation is used.
  useEffect(() => {
    const handlePopState = () => {
      setPath(getCurrentPage());
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Each query-based page opens at its own top edge instead of keeping the
  // previous page's scroll position when switching between home, login and registration.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [path]);

  const navigateTo = (destination, courseId = null) => {
    const currentCourseId = new URL(window.location.href).searchParams.get("id");
    if (path !== destination || (destination === "/course" && String(courseId ?? "") !== String(currentCourseId ?? ""))) {
      const url = new URL(window.location.href);

      if (destination === "/") {
        url.searchParams.delete("page");
      } else {
        url.searchParams.set("page", destination.slice(1));
      }
      if (destination === "/course" && courseId) {
        url.searchParams.set("id", String(courseId));
      } else {
        url.searchParams.delete("id");
      }
      url.hash = "";

      window.history.pushState(
        {},
        "",
        `${url.pathname}${url.search}${url.hash}`,
      );
      setPath(destination);
    }

  };

  useEffect(() => {
    if (authLoading) return;
    if (!authSession) {
      if (
        roleForPath(path) ||
        path === "/verification-pending" ||
        path === "/account-suspended"
      ) {
        navigateTo("/login");
      }
      return;
    }
    if (path === "/password-reset") return;

    if (profileState.userId !== authSession.user.id || profileState.loading) return;

    const destination = profileState.error
      ? "/account-configuration-error"
      : routeForProfile(authSession, profileState.profile);
    const currentRole = roleForPath(path);
    const currentRoleRoot = currentRole === "administrator" ? "admin" : currentRole;
    const destinationRoleRoot = destination.startsWith("/admin/")
      ? "admin"
      : destination.split("/")[1];
    const isAdministratorLoginPage = path === "/admin-login";
    const isPublicAuthPage = ["/", "/login", "/student-login", "/admin-login", "/register"].includes(path);
    const isProtectedRolePage = Boolean(currentRole);

    if (
      (isPublicAuthPage && (!isAdministratorLoginPage || destination === "/admin/dashboard")) ||
      (isProtectedRolePage && currentRoleRoot !== destinationRoleRoot) ||
      (path.startsWith("/verification-") && destination !== path) ||
      (path.startsWith("/account-") && destination !== path)
    ) {
      navigateTo(destination);
    }
  }, [authLoading, authSession, profileState, path]);

  const openLogin = () => navigateTo("/login");
  const openStudentLogin = () => navigateTo("/student-login");
  const openAdminLogin = () => navigateTo("/admin-login");
  const openRegister = () => navigateTo("/register");

  const signIn = async ({ email, password, rememberMe = true, expectedRole = null }) => {
    if (!supabase) {
      return "Supabase is not configured. Check the VITE_SUPABASE values and restart the app.";
    }

    setRememberAuthSession(rememberMe);
    let data;
    let error;
    if (expectedRole === "student") {
      const { data: result, error: functionError } = await supabase.functions.invoke("student-login", {
        body: { identifier: email, password },
      });
      if (functionError) {
        let message = "Student sign in is not configured yet. Contact the College administrator.";
        try {
          const response = functionError.context;
          const body = response instanceof Response ? await response.json() : null;
          if (body?.error) message = body.error;
        } catch { /* Keep the safe configuration message. */ }
        return message;
      }
      if (result?.error) return result.error;
      const sessionResult = await supabase.auth.setSession({
        access_token: result.access_token,
        refresh_token: result.refresh_token,
      });
      data = sessionResult.data;
      error = sessionResult.error;
    } else {
      if (!email.includes("@")) return "Enter your institution email address.";
      const result = await supabase.auth.signInWithPassword({ email, password });
      data = result.data;
      error = result.error;
    }
    if (error) {
      if (error.message.toLowerCase().includes("email not confirmed")) {
        return "Confirm your email address using the link Supabase sent before signing in.";
      }
      if (error.message.toLowerCase().includes("invalid login credentials")) {
        return "Email or password is incorrect, or the email address still needs confirmation.";
      }
      return "We could not sign you in right now. Please try again or contact the College office.";
    }

    if (expectedRole === "administrator") {
      const { data: profile, error: profileError } = await readOwnProfile(data.user.id);
      const destination = profileError
        ? null
        : routeForProfile({ user: data.user }, profile);

      if (destination !== "/admin/dashboard") {
        await supabase.auth.signOut();
        return `This account does not have active College administrator access. Contact ${school.name} for help.`;
      }
    }

    if (expectedRole === "lecturer") {
      const { data: profile, error: profileError } = await readOwnProfile(data.user.id);
      const destination = profileError
        ? null
        : routeForProfile({ user: data.user }, profile);

      if (destination !== "/lecturer/dashboard") {
        await supabase.auth.signOut();
        return `This account does not have active College staff access. Students should use Student Login. Contact ${school.name} for help.`;
      }
    }

    // The auth listener restores the session; the profile guard selects the
    // role-specific route after the profile query finishes.
    return null;
  };

  const register = async (values) => {
    if (!supabase) {
      return {
        error: "Supabase is not configured. Check the VITE_SUPABASE values and restart the app.",
      };
    }

    if (values.accountType !== "student") {
      return {
        error: `Lecturer and staff access requires a College invitation and approval. Contact ${school.name} for an invitation.`,
      };
    }

    const { data: eligibility, error: eligibilityError } = await supabase.functions.invoke("student-registration-check", {
      body: {
        admissionNumber: values.identity.trim(),
        email: values.email.trim().toLowerCase(),
        fullName: values.fullName.trim(),
      },
    });
    if (eligibilityError) {
      let message = "Secure student eligibility checks are not deployed. Contact the College administrator.";
      try {
        const response = eligibilityError.context;
        const body = response instanceof Response ? await response.json() : null;
        if (body?.error) message = body.error;
      } catch { /* Keep the safe configuration message. */ }
      return { error: message };
    }
    if (!eligibility?.eligible) {
      return { error: eligibility?.error || "This student record is not eligible for portal registration." };
    }

    const redirectUrl = new URL(window.location.href);
    redirectUrl.searchParams.set("page", "student-login");
    redirectUrl.hash = "";

    const { data, error } = await supabase.auth.signUp({
      email: values.email.trim().toLowerCase(),
      password: values.password,
      options: {
        emailRedirectTo: redirectUrl.toString(),
        data: {
          full_name: values.fullName.trim(),
          admission_number: values.identity.trim(),
          phone: values.phone.trim(),
        },
      },
    });

    if (error) {
      const message = error.message.toLowerCase();
      if (message.includes("already registered") || message.includes("already been registered")) {
        return { error: "An account already uses this email. Sign in or request a password reset." };
      }
      if (message.includes("already linked") || message.includes("duplicate key") || error.code === "23505") {
        return { error: "This admission number or email is already linked to a portal account. Use Student Login or contact the College office." };
      }
      if (message.includes("student record is not eligible")) {
        return { error: "The admission number, registered email or active student status could not be verified. Contact the College office to check your record." };
      }
      if (message.includes("password") && message.includes("characters")) {
        return { error: "Choose a longer password that meets the account security requirements." };
      }
      return { error: `Supabase could not create the account: ${error.message}. If the details are correct, contact ${school.name} support.` };
    }

    if (data.session) {
      // The session/profile routing effect will send this account to its status page.
      return {};
    }

    return { needsEmailConfirmation: true };
  };

  const resetPassword = async (email) => {
    if (!supabase) {
      return "Supabase is not configured. Check the VITE_SUPABASE values and restart the app.";
    }

    const redirectUrl = new URL(window.location.href);
    redirectUrl.searchParams.set("page", "login");
    redirectUrl.hash = "";

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: redirectUrl.toString(),
    });

    return error
      ? "We could not request a password reset right now. Check the email address and try again."
      : null;
  };

  const updatePassword = async (password) => {
    if (!supabase) {
      return "Supabase is not configured. Check the VITE_SUPABASE values and restart the app.";
    }

    const { error } = await supabase.auth.updateUser({ password });
    if (error) return "We could not update your password. Request a new reset link and try again.";

    navigateTo("/login");
    return null;
  };

  const signOut = async () => {
    if (!supabase) return;
    const returnTo = profileState.profile?.role === "student" ? "/student-login" : "/login";
    const { error } = await supabase.auth.signOut();
    if (error) return;
    setAuthSession(null);
    setProfileState({ userId: null, profile: null, loading: false, error: null });
    navigateTo(returnTo);
  };

  const refreshProfile = async () => {
    if (!supabase || !authSession?.user?.id) return;
    const userId = authSession.user.id;
    setProfileState((current) => ({ ...current, loading: true, error: null }));
    try {
      const { data, error } = await readOwnProfile(userId);
      setProfileState({
        userId,
        profile: data,
        loading: false,
        error: error
          ? "We could not refresh your account status. Please contact the College office for help."
          : null,
      });
    } catch {
      setProfileState({
        userId,
        profile: null,
        loading: false,
        error: "We could not refresh your account status. Please contact the College office for help.",
      });
    }
  };

  const routeRole = roleForPath(path);
  const roleProfile = profileState.profile;
  const WorkspaceLayout = routeRole
    ? {
        student: StudentDashboardLayout,
        lecturer: LecturerDashboardLayout,
        administrator: AdminDashboardLayout,
      }[routeRole]
    : null;
  const dashboard = routeRole
    ? {
        student: <StudentDashboard profile={roleProfile} />,
        lecturer: <LecturerDashboard profile={roleProfile} />,
        administrator: (
          <AdministratorDashboard
            profile={roleProfile}
            onNavigate={navigateTo}
          />
        ),
      }[routeRole]
    : null;

  if (authLoading && (routeRole || path === "/login" || path === "/student-login" || path === "/admin-login")) {
    return (
      <AuthStatusPage
        title="Restoring your session"
        message={`Please wait while ${school.shortName} checks your sign-in.`}
      />
    );
  }

  if (routeRole) {
    if (!authSession) {
      return (
        <AuthStatusPage
          title="Sign in required"
          message="Sign in to access this protected workspace."
          onLogin={routeRole === "student" ? openStudentLogin : openLogin}
        />
      );
    }
    if (profileState.loading || profileState.userId !== authSession.user.id) {
      return (
        <AuthStatusPage
          title="Loading your workspace"
          message="Checking your College account and access."
        />
      );
    }
    if (profileState.error || !roleProfile) {
      return (
        <AuthStatusPage
          title="Account profile unavailable"
          message={
            profileState.error ||
            `We could not find a profile linked to this account. Contact ${school.name} for help.`
          }
          onSignOut={signOut}
        />
      );
    }
    if (routeRole === "student" && (studentAccess.userId !== authSession.user.id || !studentAccess.checked)) {
      return <AuthStatusPage title="Verifying student access" message="Checking your active College student record." />;
    }
    if (routeRole === "student" && !studentAccess.allowed) {
      return <AuthStatusPage title="Student access restricted" message={studentAccess.error || `This account is not linked to an active student record. Contact ${school.name} for help.`} onSignOut={signOut} />;
    }
    const destinationRoot = routeForProfile(authSession, roleProfile).split("/")[1];
    const requestedRoot = routeRole === "administrator" ? "admin" : routeRole;

    if (destinationRoot !== requestedRoot) {
      return (
        <AuthStatusPage
          title="Checking your account access"
          message={`${school.shortName} is opening the workspace allowed for your account.`}
        />
      );
    }
    return (
      <WorkspaceLayout
        path={path}
        profile={roleProfile}
        onExit={signOut}
        onNavigate={navigateTo}
      >
        {dashboard}
      </WorkspaceLayout>
    );
  }

  if (authSession && path === "/verification-pending") {
    const emailConfirmed = Boolean(authSession.user.email_confirmed_at || authSession.user.confirmed_at);
    const pendingMessage = !emailConfirmed
      ? "Confirm your email using the link from Supabase. If the message is missing, check your spam folder or request a new confirmation email."
      : roleProfile?.role === "lecturer_pending"
        ? "Your email is confirmed. Lecturer and staff access still needs College approval before learning services are available."
        : "Your email is confirmed. The College must verify and activate your student account before protected learning services are available.";
    return (
      <AuthStatusPage
        title={emailConfirmed ? "College approval pending" : "Confirm your email"}
        message={pendingMessage}
        onSignOut={signOut}
        onRefresh={refreshProfile}
        isRefreshing={profileState.loading}
      />
    );
  }

  if (authSession && path === "/account-suspended") {
    return (
      <AuthStatusPage
        title="Account suspended"
        message={`This account is currently suspended. Contact ${school.name} for help.`}
        onSignOut={signOut}
      />
    );
  }

  if (authSession && path === "/account-configuration-error") {
    return (
      <AuthStatusPage
        title="Account configuration needs attention"
        message={
          profileState.error ||
          `Your ${school.name} profile is missing or has an unsupported role or status. Contact the College administrator. No access role was assigned automatically.`
        }
        onSignOut={signOut}
      />
    );
  }

  if (path === "/login") {
    return (
          <LoginPage
        isLecturerLogin
        onRegister={openRegister}
        onStudentLogin={openStudentLogin}
        onSignIn={signIn}
        onResetPassword={resetPassword}
        onAdminLogin={openAdminLogin}
      />
    );
  }

  if (path === "/student-login") {
    return (
      <LoginPage
        isStudentLogin
        onRegister={openRegister}
        onSignIn={signIn}
        onResetPassword={resetPassword}
        onAdminLogin={openAdminLogin}
      />
    );
  }

  if (path === "/admin-login") {
    return (
      <LoginPage
        isAdministratorLogin
        onStandardLogin={openLogin}
        onSignIn={signIn}
        onResetPassword={resetPassword}
      />
    );
  }

  if (path === "/password-reset") {
    return (
      <PasswordResetPage
        onUpdatePassword={updatePassword}
        onBackToLogin={openLogin}
      />
    );
  }

  if (path === "/register") {
    return (
      <CreateAccountPage
        onLogin={openStudentLogin}
        onHome={() => navigateTo("/")}
        onRegister={register}
        authConfigurationError={authConfigurationError}
      />
    );
  }

  if (["/about", "/academics", "/admissions", "/campus-life", "/news", "/contact", "/course"].includes(path)) {
    return (
      <CollegeInfoPage
        page={path}
        courseId={new URL(window.location.href).searchParams.get("id")}
        onNavigate={navigateTo}
        onLogin={openLogin}
        onStudentLogin={openStudentLogin}
        onStaffLogin={openLogin}
        onAdminLogin={openAdminLogin}
        onRegister={openRegister}
      />
    );
  }

  return (
    <HomePage
      onLogin={openStudentLogin}
      onStaffLogin={openLogin}
      onAdminLogin={openAdminLogin}
      onSignOut={signOut}
      onNavigate={navigateTo}
      onRegister={openRegister}
      user={authSession?.user ?? null}
      profile={roleProfile}
    />
  );
}

/** Use a query route so the login page also works on static GitHub Pages hosting. */
function getCurrentPage() {
  const url = new URL(window.location.href);
  const knownRoute = (candidate) => {
    const publicRoutes = [
      "/",
      "/login",
      "/student-login",
      "/admin-login",
      "/register",
      "/password-reset",
      "/verification-pending",
      "/account-suspended",
      "/account-configuration-error",
      "/about",
      "/academics",
      "/admissions",
      "/campus-life",
      "/news",
      "/contact",
      "/course",
    ];
    if (publicRoutes.includes(candidate)) return true;

    const role = roleForPath(candidate);
    return role && roleMeta[role].items.some(([, , destination]) => destination === candidate);
  };
  const queryRoute = url.searchParams.get("page");
  if (queryRoute) {
    const candidate = queryRoute === "home" ? "/" : `/${queryRoute.replace(/^\/+/, "")}`;
    if (knownRoute(candidate)) return candidate;
  }

  const directPath = url.pathname.replace(/\/$/, "") || "/";
  if (knownRoute(directPath)) return directPath;
  if (directPath.endsWith("/index.html") || directPath === "/") return "/";
  if (directPath.endsWith("/login")) return "/login";
  if (directPath.endsWith("/admin-login")) return "/admin-login";
  if (directPath.endsWith("/register")) return "/register";
  if (directPath.endsWith("/password-reset")) return "/password-reset";
  const directRoleRoute = `/${directPath.split("/").slice(-2).join("/")}`;
  if (knownRoute(directRoleRoute)) return directRoleRoute;
  return "/";
}
