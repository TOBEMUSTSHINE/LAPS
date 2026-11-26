import { useCallback, useEffect, useRef, useState } from "react";
import { NavLink } from "react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { adminTabsForRole } from "@/components/dashboard/admin-nav";

/**
 * Mobile staff tab bar — watery glass pill with icon-only idle tabs
 * and an expanded icon + label chip for the active destination.
 */
export default function AdminTabBar({ role }: { role?: string | null }) {
  const visible = adminTabsForRole(role);
  const scrollerRef = useRef<HTMLElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollHint = useCallback(() => {
    const node = scrollerRef.current;
    if (!node) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    setCanScrollLeft(node.scrollLeft > 8);
    setCanScrollRight(
      node.scrollWidth - node.clientWidth - node.scrollLeft > 8,
    );
  }, []);

  useEffect(() => {
    const node = scrollerRef.current;
    if (!node) return;

    updateScrollHint();
    node.addEventListener("scroll", updateScrollHint, { passive: true });
    window.addEventListener("resize", updateScrollHint);

    const frame = window.requestAnimationFrame(updateScrollHint);
    return () => {
      window.cancelAnimationFrame(frame);
      node.removeEventListener("scroll", updateScrollHint);
      window.removeEventListener("resize", updateScrollHint);
    };
  }, [updateScrollHint, visible.length]);

  const slide = (direction: "left" | "right") => {
    const node = scrollerRef.current;
    if (!node) return;
    const amount = Math.max(120, node.clientWidth * 0.55);
    node.scrollBy({
      left: direction === "right" ? amount : -amount,
      behavior: "smooth",
    });
  };

  if (visible.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-4 md:px-5 lg:hidden">
      <div className="student-tabbar pointer-events-auto relative mx-auto flex w-full max-w-350 items-center gap-1 rounded-full p-1.5 sm:p-2">
        <button
          type="button"
          onClick={() => slide("left")}
          disabled={!canScrollLeft}
          className={cn(
            "admin-tab-scroll-hint-left relative z-10 flex size-9 shrink-0 items-center justify-center self-center rounded-full border transition",
            canScrollLeft
              ? "border-white/50 bg-white/70 text-slate-700 shadow-[0_8px_18px_-12px_rgba(15,23,42,0.45)] backdrop-blur-md dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-100"
              : "pointer-events-none border-transparent bg-transparent text-transparent opacity-0",
          )}
          aria-label="Slide to earlier tabs"
          aria-hidden={!canScrollLeft}
          tabIndex={canScrollLeft ? 0 : -1}
        >
          <ChevronLeft className="size-4" strokeWidth={2.5} />
        </button>

        <nav
          ref={scrollerRef}
          className="relative z-10 flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto [-ms-overflow-style:none] scrollbar-none sm:gap-1 [&::-webkit-scrollbar]:hidden"
          aria-label="Primary"
        >
          {visible.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              prefetch="render"
              aria-label={tab.label}
              className={({ isActive }) =>
                cn("tabbar-item shrink-0", isActive && "is-active")
              }
            >
              {({ isActive }) => (
                <>
                  <tab.icon
                    className={cn(
                      "size-[1.15rem] shrink-0 transition-transform duration-300",
                      isActive && "scale-105",
                    )}
                    strokeWidth={isActive ? 2.25 : 1.75}
                    aria-hidden
                  />
                  <span
                    className={cn(
                      "tabbar-item-label",
                      isActive && "tabbar-item-label-open",
                    )}
                  >
                    {tab.shortLabel}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => slide("right")}
          disabled={!canScrollRight}
          className={cn(
            "admin-tab-scroll-hint-right relative z-10 flex size-9 shrink-0 items-center justify-center self-center rounded-full border transition",
            canScrollRight
              ? "border-white/50 bg-white/70 text-slate-700 shadow-[0_8px_18px_-12px_rgba(15,23,42,0.45)] backdrop-blur-md dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-100"
              : "pointer-events-none border-transparent bg-transparent text-transparent opacity-0",
          )}
          aria-label="Slide to more tabs"
          aria-hidden={!canScrollRight}
          tabIndex={canScrollRight ? 0 : -1}
        >
          <ChevronRight className="size-4" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}
