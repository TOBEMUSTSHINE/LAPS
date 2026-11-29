import {
  useEffect,
  useRef,
  type KeyboardEvent,
  type ReactNode,
  type CSSProperties,
} from "react";
import { useNavigate } from "react-router";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function DashPage({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        /* Bottom clearance belongs on the layout main (tab rail) — not here */
        "dash-page mx-auto w-full min-w-0 max-w-350 space-y-3 pb-0 md:space-y-4",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Soft bento card — Ladoga breathing room + LAPS navy glass */
export function DashCard({
  children,
  className,
  dark,
  accent,
  delay = 0,
  to,
}: {
  children: ReactNode;
  className?: string;
  dark?: boolean;
  accent?: boolean;
  delay?: number;
  /** When set, the whole card navigates on click */
  to?: string;
}) {
  const navigate = useNavigate();
  const clickable = Boolean(to);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      node.classList.add("dash-in");
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          node.classList.add("dash-in");
          io.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -4% 0px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  const classes = cn(
    "dash-card group relative overflow-hidden rounded-3xl border p-4 text-foreground md:p-5",
    dark
      ? "border-white/10 bg-[linear-gradient(145deg,#0e1a33_0%,#012360_55%,#0d357d_100%)] text-white shadow-[0_20px_50px_-28px_rgba(1,35,96,0.75)]"
      : accent
        ? "border-[#012360]/20 bg-[#012360] text-white shadow-[0_20px_50px_-24px_rgba(1,35,96,0.55)]"
        : "border-black/4 bg-white shadow-[0_14px_32px_-22px_rgba(1,35,96,0.4)] dark:border-white/10 dark:bg-card dark:shadow-[0_14px_32px_-22px_rgba(0,0,0,0.5)]",
    clickable &&
      "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#012360]/35",
    className,
  );
  const tone = dark ? "dark" : accent ? "accent" : "default";

  const onActivate = () => {
    if (to) navigate(to);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!to) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onActivate();
    }
  };

  return (
    <div
      ref={ref}
      className={classes}
      data-tone={tone}
      style={{ "--dash-delay": `${delay}ms` } as CSSProperties}
      role={clickable ? "link" : undefined}
      tabIndex={clickable ? 0 : undefined}
      onClick={clickable ? onActivate : undefined}
      onKeyDown={clickable ? onKeyDown : undefined}
    >
      {children}
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl md:text-[1.75rem]">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-1 max-w-prose text-pretty text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {subtitle}
            </p>
          ) : null}
        </div>
        {action ? (
          <div className="flex w-full shrink-0 flex-wrap gap-2 sm:w-auto sm:justify-end sm:pt-1">
            {action}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function KpiCard({
  label,
  value,
  hint,
  tone = "neutral",
  accent,
  icon: Icon,
  delay = 0,
  to,
  className,
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: "neutral" | "up" | "down";
  accent?: boolean;
  icon?: LucideIcon;
  delay?: number;
  to?: string;
  className?: string;
}) {
  return (
    <DashCard
      accent={accent}
      className={cn("min-w-0 flex-1 p-3 sm:min-w-37.5 sm:p-4 md:p-5", className)}
      delay={delay}
      to={to}
    >
      <div className="flex items-start justify-between gap-1.5 sm:gap-3">
        <p
          className={cn(
            "min-w-0 text-[9px] font-medium uppercase tracking-wide sm:text-[11px]",
            accent
              ? "text-primary-foreground/70"
              : "text-muted-foreground",
          )}
        >
          {label}
        </p>
        {Icon ? (
          <span
            className={cn(
              "flex size-6 shrink-0 items-center justify-center rounded-lg transition duration-300 group-hover:scale-110 sm:size-8 sm:rounded-xl",
              accent
                ? "bg-white/15 text-primary-foreground"
                : "bg-primary/10 text-primary dark:bg-white/10 dark:text-foreground",
            )}
          >
            <Icon className="size-3 sm:size-4" />
          </span>
        ) : null}
      </div>
      <p
        className={cn(
          "mt-1.5 text-xl font-semibold tabular-nums tracking-tight capitalize sm:mt-3 sm:text-3xl",
          accent ? "text-primary-foreground" : "text-foreground",
        )}
      >
        {value}
      </p>
      {hint ? (
        <p
          className={cn(
            "mt-1 text-[10px] font-medium leading-snug sm:mt-2 sm:text-xs",
            accent && "text-primary-foreground/70",
            !accent &&
              tone === "up" &&
              "text-emerald-600 dark:text-emerald-400",
            !accent && tone === "down" && "text-rose-600 dark:text-rose-400",
            !accent && tone === "neutral" && "text-muted-foreground",
          )}
        >
          {hint}
        </p>
      ) : null}
    </DashCard>
  );
}

export function StatusPill({
  tone = "neutral",
  children,
}: {
  tone?: "success" | "warning" | "danger" | "neutral";
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold",
        tone === "success" &&
          "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
        tone === "warning" &&
          "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
        tone === "danger" &&
          "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
        tone === "neutral" && "bg-muted text-muted-foreground",
      )}
    >
      {children}
    </span>
  );
}

export function SegmentedProgress({
  segments,
  caption,
}: {
  segments: { value: number; className: string; label?: string }[];
  caption?: string;
}) {
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  return (
    <div className="space-y-3">
      <div className="flex h-3 overflow-hidden rounded-full bg-muted">
        {segments.map((segment, index) => (
          <div
            key={index}
            className={cn(
              "h-full transition-all duration-700 first:rounded-l-full last:rounded-r-full",
              segment.className,
            )}
            style={{ width: `${(segment.value / total) * 100}%` }}
            title={segment.label}
          />
        ))}
      </div>
      {caption ? (
        <p className="text-xs text-muted-foreground">{caption}</p>
      ) : null}
    </div>
  );
}

/** Full ring used in compact KPI panels */
export function RingStat({
  value,
  label,
  center,
  size = 140,
}: {
  value: number;
  label?: string;
  center?: ReactNode;
  size?: number;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const stroke = 11;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-muted"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="text-primary transition-[stroke-dashoffset] duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-foreground">
        {center ?? (
          <>
            <p className="text-2xl font-semibold tabular-nums">
              {Math.round(clamped)}%
            </p>
            {label ? (
              <p className="text-[11px] text-muted-foreground">{label}</p>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

/** REXIVA-style semi-circle progress gauge */
export function SemiRingStat({
  value,
  label = "Completed",
}: {
  value: number;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const size = 180;
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="mx-auto w-full max-w-50">
      <svg
        width="100%"
        viewBox={`0 0 ${size} ${size / 2 + stroke}`}
        className="overflow-visible"
      >
        <path
          d={`M ${stroke / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - stroke / 2} ${size / 2}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          className="text-muted"
        />
        <path
          d={`M ${stroke / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - stroke / 2} ${size / 2}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="text-primary transition-[stroke-dashoffset] duration-1000 ease-out"
        />
      </svg>
      <div className="-mt-8 text-center">
        <p className="text-3xl font-semibold tabular-nums text-foreground">
          {Math.round(clamped)}%
        </p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}
