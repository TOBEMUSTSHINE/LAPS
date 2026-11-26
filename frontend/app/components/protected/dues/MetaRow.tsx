import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export function MetaRow({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2.5 py-2 sm:gap-3 sm:py-2.5">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-xl bg-muted/70 text-muted-foreground sm:size-8">
        <Icon className="size-3.5" />
      </span>
      <span className="min-w-0 flex-1 text-xs text-muted-foreground sm:text-sm">
        {label}
      </span>
      <div className="max-w-[58%] text-right text-xs font-semibold text-foreground sm:text-sm">
        {children}
      </div>
    </div>
  );
}