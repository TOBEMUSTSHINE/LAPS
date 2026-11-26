import { Link } from "react-router";
import { ArrowLeft, RefreshCw } from "lucide-react";
import HomeIcon from "@/components/icons/HomeIcon";
import BrandLogo from "@/components/global/BrandLogo";
import { cn } from "@/lib/utils";

type RouteErrorScreenProps = {
  status?: number;
  title: string;
  description: string;
  /** Dev-only stack / technical detail */
  detail?: string;
  className?: string;
};

export default function RouteErrorScreen({
  status,
  title,
  description,
  detail,
  className,
}: RouteErrorScreenProps) {
  const isNotFound = status === 404;
  const code = status && status >= 400 ? String(status) : "Error";

  return (
    <main
      className={cn(
        "relative flex min-h-svh items-center justify-center overflow-hidden px-5 py-16",
        className,
      )}
    >
      <style>{`
        @keyframes route-err-rise {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes route-err-soft {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @keyframes route-err-glow {
          0%, 100% { opacity: 0.45; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.06); }
        }
        @keyframes route-err-fade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .route-err-rise { animation: route-err-rise 700ms cubic-bezier(0.22, 1, 0.36, 1) both; }
        .route-err-d1 { animation-delay: 80ms; }
        .route-err-d2 { animation-delay: 160ms; }
        .route-err-d3 { animation-delay: 240ms; }
        .route-err-d4 { animation-delay: 320ms; }
        .route-err-soft { animation: route-err-soft 5.5s ease-in-out infinite; }
        .route-err-glow { animation: route-err-glow 7s ease-in-out infinite; }
        .route-err-fade { animation: route-err-fade 900ms ease both; }
        @media (prefers-reduced-motion: reduce) {
          .route-err-rise,
          .route-err-soft,
          .route-err-glow,
          .route-err-fade {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}</style>

      {/* Atmosphere */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(13,53,125,0.12),transparent_55%),radial-gradient(ellipse_50%_40%_at_100%_100%,rgba(232,163,23,0.1),transparent_50%),radial-gradient(ellipse_40%_35%_at_0%_80%,rgba(1,35,96,0.08),transparent_45%)] dark:bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(184,201,230,0.12),transparent_55%),radial-gradient(ellipse_50%_40%_at_100%_100%,rgba(232,163,23,0.08),transparent_50%)]"
      />
      <div
        aria-hidden
        className="route-err-glow pointer-events-none absolute -left-24 top-1/4 size-72 rounded-full bg-[#012360]/[0.07] blur-3xl dark:bg-white/4"
      />
      <div
        aria-hidden
        className="route-err-glow pointer-events-none absolute -right-16 bottom-1/5 size-64 rounded-full bg-[#E8A317]/12 blur-3xl"
        style={{ animationDelay: "-2.5s" }}
      />

      <div className="relative z-1 w-full max-w-lg text-center">
        <div className="route-err-rise route-err-d1 flex justify-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 rounded-full border border-[#012360]/10 bg-white/80 px-3.5 py-2 shadow-[0_12px_32px_-20px_rgba(1,35,96,0.35)] backdrop-blur-md transition hover:border-[#012360]/20 dark:border-white/10 dark:bg-white/5"
          >
            <BrandLogo size="sm" seal className="size-7" />
            <span className="font-display text-sm font-bold tracking-tight text-[#012360] dark:text-foreground">
              LAPS
            </span>
          </Link>
        </div>

        <div className="route-err-rise route-err-d2 mt-10">
          <p
            className="route-err-soft font-display text-[5.5rem] font-bold leading-none tracking-[-0.06em] text-[#012360]/12 sm:text-[7rem] dark:text-white/10"
            aria-hidden
          >
            {code}
          </p>
        </div>

        <div className="route-err-rise route-err-d3 -mt-6 sm:-mt-8">
          <span className="inline-flex rounded-full border border-[#012360]/12 bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#012360]/70 backdrop-blur dark:border-white/15 dark:bg-white/5 dark:text-foreground/70">
            {isNotFound ? "Page not found" : "Something went wrong"}
          </span>
          <h1 className="font-display mt-4 text-3xl font-bold tracking-tight text-[#012360] sm:text-4xl dark:text-foreground">
            {title}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-[#5c6b82] dark:text-muted-foreground">
            {description}
          </p>
        </div>

        <div className="route-err-rise route-err-d4 mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#012360] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_14px_28px_-16px_rgba(1,35,96,0.7)] transition hover:bg-[#0D357D] dark:bg-primary dark:hover:opacity-90"
          >
            <HomeIcon className="size-4" />
            Back home
          </Link>
          {isNotFound ? (
            <button
              type="button"
              onClick={() => window.history.back()}
              className="inline-flex items-center gap-2 rounded-full border border-[#012360]/15 bg-white/80 px-5 py-2.5 text-sm font-semibold text-[#012360] transition hover:border-[#012360]/30 hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-foreground"
            >
              <ArrowLeft className="size-4" />
              Go back
            </button>
          ) : (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 rounded-full border border-[#012360]/15 bg-white/80 px-5 py-2.5 text-sm font-semibold text-[#012360] transition hover:border-[#012360]/30 hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-foreground"
            >
              <RefreshCw className="size-4" />
              Try again
            </button>
          )}
        </div>

        {detail ? (
          <details className="route-err-fade mt-10 rounded-2xl border border-[#012360]/10 bg-white/70 text-left backdrop-blur dark:border-white/10 dark:bg-white/5">
            <summary className="cursor-pointer select-none px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#5c6b82] dark:text-muted-foreground">
              Technical details
            </summary>
            <pre className="max-h-56 overflow-auto border-t border-[#012360]/8 px-4 py-3 text-[11px] leading-relaxed text-[#334155] dark:border-white/10 dark:text-muted-foreground">
              <code>{detail}</code>
            </pre>
          </details>
        ) : null}
      </div>
    </main>
  );
}
