import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export default function CriterionRow({
  icon: Icon,
  title,
  description,
  active,
  onToggle,
  children,
  delay = 0,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  active: boolean;
  onToggle: () => void;
  children?: ReactNode;
  delay?: number;
}) {
  return (
    <div
      className="election-rise rounded-2xl border border-black/6 bg-white/70 p-3.5 transition duration-300 dark:border-white/10 dark:bg-card/70"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start gap-2.5 sm:gap-3">
        <span
          className={cn(
            "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl transition duration-300 sm:size-9",
            active
              ? "bg-primary text-primary-foreground shadow-sm"
              : "bg-muted/80 text-muted-foreground",
          )}
        >
          <Icon className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2 sm:gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold">{title}</p>
              <p className="mt-0.5 text-pretty text-xs leading-relaxed text-muted-foreground">
                {description}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={active}
              onClick={onToggle}
              className={cn(
                "relative h-7 w-12 shrink-0 rounded-full transition-colors duration-300",
                active ? "bg-primary" : "bg-muted",
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow transition-transform duration-300",
                  active && "translate-x-5",
                )}
              />
            </button>
          </div>
          {active && children ? (
            <div className="election-expand mt-3">{children}</div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
