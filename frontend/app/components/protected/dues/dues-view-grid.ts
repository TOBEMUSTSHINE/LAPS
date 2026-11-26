import type { ViewMode } from "./dues-types";

/**
 * Stage grid for dues verification.
 * Uses auto-fit so unused columns collapse — no empty right rail
 * when the queue has fewer receipts than the max column count.
 */
export function duesStageGridClass(view: ViewMode) {
  if (view === "list") {
    return "grid w-full min-w-0 grid-cols-1 gap-2";
  }

  const gap = view === "compact" ? "gap-2.5" : "gap-3";
  return [
    "grid w-full min-w-0",
    gap,
    "grid-cols-[repeat(auto-fit,minmax(min(100%,22rem),1fr))]",
  ].join(" ");
}
