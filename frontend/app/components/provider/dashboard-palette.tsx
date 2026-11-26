import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  DEFAULT_DASHBOARD_COLOR,
  DEFAULT_DASHBOARD_COLORS,
  type SwatchId,
  paletteToCssVars,
  readStoredColor,
  writeStoredColor,
} from "@/lib/dashboard-palette";

type DashboardPaletteState = {
  /** Always length 1 — the active theme color */
  colors: SwatchId[];
  color: SwatchId;
  style: CSSProperties;
  /** Select exactly one color (replaces the previous) */
  selectColor: (id: SwatchId) => void;
  /** @deprecated use selectColor */
  toggleColor: (id: SwatchId) => void;
  setColors: (ids: SwatchId[]) => void;
  resetColors: () => void;
  canAddMore: boolean;
};

const DashboardPaletteContext = createContext<DashboardPaletteState | null>(
  null,
);

export function DashboardPaletteProvider({
  children,
  userId,
}: {
  children: ReactNode;
  /** Signed-in user id — colors are private per account */
  userId?: string | null;
}) {
  const [color, setColorState] = useState<SwatchId>(DEFAULT_DASHBOARD_COLOR);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(false);
    setColorState(readStoredColor(userId));
    setReady(true);
  }, [userId]);

  const selectColor = useCallback(
    (id: SwatchId) => {
      setColorState(id);
      writeStoredColor(id, userId);
    },
    [userId],
  );

  const setColors = useCallback(
    (ids: SwatchId[]) => {
      selectColor(ids[0] ?? DEFAULT_DASHBOARD_COLOR);
    },
    [selectColor],
  );

  const toggleColor = useCallback(
    (id: SwatchId) => {
      selectColor(id);
    },
    [selectColor],
  );

  const resetColors = useCallback(() => {
    selectColor(DEFAULT_DASHBOARD_COLOR);
  }, [selectColor]);

  const colors = useMemo(() => [color], [color]);

  const style = useMemo(
    () => paletteToCssVars(colors) as CSSProperties,
    [colors],
  );

  const value = useMemo(
    () => ({
      colors,
      color,
      style: ready ? style : ({} as CSSProperties),
      selectColor,
      toggleColor,
      setColors,
      resetColors,
      canAddMore: false,
    }),
    [
      colors,
      color,
      ready,
      style,
      selectColor,
      toggleColor,
      setColors,
      resetColors,
    ],
  );

  return (
    <DashboardPaletteContext.Provider value={value}>
      {children}
    </DashboardPaletteContext.Provider>
  );
}

export function useDashboardPalette() {
  const context = useContext(DashboardPaletteContext);
  if (!context) {
    throw new Error(
      "useDashboardPalette must be used within DashboardPaletteProvider",
    );
  }
  return context;
}

export { DEFAULT_DASHBOARD_COLORS };
