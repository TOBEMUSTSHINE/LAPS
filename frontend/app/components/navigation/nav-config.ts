import type { Role } from "@/types";
import { LAPS_ADMIN_ROLES } from "@/types";
import { withRoleAliases } from "@/lib/roles";
import {
  LayoutGrid,
  Users,
  GraduationCap,
  ScrollText,
  Landmark,
  LifeBuoy,
  Send,
} from "lucide-react";

export interface NavItem {
  title: string;
  url: string;
  icon?: any;
  allowedRoles: Role[];
  items?: {
    title: string;
    url: string;
    allowedRoles?: Role[];
  }[];
}

const platformRoles: Role[] = [...LAPS_ADMIN_ROLES];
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
  "dues_admin",
  "finance_secretary",
  "academic_officer",
);

export const navConfig: {
  navMain: NavItem[];
  navAdmin: NavItem[];
  navSecondary: NavItem[];
} = {
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: LayoutGrid,
      allowedRoles: platformRoles,
      items: [
        { title: "Overview", url: "/dashboard" },
        {
          title: "Activities Log",
          url: "/activities-log",
          allowedRoles: ["admin", "superadmin"],
        },
      ],
    },
    {
      title: "Administrators",
      url: "/admins",
      icon: Users,
      allowedRoles: ["admin", "superadmin"],
      items: [{ title: "All Administrators", url: "/admins" }],
    },
    {
      title: "Students",
      url: "/students",
      icon: GraduationCap,
      allowedRoles: memberRoles,
      items: [{ title: "All Students", url: "/students" }],
    },
    {
      title: "Activities Log",
      url: "/activities-log",
      icon: ScrollText,
      allowedRoles: ["admin", "superadmin"],
      items: [{ title: "All activity", url: "/activities-log" }],
    },
  ],
  navAdmin: [
    {
      title: "LAPS",
      url: "/laps",
      icon: Landmark,
      allowedRoles: platformRoles,
      items: [
        {
          title: "Dues verification",
          url: "/dues-verification",
          allowedRoles: duesRoles,
        },
        {
          title: "Events",
          url: "/laps-events",
          allowedRoles: contentRoles,
        },
        {
          title: "Elections",
          url: "/laps-elections",
          allowedRoles: electionRoles,
        },
        {
          title: "Learning resources",
          url: "/laps-resources",
          allowedRoles: academicRoles,
        },
        {
          title: "AI study",
          url: "/laps-ai-study",
          allowedRoles: academicRoles,
        },
        {
          title: "Quiz & Competitions",
          url: "/laps-quizzes",
          allowedRoles: academicRoles,
        },
        {
          title: "Articles",
          url: "/laps-articles",
          allowedRoles: contentRoles,
        },
        {
          title: "Command Center",
          url: "/laps-command",
          allowedRoles: ["admin", "superadmin"],
        },
        {
          title: "Chat moderation",
          url: "/laps-chat-moderation",
          allowedRoles: withRoleAliases(
            "admin",
            "superadmin",
            "chat_moderator",
          ),
        },
        {
          title: "Sponsorship",
          url: "/laps-sponsorship",
          allowedRoles: ["admin", "superadmin"],
        },
        {
          title: "Anonymous complaints",
          url: "/laps-complaints",
          allowedRoles: ["admin", "superadmin"],
        },
        {
          title: "Notifications",
          url: "/laps-notifications",
          allowedRoles: ["admin", "superadmin"],
        },
        {
          title: "Association settings",
          url: "/laps-settings",
          allowedRoles: ["admin", "superadmin"],
        },
      ],
    },
  ],
  navSecondary: [
    {
      title: "Support",
      url: "/support",
      icon: LifeBuoy,
      allowedRoles: platformRoles,
    },
    {
      title: "Anonymous complaints",
      url: "/laps-complaints",
      icon: Send,
      allowedRoles: ["admin", "superadmin"],
    },
  ],
};

export function getRouteConfig(path: string, items: NavItem[]): NavItem | null {
  for (const item of items) {
    if (item.url === path) return item;
    if (item.items) {
      const found = item.items.find((sub) => sub.url === path);
      if (found)
        return {
          ...found,
          allowedRoles: found.allowedRoles || item.allowedRoles,
        } as NavItem;
    }
  }
  return null;
}
