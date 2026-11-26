import { Link } from "react-router";
import { useState } from "react";
import { ChevronDown, Laptop, ShieldCheck, Users, Wallet } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DashCard } from "@/components/dashboard/shell";
import { cn } from "@/lib/utils";
import type { User } from "@/types";

type Row = {
  id: string;
  title: string;
  subtitle?: string;
  count?: number;
  href?: string;
  icon: React.ElementType;
  members?: User[];
};

export default function OpsAccordion({
  provisional,
  pendingDues,
  provisionalTotal,
  delay = 0,
}: {
  provisional: User[];
  pendingDues: number;
  /** Full membership provisional count from stats API (not the page slice). */
  provisionalTotal?: number;
  delay?: number;
}) {
  const [openId, setOpenId] = useState<string>("provisional");

  const rows: Row[] = [
    {
      id: "provisional",
      title: "Provisional matric",
      subtitle: "Awaiting number verification",
      count: provisionalTotal ?? provisional.length,
      href: "/students",
      icon: Users,
      members: provisional.slice(0, 4),
    },
    {
      id: "dues",
      title: "Pending dues receipts",
      subtitle: "Ready for executive review",
      count: pendingDues,
      href: "/dues-verification",
      icon: Wallet,
    },
    {
      id: "access",
      title: "AI study access",
      subtitle: "Unlock after dues clearance",
      href: "/laps-ai-study",
      icon: Laptop,
    },
    {
      id: "verify",
      title: "Verification desk",
      subtitle: "Approve matric and receipts",
      href: "/dues-verification",
      icon: ShieldCheck,
    },
  ];

  return (
    <DashCard className="space-y-2 p-3 md:p-3" delay={delay}>
      {rows.map((row) => {
        const open = openId === row.id;
        return (
          <div
            key={row.id}
            className={cn(
              "overflow-hidden rounded-[22px] border transition",
              open
                ? "border-primary/15 bg-muted/60 dark:bg-white/5"
                : "border-transparent bg-transparent",
            )}
          >
            <button
              type="button"
              className="flex w-full items-center gap-3 px-3 py-3 text-left"
              onClick={() => setOpenId(open ? "" : row.id)}
            >
              <span className="flex size-10 items-center justify-center rounded-2xl bg-background text-primary shadow-sm dark:bg-white/10">
                <row.icon className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{row.title}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {row.subtitle}
                </span>
              </span>
              {typeof row.count === "number" ? (
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                  {row.count}
                </span>
              ) : null}
              <ChevronDown
                className={cn(
                  "size-4 text-muted-foreground transition",
                  open && "rotate-180",
                )}
              />
            </button>

            {open ? (
              <div className="space-y-3 px-3 pb-3">
                {row.members?.length ? (
                  <ul className="space-y-2">
                    {row.members.map((member) => (
                      <li
                        key={member._id}
                        className="flex items-center gap-2.5 rounded-2xl bg-background px-2.5 py-2 dark:bg-white/10"
                      >
                        <Avatar className="size-8">
                          <AvatarImage src={member.image || undefined} />
                          <AvatarFallback className="text-[10px]">
                            {member.name
                              .split(" ")
                              .map((p) => p[0])
                              .join("")
                              .slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{member.name}</p>
                          <p className="truncate text-[11px] text-muted-foreground">
                            {member.pendingMatricNumber ||
                              member.matricNumber ||
                              "No matric yet"}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-2xl bg-background px-3 py-4 text-center text-xs text-muted-foreground dark:bg-white/10">
                    {row.count === 0
                      ? "Nothing waiting in this queue."
                      : "Open the module to manage this area."}
                  </p>
                )}
                {row.href ? (
                  <Link
                    to={row.href}
                    className="block text-center text-xs font-semibold text-primary"
                  >
                    Open module
                  </Link>
                ) : null}
              </div>
            ) : null}
          </div>
        );
      })}
    </DashCard>
  );
}
