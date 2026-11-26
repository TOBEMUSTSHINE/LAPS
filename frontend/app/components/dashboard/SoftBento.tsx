import {
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from "react";
import { Link } from "react-router";
import { cn } from "@/lib/utils";

/**
 * Soft bento primitives for staff modules (Ladoga-style breathing room).
 * LAPS navy/ink tokens · seek-in bounce · hover lift · no hairline rails.
 */
export function SoftBentoStyles() {
  return (
    <style>{`
      .soft-bento {
        --laps-navy: #012360;
        --laps-deep: #0d357d;
        --laps-ink: #0e1a33;
        --laps-mist: #e7edf5;
        --laps-gold: #e8a317;
      }
      .soft-tile {
        opacity: 0;
        transform: translateY(16px) scale(0.97);
        transition:
          transform 420ms cubic-bezier(0.34, 1.45, 0.64, 1),
          box-shadow 280ms ease,
          opacity 280ms ease;
      }
      .soft-tile.soft-in {
        opacity: 1;
        transform: translateY(0) scale(1);
        animation: soft-seek-bounce 620ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
        animation-delay: var(--soft-delay, 0ms);
      }
      .soft-tile.soft-in:hover {
        transform: translateY(-4px) scale(1.012);
        box-shadow: 0 22px 40px -18px rgba(1, 35, 96, 0.4);
      }
      .soft-tile.soft-in:active {
        animation: soft-press-bounce 380ms cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      @keyframes soft-seek-bounce {
        0% { opacity: 0; transform: translateY(20px) scale(0.94); }
        58% { opacity: 1; transform: translateY(-5px) scale(1.02); }
        78% { transform: translateY(2px) scale(0.995); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes soft-press-bounce {
        0% { transform: scale(1); }
        35% { transform: scale(0.97); }
        70% { transform: scale(1.02); }
        100% { transform: scale(1); }
      }
      @media (prefers-reduced-motion: reduce) {
        .soft-tile,
        .soft-tile.soft-in,
        .soft-tile.soft-in:hover,
        .soft-tile.soft-in:active {
          opacity: 1 !important;
          transform: none !important;
          animation: none !important;
          transition: none !important;
        }
      }
    `}</style>
  );
}

export function SoftBentoGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("soft-bento grid grid-cols-2 gap-3 lg:grid-cols-12", className)}>
      {children}
    </div>
  );
}

export function SoftTile({
  children,
  className,
  to,
  delay = 0,
  dark,
}: {
  children: ReactNode;
  className?: string;
  to?: string;
  delay?: number;
  dark?: boolean;
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      node.classList.add("soft-in");
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          node.classList.add("soft-in");
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -4% 0px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  const style = { "--soft-delay": `${delay}ms` } as CSSProperties;
  const cls = cn(
    "soft-tile relative min-w-0 overflow-hidden rounded-3xl border border-black/4 shadow-[0_14px_32px_-22px_rgba(1,35,96,0.4)] dark:border-white/10",
    dark
      ? "bg-[linear-gradient(145deg,#0e1a33_0%,#012360_55%,#0d357d_100%)] text-white"
      : "bg-white dark:bg-card",
    className,
  );

  if (to) {
    return (
      <Link
        ref={ref as Ref<HTMLAnchorElement>}
        to={to}
        style={style}
        className={cn(cls, "block")}
      >
        {children}
      </Link>
    );
  }

  return (
    <div ref={ref as Ref<HTMLDivElement>} style={style} className={cls}>
      {children}
    </div>
  );
}
