import {
  BookOpen,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  ClipboardCheck,
  Eye,
  UsersRound,
} from "lucide-react";
import { Card } from "../components/ui.jsx";
import { roleMeta } from "../config/roles.js";
import { school } from "../config/school.js";

function EmptyPanel({ title, message, icon: Icon = BookOpen }) {
  return (
    <Card className="role-empty-panel">
      <span className="metric-icon"><Icon size={18} /></span>
      <h3>{title}</h3>
      <p>{message}</p>
    </Card>
  );
}

function Metric({ title, icon: Icon, note }) {
  return (
    <Card className="metric-card">
      <div className="metric-top">
        <span className="metric-icon"><Icon size={18} /></span>
        <span className="placeholder-value">—</span>
      </div>
      <b>{title}</b>
      <small>{note}</small>
    </Card>
  );
}

function Welcome({ roleKey, profile }) {
  const role = roleMeta[roleKey];
  const Icon = role.icon;
  const name = profile?.full_name?.trim() || "there";

  return (
    <section className="welcome-banner">
      <div>
        <span className="eyebrow-label">
          <Icon size={14} /> {role.label.toUpperCase()} WORKSPACE
        </span>
        <h1>Welcome back, {name}</h1>
        <p>{role.subtitle}. Your {school.shortName} workspace is ready.</p>
        {profile?.admission_number && roleKey === "student" && (
          <p className="identity-line">Admission number: {profile.admission_number}</p>
        )}
        <div className="preview-banner-tag">
          <Eye size={13} /> Account verified <span>·</span> LMS records not connected
        </div>
      </div>
      <div className="welcome-art" aria-hidden="true">
        <div className="art-circle"><Icon size={42} /></div>
        <span className="art-spark spark-a">✦</span>
        <span className="art-spark spark-b">✳</span>
      </div>
    </section>
  );
}

function StudentHome({ profile }) {
  return (
    <>
      <Welcome roleKey="student" profile={profile} />
      <div className="dashboard-section-heading">
        <div>
          <h2>Your learning</h2>
          <p>Course and academic activity will appear here when the college catalogue is connected.</p>
        </div>
        <span className="not-live-badge"><span /> WAITING FOR DATA</span>
      </div>
      <div className="metric-grid">
        <Metric title="Enrolled courses" icon={BookOpen} note="No course records loaded" />
        <Metric title="Pending assignments" icon={ClipboardCheck} note="No assignment records loaded" />
        <Metric title="Upcoming exams" icon={CalendarDays} note="No exam records loaded" />
        <Metric title="Academic progress" icon={ChartNoAxesColumnIncreasing} note="No results loaded" />
      </div>
      <div className="lower-grid">
        <EmptyPanel title="My courses" message="You have not been enrolled in any courses yet." />
        <EmptyPanel title="Recent learning activity" message="Your recent learning activity will appear here." icon={CalendarDays} />
      </div>
    </>
  );
}

function LecturerHome({ profile }) {
  return (
    <>
      <Welcome roleKey="lecturer" profile={profile} />
      <div className="dashboard-section-heading">
        <div>
          <h2>Teaching overview</h2>
          <p>Teaching assignments and student activity will appear after college records are connected.</p>
        </div>
        <span className="not-live-badge"><span /> WAITING FOR DATA</span>
      </div>
      <div className="metric-grid">
        <Metric title="Assigned courses" icon={BookOpen} note="No course assignments loaded" />
        <Metric title="Enrolled students" icon={UsersRound} note="No student records loaded" />
        <Metric title="To mark" icon={ClipboardCheck} note="No submissions loaded" />
        <Metric title="Upcoming exams" icon={CalendarDays} note="No exam records loaded" />
      </div>
      <div className="lower-grid">
        <EmptyPanel title="Assigned courses" message="You have not been assigned any courses yet." />
        <EmptyPanel title="Recent student submissions" message="Student submissions will appear here when assessment tools are connected." icon={ClipboardCheck} />
      </div>
    </>
  );
}

// Role-specific overviews intentionally show empty states until live LMS tables exist.
export default function RoleDashboardHome({ roleKey, profile }) {
  if (roleKey === "student") return <StudentHome profile={profile} />;
  return <LecturerHome profile={profile} />;
}
