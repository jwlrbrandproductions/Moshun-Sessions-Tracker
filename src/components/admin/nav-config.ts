import {
  LayoutDashboard,
  Users,
  Clapperboard,
  Send,
  Inbox,
  Megaphone,
  Sparkles,
  CalendarDays,
  BarChart3,
  Handshake,
  ListChecks,
  LayoutTemplate,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const ADMIN_NAV: NavItem[] = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Artists", href: "/admin/artists", icon: Users },
  { label: "Sessions", href: "/admin/sessions", icon: Clapperboard },
  { label: "Invitations", href: "/admin/invitations", icon: Send },
  { label: "Submissions", href: "/admin/submissions", icon: Inbox },
  { label: "Outreach", href: "/admin/outreach", icon: Megaphone },
  { label: "Content", href: "/admin/content", icon: Sparkles },
  { label: "Calendar", href: "/admin/calendar", icon: CalendarDays },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { label: "Partners", href: "/admin/partners", icon: Handshake },
  { label: "Tasks", href: "/admin/tasks", icon: ListChecks },
  { label: "Templates", href: "/admin/templates", icon: LayoutTemplate },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];
