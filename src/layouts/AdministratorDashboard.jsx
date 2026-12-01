import RoleDashboardHome from "../pages/RoleDashboardHome.jsx";

// Administrator entry point; institution tools are reserved for a future phase.
export default function AdministratorDashboard() {
  return <RoleDashboardHome roleKey="administrator" />;
}
