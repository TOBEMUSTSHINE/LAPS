import { LayoutGrid, LayoutList, Rows3 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ViewMode } from "./dues-types";

export function ViewMenu({
  view,
  onChange,
}: {
  view: ViewMode;
  onChange: (view: ViewMode) => void;
}) {
  const options = [
    { id: "cards" as const, label: "Cards", icon: LayoutGrid },
    { id: "compact" as const, label: "Compact", icon: Rows3 },
    { id: "list" as const, label: "List", icon: LayoutList },
  ];
  return (
    <div
      className="inline-flex w-full items-center gap-0.5 rounded-full border border-black/8 bg-white/90 p-1 shadow-sm dark:border-white/10 dark:bg-card/80 sm:w-auto"
      role="group"
      aria-label="Dues display layout"
    >
      {options.map((option) => {
        const active = view === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.id)}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-1 rounded-full px-2 py-2 text-[11px] font-semibold transition-all duration-300 sm:flex-none sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs",
              active
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted/80 hover:text-foreground",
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