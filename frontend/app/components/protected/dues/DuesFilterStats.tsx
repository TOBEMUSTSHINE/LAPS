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
  return (
    <div className="grid grid-cols-3 gap-2">
      <button
        type="button"
        onClick={() => onStatusChange("all")}
        className={cn(
          "rounded-[18px] border p-2.5 text-left transition sm:p-3.5",
          status === "all"
            ? "border-primary bg-primary text-primary-foreground shadow-sm"
            : "border-black/6 bg-white/90 dark:border-white/10 dark:bg-card/90",
        )}
      >
        <p
          className={cn(
            "text-[10px] font-semibold uppercase tracking-wide",
            status === "all" ? "text-white/70" : "text-muted-foreground",
          )}
        >
          In view
        </p>
        <p className="mt-1 text-xl font-semibold tabular-nums sm:text-2xl">
          {counts.all}
        </p>
        <p
          className={cn(
            "mt-0.5 text-[10px] sm:text-xs",
            status === "all" ? "text-white/70" : "text-muted-foreground",
          )}
        >
          Filter total
        </p>
      </button>
      <button
        type="button"
        onClick={() => onStatusChange("pending")}
        className={cn(
          "rounded-[18px] border p-2.5 text-left transition sm:p-3.5",
          status === "pending"
            ? "border-primary bg-primary text-primary-foreground shadow-sm"
            : "border-black/6 bg-white/90 dark:border-white/10 dark:bg-card/90",
        )}
      >
        <p
          className={cn(
            "text-[10px] font-semibold uppercase tracking-wide",
            status === "pending" ? "text-white/70" : "text-muted-foreground",
          )}
        >
          Pending
        </p>
        <p className="mt-1 text-xl font-semibold tabular-nums sm:text-2xl">
          {counts.pending}
        </p>
        <p
          className={cn(
            "mt-0.5 text-[10px] sm:text-xs",
            status === "pending"
              ? "text-white/70"
              : "text-amber-600 dark:text-amber-400",
          )}
        >
          Review
        </p>
      </button>
      <button
        type="button"
        onClick={() => onStatusChange("verified")}
        className={cn(
          "rounded-[18px] border p-2.5 text-left transition sm:p-3.5",
          status === "verified"
            ? "border-primary bg-primary text-primary-foreground shadow-sm"
            : "border-black/6 bg-white/90 dark:border-white/10 dark:bg-card/90",
        )}
      >
        <p
          className={cn(
            "text-[10px] font-semibold uppercase tracking-wide",
            status === "verified" ? "text-white/70" : "text-muted-foreground",
          )}
        >
          Verified
        </p>
        <p className="mt-1 text-xl font-semibold tabular-nums sm:text-2xl">
          {counts.verified}
        </p>
        <p
          className={cn(
            "mt-0.5 text-[10px] sm:text-xs",
            status === "verified"
              ? "text-white/70"
              : "text-emerald-600 dark:text-emerald-400",
          )}
        >
          Cleared
        </p>
      </button>
    </div>
  );
}