import type { LucideIcon } from "lucide-react";
import {
  Brain,
  CalendarDays,
  GraduationCap,
  BookOpen,
  FileText,
  Gauge,
  LayoutGrid,
  ScrollText,
  Settings2,
  Trophy,
  Vote,
  Wallet,
} from "lucide-react";
import type { Role } from "@/types";
import { withRoleAliases } from "@/lib/roles";
import { navConfig } from "@/components/navigation/nav-config";

export type AdminNavTab = {
  to: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  end?: boolean;
  roles: Role[];
};

const platformRoles = [...navConfig.navMain[0].allowedRoles] as Role[];
const contentRoles = withRoleAliases(
  "admin",
  "superadmin",
  "content_editor",
  "editor_in_chief",
);
const academicRoles = withRoleAliases(
  "admin",
  "superadmin",
  "academic_admin",
  "academic_officer",
);
const electionRoles = withRoleAliases(
  "admin",
  "superadmin",
  "election_admin",
  "electoral_commissioner",
);
const duesRoles = withRoleAliases(
  "admin",
  "superadmin",
  "dues_admin",
  "finance_secretary",
);
const memberRoles = withRoleAliases(
  "admin",
  "superadmin",
  "academic_admin",
  "academic_officer",
  "dues_admin",
  "finance_secretary",
);
const officerRoles = withRoleAliases(
  "editor_in_chief",
  "content_editor",
  "academic_officer",
  "academic_admin",
  "electoral_commissioner",
  "election_admin",
  "finance_secretary",
  "dues_admin",
);

/** Full staff destinations — used by top bar (desktop) and bottom tabs (mobile). */
export const adminNavTabs: AdminNavTab[] = [
  {
    to: "/dashboard",
    label: "Dashboard",
    shortLabel: "Home",
    icon: LayoutGrid,
    end: true,
    roles: platformRoles,
  },
  {
    to: "/students",
    label: "Students",
    shortLabel: "Students",
    icon: GraduationCap,
    roles: memberRoles,
  },
  {
    to: "/dues-verification",
    label: "Dues",
    shortLabel: "Dues",
    icon: Wallet,
    roles: duesRoles,
  },
  {
    to: "/laps-elections",
    label: "Elections",
    shortLabel: "Vote",
    icon: Vote,
    roles: electionRoles,
  },
  {
    to: "/laps-events",
    label: "Events",
    shortLabel: "Events",
    icon: CalendarDays,
    roles: contentRoles,
  },
  {
    to: "/laps-resources",
    label: "Learning",
    shortLabel: "Learn",
    icon: BookOpen,
    roles: academicRoles,
  },
  {
    to: "/laps-ai-study",
    label: "AI study",
    shortLabel: "AI",
    icon: Brain,
    roles: academicRoles,
  },
  {
    to: "/laps-quizzes",
    label: "Quiz & Competitions",
    shortLabel: "Quiz",
    icon: Trophy,
    roles: academicRoles,
  },
  {
    to: "/laps-articles",
    label: "Articles",
    shortLabel: "News",
    icon: FileText,
    roles: contentRoles,
  },
  {
    to: "/laps-command",
    label: "Command",
    shortLabel: "Cmd",
    icon: Gauge,
    roles: ["admin", "superadmin"],
  },
  {
    to: "/app",
    label: "Student app",
    shortLabel: "Student",
    icon: LayoutGrid,
    roles: officerRoles,
  },
  {
    to: "/activities-log",
    label: "Activity",
    shortLabel: "Activity",
    icon: ScrollText,
    roles: ["admin", "superadmin"],
  },
  {
    to: "/laps-settings",
    label: "Settings",
    shortLabel: "Settings",
    icon: Settings2,
    roles: ["admin", "superadmin"],
  },
];

export function adminTabsForRole(role?: string | null) {
  const current = (role as Role) || "admin";
  return adminNavTabs.filter((tab) => tab.roles.includes(current));
}
