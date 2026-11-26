import type { LearningResource } from "@/types";
import { Check, FileText, X } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ResourceListRail({
  resources,
  selectedId,
  onSelect,
  total,
  withFile,
  flush = false,
}: {
  resources: LearningResource[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  total: number;
  withFile: number;
  flush?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex h-full min-w-0 flex-col",
        flush ? "divide-y divide-[#EEF1F5] dark:divide-white/10" : "gap-3",
        !flush && "resource-rise resource-rise-delay-3",
      )}
    >
      <div
        className={cn(
          "min-w-0 flex-1 p-4 sm:p-5",
          !flush &&
            "rounded-[28px] bg-white shadow-[0_16px_40px_-28px_rgba(15,23,42,0.35)] dark:bg-card",
        )}
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Library
          </p>
          <span className="resource-dot-pulse size-2 rounded-full bg-[#012360] dark:bg-blue-300" />
        </div>

        <div className="space-y-2">
          {resources.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No resources in this level yet.
            </p>
          ) : (
            resources.map((resource, index) => {
              const active = selectedId === resource._id;
              const ready = Boolean(resource.fileUrl);
              return (
                <button
                  key={resource._id}
                  type="button"
                  data-active={active}
                  onClick={() => onSelect(resource._id)}
                  className={cn(
                    "resource-list-item flex w-full items-center gap-3 rounded-2xl p-2.5 text-left",
                    active
                      ? "bg-[#012360]/[0.07] dark:bg-white/10"
                      : "hover:bg-[#F4F6F9] dark:hover:bg-white/5",
                  )}
                  style={{ animationDelay: `${index * 45}ms` }}
                >
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#E8EEF7] text-[#012360] dark:bg-white/10 dark:text-blue-100">
                    <FileText className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {resource.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                      {[resource.courseCode, resource.academicLevel]
                        .filter(Boolean)
                        .join(" · ") || "Physiotherapy"}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full",
                      active
                        ? "bg-[#012360] text-white"
                        : ready
                          ? "bg-emerald-500 text-white"
                          : "bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300",
                    )}
                  >
                    {active ? (
                      <span className="size-2 rounded-full bg-white" />
                    ) : ready ? (
                      <Check className="size-3.5" strokeWidth={3} />
                    ) : (
                      <X className="size-3.5" strokeWidth={3} />
                    )}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      <div
        className={cn(
          "p-4 sm:p-5",
          flush
            ? "bg-[#F4F6F9] dark:bg-white/3"
            : "rounded-[28px] bg-[#E8EEF7] shadow-[0_16px_40px_-28px_rgba(15,23,42,0.28)] dark:bg-[#0b1a36]/70",
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Catalogue
            </p>
            <p className="mt-1 text-sm font-semibold">Physiotherapy library</p>
          </div>
          <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold tabular-nums text-[#012360] shadow-sm dark:bg-white/10 dark:text-blue-100">
            {total}
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-2xl bg-white px-3 py-2.5 dark:bg-white/5">
            <p className="text-lg font-semibold tabular-nums">{withFile}</p>
            <p className="text-[11px] text-muted-foreground">With file</p>
          </div>
          <div className="rounded-2xl bg-white px-3 py-2.5 dark:bg-white/5">
            <p className="text-lg font-semibold tabular-nums">
              {Math.max(total - withFile, 0)}
            </p>
            <p className="text-[11px] text-muted-foreground">Needs file</p>
          </div>
        </div>
      </div>
    </div>
  );
}
