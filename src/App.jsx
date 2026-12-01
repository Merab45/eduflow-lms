import { useEffect, useState } from "react";
import {
  ArrowRight,
  Bell,
  ChevronDown,
  CircleHelp,
  Construction,
  Eye,
  LockKeyhole,
  LoaderCircle,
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
import { authConfigurationError, supabase } from "./lib/supabase.js";
import CreateAccountPage from "./pages/CreateAccountPage.jsx";
import HomePage from "./pages/HomePage.jsx";

/** Public sign-in interface connected to Supabase Auth. */
function LoginPage({ onPreview, onRegister, onSignIn, onResetPassword }) {
  const [notice, setNotice] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setNotice("");

    try {
      const formData = new FormData(event.currentTarget);
      const error = await onSignIn({
        email: email.trim(),
        password: formData.get("password"),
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
      setNotice("Enter your email address first to request a password reset.");
      return;
    }

    setIsSubmitting(true);
    setNotice("");

    try {
      const error = await onResetPassword(email.trim());
      setNotice(
        error || "If that address has an EduFlow account, password reset instructions are on the way.",
      );
    } catch {
      setNotice("We could not reach the authentication service. Try again.");
    } finally {
      setIsSubmitting(false);
    }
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

          {authConfigurationError && (
            <div className="form-notice auth-configuration-notice" role="status">
              {authConfigurationError}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <TextField
              label="Email address"
              icon={Mail}
              type="email"
              placeholder="you@college.ac.ke"
              autoComplete="email"
              name="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <TextField
              label="Password"
              icon={LockKeyhole}
              type="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              name="password"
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

          <p className="auth-switch-link">
            Don&apos;t have an account?{" "}
            <button type="button" onClick={onRegister}>
              Create one
            </button>
          </p>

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
              <p>Use a strong password for your EduFlow account.</p>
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
  const [authSession, setAuthSession] = useState(null);
  const [authProfile, setAuthProfile] = useState(null);

  // Restore the Supabase session and keep React in sync with auth changes.
  useEffect(() => {
    if (!supabase) return undefined;

    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (active && !error) setAuthSession(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setAuthSession(session);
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

  // The database policy only returns the signed-in user's own profile.
  useEffect(() => {
    if (!supabase || !authSession?.user?.id) {
      setAuthProfile(null);
      return undefined;
    }

    let active = true;
    supabase
      .from("profiles")
      .select("full_name, role, account_status")
      .eq("id", authSession.user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (active) setAuthProfile(data);
      });

    return () => {
      active = false;
    };
  }, [authSession?.user?.id]);

  // Keep the visible page in sync when browser back/forward navigation is used.
  useEffect(() => {
    const handlePopState = () => {
      setRole(null);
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

  const navigateTo = (destination) => {
    if (path !== destination) {
      const url = new URL(window.location.href);

      if (destination === "/") {
        url.searchParams.delete("page");
      } else {
        url.searchParams.set("page", destination.slice(1));
      }
      url.hash = "";

      window.history.pushState(
        {},
        "",
        `${url.pathname}${url.search}${url.hash}`,
      );
      setPath(destination);
    }

    setRole(null);
  };

  useEffect(() => {
    if (authSession && (path === "/login" || path === "/register")) {
      navigateTo("/");
    }
  }, [authSession, path]);

  const openLogin = () => navigateTo("/login");
  const openRegister = () => navigateTo("/register");

  const signIn = async ({ email, password }) => {
    if (!supabase) {
      return "Supabase is not configured. Check the VITE_SUPABASE values and restart the app.";
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      if (error.message.toLowerCase().includes("email not confirmed")) {
        return "Confirm your email address using the link Supabase sent before signing in.";
      }
      if (error.message.toLowerCase().includes("invalid login credentials")) {
        return "Email or password is incorrect, or the email address still needs confirmation.";
      }
      return error.message;
    }

    navigateTo("/");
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
        error: "Lecturer account creation requires a verified institution invitation and approval workflow. Please contact your institution administrator.",
      };
    }

    const redirectUrl = new URL(window.location.href);
    redirectUrl.searchParams.set("page", "login");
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

    if (error) return { error: error.message };

    if (data.session) {
      navigateTo("/");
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

    return error?.message ?? null;
  };

  const updatePassword = async (password) => {
    if (!supabase) {
      return "Supabase is not configured. Check the VITE_SUPABASE values and restart the app.";
    }

    const { error } = await supabase.auth.updateUser({ password });
    if (error) return error.message;

    navigateTo("/");
    return null;
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setAuthProfile(null);
    navigateTo("/");
  };

  if (role) return <RolePreview roleKey={role} onExit={() => setRole(null)} />;
  if (path === "/login") {
    return (
      <LoginPage
        onPreview={setRole}
        onRegister={openRegister}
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
        onLogin={openLogin}
        onHome={() => navigateTo("/")}
        onRegister={register}
        authConfigurationError={authConfigurationError}
      />
    );
  }

  return (
    <HomePage
      onLogin={openLogin}
      onSignOut={signOut}
      user={authSession?.user ?? null}
      profile={authProfile}
    />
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

  if (
    url.searchParams.get("page") === "register" ||
    url.pathname.endsWith("/register")
  ) {
    return "/register";
  }

  if (
    url.searchParams.get("page") === "password-reset" ||
    url.pathname.endsWith("/password-reset")
  ) {
    return "/password-reset";
  }

  return url.pathname;
}
