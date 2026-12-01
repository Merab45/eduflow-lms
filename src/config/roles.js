import {
  BookMarked,
  BookOpen,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  MonitorCheck,
  Settings,
  ShieldCheck,
  UsersRound,
} from "lucide-react";

// Central role metadata keeps workspace labels, icons and navigation consistent.
export const roleMeta = {
  student: {
    label: "Student",
    icon: GraduationCap,
    subtitle: "Your learning, all in one place",
    items: [
      ["Overview", LayoutDashboard],
      ["My courses", BookOpen],
      ["Assignments", ClipboardCheck],
      ["Exams", MonitorCheck],
      ["Results", ChartNoAxesColumnIncreasing],
      ["Attendance", CalendarDays],
    ],
  },
  lecturer: {
    label: "Lecturer",
    icon: BookMarked,
    subtitle: "Teach, guide and inspire",
    items: [
      ["Overview", LayoutDashboard],
      ["My courses", BookOpen],
      ["Assignments", ClipboardCheck],
      ["Exams", MonitorCheck],
      ["Students", UsersRound],
      ["Attendance", CalendarDays],
    ],
  },
  administrator: {
    label: "Administrator",
    icon: ShieldCheck,
    subtitle: "Institution overview",
    items: [
      ["Overview", LayoutDashboard],
      ["Users", UsersRound],
      ["Courses", BookOpen],
      ["Exams", MonitorCheck],
      ["Results", ChartNoAxesColumnIncreasing],
      ["Settings", Settings],
    ],
  },
};
