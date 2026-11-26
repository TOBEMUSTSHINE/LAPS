import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import type { Role } from "@/types";
import { roleLabel as labelForRole } from "@/lib/roles";

export function roleLabel(role: Role) {
  return labelForRole(role);
}

export function FieldCard({
  label,
  icon: Icon,
  children,
}: {
  label: string;
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-black/6 bg-muted/40 p-3 dark:border-white/10 dark:bg-white/5">
      <div className="mb-2.5 flex items-center gap-2">
        <span className="flex size-7 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-3.5" />
        </span>
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
      </div>
      {children}
    </div>
  );
}