import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  BookOpen,
  Building2,
  CheckCheck,
  GraduationCap,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  UsersRound,
} from "lucide-react";
import { Button, Card } from "../components/ui.jsx";
import { school } from "../config/school.js";
import { supabase } from "../lib/supabase.js";

function OverviewMetric({ icon: Icon, label, value, note }) {
  return (
    <Card className="metric-card admin-overview-metric">
      <div className="metric-top">
        <span className="metric-icon"><Icon size={18} /></span>
        <span className="placeholder-value">{value ?? "—"}</span>
      </div>
      <b>{label}</b>
      <small>{note}</small>
    </Card>
  );
}

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function AdministratorDashboard({ profile, onNavigate }) {
  const [overview, setOverview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOverview = async () => {
    if (!supabase) {
      setError("Supabase is not configured for this environment.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");
    try {
      const { data, error: rpcError } = await supabase.rpc("admin_get_overview");
      if (rpcError) throw rpcError;
      setOverview(data);
    } catch {
      setError(
        "Administration data could not be loaded. Confirm the admin approval migration is applied and this account has active administrator access.",
      );
      setOverview(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const run = async () => {
      if (!supabase) {
        if (isMounted) {
          setError("Supabase is not configured for this environment.");
          setIsLoading(false);
        }
        return;
      }

      try {
        const { data, error: rpcError } = await supabase.rpc("admin_get_overview");
        if (!isMounted) return;
        if (rpcError) throw rpcError;
        setOverview(data);
        setError("");
      } catch {
        if (!isMounted) return;
        setError(
          "Administration data could not be loaded. Confirm the admin approval migration is applied and this account has active administrator access.",
        );
        setOverview(null);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    run();
    return () => {
      isMounted = false;
    };
  }, []);

  const activities = overview?.recent_activity ?? [];
  const displayValue = (value) =>
    isLoading ? "…" : error || !overview ? "—" : value ?? "0";
  const categoryCounts = [
    ["Students", overview?.total_students, overview != null],
    ["Lecturers", overview?.total_lecturers, overview != null],
    ["Courses", overview?.total_courses, overview?.course_data_available === true],
    ["Departments", overview?.total_departments, overview?.department_data_available === true],
  ];
  const chartMaximum = Math.max(
    1,
    ...categoryCounts.filter(([, , available]) => available).map(([, value]) => Number(value ?? 0)),
  );

  return (
    <>
      <section className="welcome-banner admin-welcome-banner">
        <div>
          <span className="eyebrow-label"><ShieldCheck size={14} /> ADMINISTRATION</span>
          <h1>Welcome back, {profile?.full_name?.trim() || "Administrator"}</h1>
          <p>Manage account approvals and view the {school.name} records.</p>
          <div className="preview-banner-tag"><ShieldCheck size={13} /> Verified administrator access</div>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="art-circle"><ShieldCheck size={42} /></div>
          <span className="art-spark spark-a">✦</span>
          <span className="art-spark spark-b">✳</span>
        </div>
      </section>

      <div className="dashboard-section-heading admin-heading-row">
        <div>
          <h2>College overview</h2>
          <p>Counts come from persistent student, lecturer, course and department records in Supabase.</p>
        </div>
        <Button variant="quiet" onClick={loadOverview} disabled={isLoading}>
          <RefreshCw size={15} className={isLoading ? "auth-spinner" : ""} />
          Refresh
        </Button>
      </div>

      {error && <div className="form-notice admin-notice" role="alert">{error}</div>}

      <div className="metric-grid admin-metric-grid" aria-live="polite">
        <OverviewMetric icon={GraduationCap} label="Total students" value={displayValue(overview?.total_students)} note="Records in the students table" />
        <OverviewMetric icon={UsersRound} label="Total lecturers" value={displayValue(overview?.total_lecturers)} note="Records in the lecturers table" />
        <OverviewMetric icon={BookOpen} label="Total courses" value={overview?.course_data_available ? displayValue(overview?.total_courses) : "—"} note="All course records" />
        <OverviewMetric icon={Building2} label="Total departments" value={overview?.department_data_available ? displayValue(overview?.total_departments) : "—"} note="All department records" />
        <OverviewMetric icon={UserCheck} label="Pending student approvals" value={displayValue(overview?.pending_student_approvals)} note="Awaiting college review" />
        <OverviewMetric icon={CheckCheck} label="Pending lecturer approvals" value={displayValue(overview?.pending_lecturer_approvals)} note="Awaiting college review" />
      </div>

      <Card className="admin-record-chart">
        <div className="admin-chart-heading">
          <div>
            <span className="eyebrow-label">LIVE DATABASE SNAPSHOT</span>
            <h3>College records at a glance</h3>
            <p>Counts below are returned by the authenticated Supabase administration overview.</p>
          </div>
          <span className="admin-chart-badge"><Activity size={14} /> Live totals</span>
        </div>
        {error ? (
          <div className="admin-chart-empty">Connect the administration database functions to view live record totals.</div>
        ) : (
          <div className="admin-chart-rows">
            {categoryCounts.map(([label, value, available]) => (
              <div className="admin-chart-row" key={label}>
                <span>{label}</span>
                <div className="admin-chart-track" aria-hidden="true">
                  <i style={{ width: available ? `${(Number(value ?? 0) / chartMaximum) * 100}%` : "0%" }} />
                </div>
                <strong>{isLoading ? "…" : available ? Number(value ?? 0).toLocaleString() : "—"}</strong>
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="lower-grid admin-lower-grid">
        <Card className="activity-card admin-activity-card">
          <div className="card-title-row">
            <div>
              <h3><Activity size={16} /> Recent account activity</h3>
              <p>Approval and rejection actions recorded by Supabase</p>
            </div>
            <span className="outline-tag">AUDIT</span>
          </div>
          {activities.length ? (
            <ul className="admin-activity-list">
              {activities.map((activity) => (
                <li key={`${activity.user_id}-${activity.reviewed_at}`}>
                  <span className={`activity-status-dot ${activity.action}`} />
                  <span>
                    <b>{activity.full_name || "Account"}</b> was {activity.action} by {activity.reviewed_by_name}.
                    <small>{formatDate(activity.reviewed_at)}</small>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="admin-empty-activity">
              <Activity size={20} />
              <p>{isLoading ? "Loading activity…" : error ? "Activity is unavailable until the admin migration is applied." : "No approval activity has been recorded yet."}</p>
            </div>
          )}
        </Card>

        <Card className="next-card admin-quick-actions">
          <span className="next-icon"><ShieldCheck size={17} /></span>
          <span className="eyebrow-label">QUICK ACTIONS</span>
          <h3>Keep the College moving</h3>
          <p>Review access requests and manage the College learning portal.</p>
          {[
            ["Review pending accounts", "/admin/approvals"],
            ["Manage students", "/admin/students"],
            ["Manage lecturers", "/admin/lecturers"],
            ["Open course management", "/admin/courses"],
          ].map(([label, route]) => (
            <button className="admin-quick-link" key={route} onClick={() => onNavigate(route)}>
              <span>{label}</span><ArrowRight size={15} />
            </button>
          ))}
        </Card>
      </div>
    </>
  );
}
