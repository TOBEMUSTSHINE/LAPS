import { useEffect, useState } from "react";

/**
 * Display live counters in consecutive jumps (e.g. 1 → 4 → 7 → 10)
 * instead of every intermediate integer, to reduce UI thrash under heavy vote traffic.
 */
export function useSteppedNumber(
  target: number,
  opts?: { live?: boolean; step?: number; intervalMs?: number },
) {
  const live = opts?.live ?? true;
  const step = Math.max(1, opts?.step ?? 3);
  const intervalMs = opts?.intervalMs ?? 320;
  const safeTarget = Number.isFinite(target) ? Math.max(0, Math.floor(target)) : 0;
  const [shown, setShown] = useState(safeTarget);

  useEffect(() => {
    if (!live) {
      setShown(safeTarget);
      return;
    }

    setShown((prev) => {
      if (safeTarget <= prev) return safeTarget;
      return prev;
    });

    const id = window.setInterval(() => {
      setShown((prev) => {
        if (prev >= safeTarget) return safeTarget;
        const next = prev + step;
        return next >= safeTarget ? safeTarget : next;
      });
    }, intervalMs);

    return () => window.clearInterval(id);
  }, [safeTarget, live, step, intervalMs]);

  return shown;
}
