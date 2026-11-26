import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export default function Chip({
  active,
  onClick,
  children,
  className,
}: {
  active?: boolean;
  onClick?: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-300",
        active
          ? "border-primary bg-primary text-primary-foreground shadow-sm scale-[1.02]"
          : "border-black/8 bg-white/80 text-muted-foreground hover:border-primary/35 hover:text-foreground dark:border-white/10 dark:bg-card/80",
        className,
      )}
    >
      {children}
    </button>
  );
}
