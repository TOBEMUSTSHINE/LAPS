import {
  CheckCircle2,
  Clock,
  AlertCircle,
  LogOut,
  Ban,
  GraduationCap,
  UserMinus,
} from "lucide-react";
import type { User, UserStatus } from "@/types";

export const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; icon?: any }
> = {
  active: {
    label: "Active",
    color:
      "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
    icon: CheckCircle2,
  },
  graduated: {
    label: "Graduated",
    color:
      "bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30",
    icon: GraduationCap,
  },
  on_leave: {
    label: "On leave",
    color:
      "bg-slate-100 text-slate-700 border-slate-200 dark:bg-white/10 dark:text-slate-200 dark:border-white/15",
    icon: Clock,
  },
  suspended: {
    label: "Suspended",
    color:
      "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
    icon: AlertCircle,
  },
  withdrawn: {
    label: "Withdrawn",
    color:
      "bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30",
    icon: UserMinus,
  },
  resigned: {
    label: "Resigned",
    color:
      "bg-stone-100 text-stone-700 border-stone-200 dark:bg-white/10 dark:text-stone-200 dark:border-white/15",
    icon: LogOut,
  },
  banned: {
    label: "Banned",
    color:
      "bg-red-100 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30",
    icon: Ban,
  },
};

/** Membership status for badges (ignores auth ban). */
export function membershipStatusConfig(status?: string | null) {
  return STATUS_CONFIG[status || "active"] || STATUS_CONFIG.active;
}

/**
 * Display status: auth bans take priority over membership lifecycle.
 * Ban is a separate Better Auth field with a duration — not a membership status value.
 */
export function displayStatusConfig(user: Pick<User, "status" | "banned">) {
  if (user.banned) return STATUS_CONFIG.banned;
  return membershipStatusConfig(user.status as UserStatus);
}
