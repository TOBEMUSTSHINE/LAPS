import { LayoutGrid, LayoutList, Rows3 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProgrammeLayout } from "./programme-layout-types";

const OPTIONS = [
  { id: "cards" as const, label: "Cards", icon: LayoutList },
  { id: "grid" as const, label: "Grid", icon: LayoutGrid },
  { id: "compact" as const, label: "Compact", icon: Rows3 },
];

export function ProgrammeLayoutMenu({
  layout,
  onChange,
}: {
  layout: ProgrammeLayout;
  onChange: (layout: ProgrammeLayout) => void;
}) {
  return (
    <div
      className="inline-flex w-full items-center gap-0.5 rounded-full bg-muted/70 p-1 dark:bg-white/5 sm:w-auto"
      role="group"
      aria-label="Programme list layout"
    >
      {OPTIONS.map((option) => {
        const active = layout === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.id)}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-2.5 py-2 text-[11px] font-semibold transition sm:flex-none sm:px-3 sm:py-1.5 sm:text-xs",
              active
                ? "bg-[#012360] text-white shadow-sm dark:bg-primary"
                : "text-muted-foreground hover:bg-background hover:text-foreground",
            )}
          >
            <option.icon className="size-3.5 shrink-0" />
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
