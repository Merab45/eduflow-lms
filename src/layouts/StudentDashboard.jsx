import RoleDashboardHome from "../pages/RoleDashboardHome.jsx";

// Student-specific workspace overview using the authenticated student profile.
export default function StudentDashboard({ profile }) {
  return <RoleDashboardHome roleKey="student" profile={profile} />;
}
