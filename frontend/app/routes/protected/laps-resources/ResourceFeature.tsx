import type { LearningResource } from "@/types";
import { Button } from "@/components/ui/button";
import {
  BookOpen,
  FileText,
  GraduationCap,
  Layers,
  Pause,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";

function Stat({
  icon: Icon,
  value,
  label,
  tint,
}: {
  icon: typeof BookOpen;
  value: string;
  label: string;
  tint: string;
}) {
  return (
    <div className="min-w-0 flex-1 space-y-1.5 text-center">
      <span
        className={cn(
          "mx-auto flex size-9 items-center justify-center rounded-2xl",
          tint,
        )}
      >
        <Icon className="size-4" />
      </span>
      <p className="truncate text-sm font-semibold tracking-tight">{value}</p>
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </p>
    </div>
  );
}

export default function ResourceFeature({
  resource,
  index,
  total,
  onDelete,
  deleting,
  flush = false,
}: {
  resource: LearningResource | null;
  index: number;
  total: number;
  onDelete: (id: string) => void;
  deleting: boolean;
  flush?: boolean;
}) {
  if (!resource) {
    return (
      <div
        className={cn(
          "flex min-h-70 flex-col items-center justify-center px-6 text-center",
          flush
            ? "rounded-3xl bg-[#E8EEF7] dark:bg-[#0b1a36]/60"
            : "resource-rise resource-rise-delay-1 min-h-80 rounded-4xl bg-[#E8EEF7] dark:bg-[#0b1a36]/60",
        )}
      >
        <span className="mb-4 flex size-16 items-center justify-center rounded-[22px] bg-white text-[#012360] shadow-sm dark:bg-white/10 dark:text-blue-100">
          <BookOpen className="size-7" />
        </span>
        <p className="text-lg font-semibold tracking-tight">
          Pick a resource from the library
        </p>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          Featured materials open here with course details, level, and file
          access — same data, clearer stage.
        </p>
      </div>
    );
  }

  const steps = (resource.description || "No description yet.")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 4);

  return (
    <div
      className={cn(
        "space-y-4",
        !flush && "resource-rise resource-rise-delay-1",
      )}
    >
      <div
        key={resource._id}
        className={cn(
          "resource-feature-swap relative overflow-hidden bg-[#DCE6F4] dark:bg-[#0b1a36]",
          flush ? "rounded-3xl" : "rounded-4xl",
        )}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 18% 22%, rgba(1,35,96,0.18), transparent 42%), radial-gradient(circle at 82% 70%, rgba(255,255,255,0.55), transparent 38%)",
          }}
        />

        <div className="relative flex items-start justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
          <div>
            <p className="text-sm font-semibold text-[#012360] dark:text-white">
              Resource {index + 1}/{Math.max(total, 1)}
            </p>
            <p className="mt-0.5 text-xs text-[#012360]/70 dark:text-white/65">
              {resource.subject || "Physiotherapy library"}
            </p>
          </div>
          <Button
            size="icon"
            variant="ghost"
            className="size-10 rounded-full bg-white/80 text-rose-600 hover:bg-white hover:text-rose-700 dark:bg-white/10"
            disabled={deleting}
            onClick={() => onDelete(resource._id)}
            aria-label={`Delete ${resource.title}`}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>

        <div className="relative flex items-center justify-center px-5 py-10 sm:py-14">
          <div className="relative flex size-28 items-center justify-center sm:size-32">
            <svg
              className="resource-ring absolute inset-0 size-full text-[#012360]/25 dark:text-white/20"
              viewBox="0 0 120 120"
              aria-hidden
            >
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="currentColor"
                strokeWidth="6"
                strokeDasharray="220 80"
                strokeLinecap="round"
              />
            </svg>
            <span className="flex size-16 items-center justify-center rounded-full bg-white text-[#012360] shadow-[0_12px_30px_-12px_rgba(1,35,96,0.45)] dark:bg-white/10 dark:text-white sm:size-18">
              <Pause className="size-6 fill-current" />
            </span>
          </div>
        </div>

        <div className="relative mx-4 mb-4 grid grid-cols-4 gap-2 rounded-3xl bg-white/85 px-2 py-3 shadow-sm backdrop-blur dark:bg-card/90 sm:mx-5 sm:mb-5 sm:px-3">
          <Stat
            icon={BookOpen}
            value={resource.fileType?.toUpperCase() || "PDF"}
            label="Format"
            tint="bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-200"
          />
          <Stat
            icon={GraduationCap}
            value={(resource.academicLevel || "—").replace(" Level", "")}
            label="Level"
            tint="bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-200"
          />
          <Stat
            icon={Layers}
            value={resource.courseCode || "—"}
            label="Course"
            tint="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200"
          />
          <Stat
            icon={FileText}
            value={resource.fileUrl ? "Ready" : "None"}
            label="File"
            tint="bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-200"
          />
        </div>
      </div>

      <div
        className={cn(
          flush
            ? "rounded-3xl bg-[#F4F6F9] p-4 dark:bg-white/4"
            : "resource-rise resource-rise-delay-2 rounded-[28px] bg-white p-5 shadow-[0_16px_40px_-28px_rgba(15,23,42,0.35)] dark:bg-card",
        )}
      >
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Description
            </p>
            <h3 className="mt-1 text-lg font-semibold tracking-tight">
              {resource.title}
            </h3>
          </div>
          {resource.fileUrl ? (
            <Button asChild size="sm" className="rounded-full">
              <a href={resource.fileUrl} target="_blank" rel="noreferrer">
                Open file
              </a>
            </Button>
          ) : null}
        </div>
        <ol className="space-y-2.5">
          {steps.map((step, stepIndex) => (
            <li key={stepIndex} className="flex gap-3 text-sm leading-relaxed">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#012360]/8 text-[11px] font-semibold text-[#012360] dark:bg-white/10 dark:text-blue-100">
                {stepIndex + 1}
              </span>
              <span className="text-muted-foreground">{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
