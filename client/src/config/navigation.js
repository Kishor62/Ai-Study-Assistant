import {
  LayoutDashboard,
  FileText,
  ListChecks,
  MessageSquare,
  CalendarCheck,
  BarChart3,
} from "lucide-react";

export const navItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/notes", label: "AI Notes", icon: FileText },
  { path: "/quiz", label: "AI Quiz", icon: ListChecks },
  { path: "/chat", label: "Study Chat", icon: MessageSquare },
  { path: "/planner", label: "Study Planner", icon: CalendarCheck },
  { path: "/analytics", label: "Analytics", icon: BarChart3 },
];
