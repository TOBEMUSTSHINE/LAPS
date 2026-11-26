import { Link } from "react-router";
import {
  ArrowUpRight,
  Bell,
  CalendarPlus,
  ShieldCheck,
  Vote,
} from "lucide-react";
import { DashCard } from "@/components/dashboard/shell";
import type { Role } from "@/types";
import { withRoleAliases } from "@/lib/roles";

const actions = [
  {
    href: "/dues-verification",
    label: "Verify dues receipts",
    hint: "Clear pending payments",
    icon: ShieldCheck,
    roles: withRoleAliases("admin", "superadmin", "dues_admin"),
  },
  {
    href: "/laps-events",
    label: "Publish an event",
    hint: "Congress, clinic, or social",
    icon: CalendarPlus,
    roles: withRoleAliases("admin", "superadmin", "content_editor"),
  },
  {
    href: "/laps-notifications",
    label: "Broadcast message",
    hint: "Reach the association",
    icon: Bell,
    roles: ["admin", "superadmin"] as Role[],
  },
  {
    href: "/laps-elections",
    label: "Manage election",
    hint: "Open or close ballots",
    icon: Vote,
    roles: withRoleAliases("admin", "superadmin", "election_admin"),
  },
];

export default function ExecutiveTasks({
  role,
  delay = 0,
}: {
  role?: Role | null;
  delay?: number;
}) {
  const visible = actions.filter((a) => role && a.roles.includes(role));

  return (
    <DashCard dark className="flex h-full flex-col" delay={delay}>
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-white">Executive tasks</h2>
          <p className="text-xs text-white/50">
            {visible.length} shortcuts for your role
          </p>
        </div>
      </div>

      <ul className="space-y-2.5">
        {visible.map((action) => (
          <li key={action.href}>
            <Link
              to={action.href}
              className="flex items-center gap-3 rounded-[18px] bg-white/6 px-3 py-3 transition hover:bg-white/10"
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-white/10 text-white">
                <action.icon className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-white">
                  {action.label}
                </span>
                <span className="block truncate text-xs text-white/45">
                  {action.hint}
                </span>
              </span>
              <ArrowUpRight className="size-4 text-white/35" />
            </Link>
          </li>
        ))}
        {visible.length === 0 ? (
          <p className="rounded-[18px] bg-white/6 px-3 py-8 text-center text-sm text-white/50">
            No executive shortcuts for this role.
          </p>
        ) : null}
      </ul>
    </DashCard>
  );
}
