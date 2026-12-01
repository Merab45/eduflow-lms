import RoleDashboardHome from "../pages/RoleDashboardHome.jsx";

// Lecturer-specific overview; course management data is a future phase.
export default function LecturerDashboard({ profile }) {
  return <RoleDashboardHome roleKey="lecturer" profile={profile} />;
}
