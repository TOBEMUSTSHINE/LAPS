import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function SectionShell({
  open,
  title,
  subtitle,
  icon: Icon,
  onToggle,
  children,
  badge,
}: {
  open: boolean;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  onToggle: () => void;
  children: ReactNode;
  badge?: string;
}) {
  return (
    <section className="min-w-0 overflow-hidden rounded-3xl border border-black/6 bg-white/90 shadow-[0_16px_40px_-32px_rgba(15,23,42,0.45)] dark:border-white/10 dark:bg-card/90">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-start gap-3 px-3 py-3.5 text-left sm:items-center sm:px-5 sm:py-4"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary sm:size-10">
          <Icon className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold sm:text-base">{title}</h2>
            {badge ? (
              <Badge variant="outline" className="rounded-full text-[10px]">
                {badge}
              </Badge>
            ) : null}
          </div>
          <p className="mt-0.5 text-pretty text-xs leading-relaxed text-muted-foreground">
            {subtitle}
          </p>
        </div>
        <ChevronDown
          className={cn(
            "mt-1 size-4 shrink-0 text-muted-foreground transition-transform duration-300 sm:mt-0",
            open && "rotate-180",
          )}
        />
      </button>
      <div
        className={cn(
          "grid transition-[grid-template-rows] duration-300 ease-out",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="overflow-hidden">
          <div className="space-y-3 border-t border-black/5 px-3 py-4 dark:border-white/10 sm:px-5">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
