import { Link } from "react-router";
import type { Role } from "@/types";
import { Bell, CalendarPlus, ShieldCheck, Vote, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { withRoleAliases } from "@/lib/roles";

const actions = [
  {
    href: "/dues-verification",
    label: "Verify dues",
    hint: "Review pending receipts",
    icon: ShieldCheck,
    roles: withRoleAliases("admin", "superadmin", "dues_admin"),
  },
  {
    href: "/laps-events",
    label: "Create event",
    hint: "Publish a programme date",
    icon: CalendarPlus,
    roles: withRoleAliases("admin", "superadmin", "content_editor"),
  },
  {
    href: "/laps-notifications",
    label: "Broadcast",
    hint: "Message the association",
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

const QuickActions = ({
  role,
  variant = "pills",
}: {
  role: Role | null | undefined;
  variant?: "pills" | "tasks";
}) => {
  const visible = actions.filter((action) => role && action.roles.includes(role));
  if (visible.length === 0) return null;

  if (variant === "tasks") {
    return (
      <ul className="space-y-3">
        {visible.map((action) => (
          <li key={action.href}>
            <Link
              to={action.href}
              className="flex items-center gap-3 rounded-2xl bg-white/8 px-3 py-3 transition hover:bg-white/12"
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-white/10 text-white">
                <action.icon className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-white">{action.label}</span>
                <span className="block text-xs text-white/55">{action.hint}</span>
              </span>
              <ArrowUpRight className="size-4 text-white/50" />
            </Link>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {visible.map((action) => (
        <Link
          key={action.href}
          to={action.href}
          className={cn(
            "inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white px-3.5 py-2 text-sm font-medium text-primary shadow-sm transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md dark:border-white/15 dark:bg-white/10 dark:text-foreground dark:hover:border-white/25",
          )}
        >
          <action.icon className="size-4" />
          {action.label}
        </Link>
      ))}
    </div>
  );
};

export default QuickActions;
