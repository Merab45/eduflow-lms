import {
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  ClipboardCheck,
  Eye,
  ShieldCheck,
  Sparkles,
  BookOpen,
} from "lucide-react";
import { Card, DataTable } from "../components/ui.jsx";
import { roleMeta } from "../config/roles.js";

// Shared zero-data overview used by each role until real LMS services exist.
export default function RoleDashboardHome({ roleKey }) {
  const role = roleMeta[roleKey];
  const RoleIcon = role.icon;
  const headlines = {
    student: "Your learning journey starts here.",
    lecturer: "Your teaching workspace is taking shape.",
    administrator: "Your institution workspace is taking shape.",
  };
  const areaTitle = {
    student: "My courses",
    lecturer: "My teaching areas",
    administrator: "Institution activity",
  };
  const columns =
    roleKey === "administrator"
      ? ["AREA", "STATUS", "RECORDS"]
      : ["COURSE", "LECTURER", "STATUS"];
  const metrics = [
    ["Courses", "Course data will appear here", BookOpen],
    ["Assignments", "Submission activity will appear here", ClipboardCheck],
    [
      "Academic progress",
      "Results will appear here",
      ChartNoAxesColumnIncreasing,
    ],
    ["Attendance", "Attendance records will appear here", CalendarDays],
  ];

  return (
    <>
      <section className="welcome-banner">
        <div>
          <span className="eyebrow-label">
            <RoleIcon size={14} /> {role.label.toUpperCase()} WORKSPACE
          </span>
          <h1>{headlines[roleKey]}</h1>
          <p>
            {role.subtitle}. This is an interface preview; live college data
            will appear once services are connected.
          </p>
          <div className="preview-banner-tag">
            <Eye size={13} /> Interface preview only <span>·</span> No data
            connection
          </div>
        </div>
        <div className="welcome-art">
          <div className="art-circle">
            <RoleIcon size={42} />
          </div>
          <span className="art-spark spark-a">✦</span>
          <span className="art-spark spark-b">✳</span>
        </div>
      </section>
      <div className="dashboard-section-heading">
        <div>
          <h2>Workspace overview</h2>
          <p>
            Your key areas will appear here when the LMS features are connected.
          </p>
        </div>
        <span className="not-live-badge">
          <span /> NOT LIVE
        </span>
      </div>
      <div className="metric-grid">
        {metrics.map(([title, sub, Icon]) => (
          <Card key={title} className="metric-card">
            <div className="metric-top">
              <span className="metric-icon">
                <Icon size={18} />
              </span>
              <span className="placeholder-value">— —</span>
            </div>
            <b>{title}</b>
            <small>{sub}</small>
          </Card>
        ))}
      </div>
      <div className="lower-grid">
        <Card className="activity-card">
          <div className="card-title-row">
            <div>
              <h3>{areaTitle[roleKey]}</h3>
              <p>Course and activity records will appear here</p>
            </div>
            <span className="outline-tag">COMING LATER</span>
          </div>
          <DataTable
            columns={columns}
            rows={[]}
            empty="No connected data yet. This table will be populated in a future phase."
          />
        </Card>
        <Card className="next-card">
          <div className="next-icon">
            <Sparkles size={17} />
          </div>
          <span className="eyebrow-label">WHAT’S NEXT</span>
          <h3>Your LMS, built in stages.</h3>
          <p>
            We’re starting with the application foundation. Future phases can
            connect courses, assignments, exams, results and attendance.
          </p>
          <div className="next-list">
            <span>
              <i /> Courses &amp; learning materials
            </span>
            <span>
              <i /> Assessment &amp; academic records
            </span>
            <span>
              <i /> Institution administration
            </span>
          </div>
        </Card>
      </div>
      <div className="foundation-note">
        <ShieldCheck size={16} />
        <span>
          <b>Sample interface only.</b> This preview contains no student or
          institutional records. Live courses, assessments and results are not
          connected yet.
        </span>
      </div>
    </>
  );
}
