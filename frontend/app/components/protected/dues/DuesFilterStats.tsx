import { cn } from "@/lib/utils";

export function DuesFilterStats({
  status,
  onStatusChange,
  counts,
}: {
  status: string;
  onStatusChange: (status: string) => void;
  counts: { all: number; pending: number; verified: number };
}) {
  const cards = [
    {
      key: "all",
      title: "In view",
      value: counts.all,
      meta: "Filter total",
      metaClass: "text-muted-foreground",
    },
    {
      key: "pending",
      title: "Pending",
      value: counts.pending,
      meta: "Review",
      metaClass: "text-amber-600 dark:text-amber-400",
    },
    {
      key: "verified",
      title: "Verified",
      value: counts.verified,
      meta: "Cleared",
      metaClass: "text-emerald-600 dark:text-emerald-400",
    },
  ] as const;

  return (
    <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
      {cards.map((card) => {
        const active = status === card.key;
        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onStatusChange(card.key)}
            className={cn(
              "rounded-2xl border px-1.5 py-2.5 text-center transition sm:rounded-[18px] sm:px-3 sm:py-3.5 sm:text-left",
              active
                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                : "border-black/6 bg-white/90 dark:border-white/10 dark:bg-card/90",
            )}
          >
            <p
              className={cn(
                "text-[9px] font-semibold uppercase tracking-wide sm:text-[10px]",
                active ? "text-white/70" : "text-muted-foreground",
              )}
            >
              {card.title}
            </p>
            <p className="mt-1 text-lg font-semibold tabular-nums sm:text-2xl">
              {card.value}
            </p>
            <p
              className={cn(
                "mt-0.5 text-[9px] sm:text-xs",
                active ? "text-white/70" : card.metaClass,
              )}
            >
              {card.meta}
            </p>
          </button>
        );
      })}
    </div>
  );
}
