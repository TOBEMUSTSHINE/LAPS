import { useEffect, useState } from "react";
import { DUES_VIEW_KEY, type ViewMode } from "./dues-types";

export function useDuesViewMode(defaultMode: ViewMode = "cards") {
  const [view, setView] = useState<ViewMode>(defaultMode);
  useEffect(() => {
    try {
      const stored = localStorage.getItem(DUES_VIEW_KEY);
      if (stored === "cards" || stored === "compact" || stored === "list") {
        setView(stored);
      }
    } catch {
      /* ignore */
    }
  }, []);
  const select = (next: ViewMode) => {
    setView(next);
    try {
      localStorage.setItem(DUES_VIEW_KEY, next);
    } catch {
      /* ignore */
    }
  };
  return { view, setView: select };
}