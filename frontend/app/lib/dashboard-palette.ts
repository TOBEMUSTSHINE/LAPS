export const PALETTE_STORAGE_KEY = "laps-dashboard-color";
export const MAX_DASHBOARD_COLORS = 1;

/** Swatch set — students pick exactly one for the whole dashboard */
export const DASHBOARD_SWATCHES = [
  { id: "navy", hex: "#012360", label: "LAPS navy" },
  { id: "royal", hex: "#0d357d", label: "Royal" },
  { id: "azure", hex: "#2563eb", label: "Azure" },
  { id: "sky", hex: "#0ea5e9", label: "Sky" },
  { id: "cyan", hex: "#06b6d4", label: "Cyan" },
  { id: "teal", hex: "#0d9488", label: "Teal" },
  { id: "emerald", hex: "#059669", label: "Emerald" },
  { id: "green", hex: "#16a34a", label: "Green" },
  { id: "lime", hex: "#65a30d", label: "Lime" },
  { id: "olive", hex: "#6b8e23", label: "Olive" },
  { id: "gold", hex: "#ca8a04", label: "Gold" },
  { id: "amber", hex: "#d97706", label: "Amber" },
  { id: "orange", hex: "#ea580c", label: "Orange" },
  { id: "coral", hex: "#f97316", label: "Coral" },
  { id: "rose", hex: "#e11d48", label: "Rose" },
  { id: "pink", hex: "#db2777", label: "Pink" },
  { id: "blush", hex: "#c9a3b0", label: "Blush" },
  { id: "fuchsia", hex: "#c026d3", label: "Fuchsia" },
  { id: "violet", hex: "#7c3aed", label: "Violet" },
  { id: "purple", hex: "#9333ea", label: "Purple" },
  { id: "indigo", hex: "#4f46e5", label: "Indigo" },
  { id: "slate", hex: "#475569", label: "Slate" },
  { id: "steel", hex: "#64748b", label: "Steel" },
  { id: "charcoal", hex: "#1e293b", label: "Charcoal" },
  { id: "maroon", hex: "#9f1239", label: "Maroon" },
  { id: "burgundy", hex: "#7f1d1d", label: "Burgundy" },
  { id: "brown", hex: "#92400e", label: "Brown" },
  { id: "sand", hex: "#a16207", label: "Sand" },
  { id: "mint", hex: "#10b981", label: "Mint" },
  { id: "ice", hex: "#38bdf8", label: "Ice" },
  { id: "lavender", hex: "#a78bfa", label: "Lavender" },
  { id: "magenta", hex: "#e879f9", label: "Magenta" },
] as const;

export type SwatchId = (typeof DASHBOARD_SWATCHES)[number]["id"];

export const DEFAULT_DASHBOARD_COLOR: SwatchId = "navy";
/** @deprecated use DEFAULT_DASHBOARD_COLOR — kept for call sites that expect an array */
export const DEFAULT_DASHBOARD_COLORS: SwatchId[] = [DEFAULT_DASHBOARD_COLOR];

export function hexToRgb(hex: string) {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = Number.parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function mixHex(hex: string, toward: string, amount: number) {
  const a = hexToRgb(hex);
  const b = hexToRgb(toward);
  const t = Math.min(1, Math.max(0, amount));
  const channel = (from: number, to: number) =>
    Math.round(from + (to - from) * t);
  const toHex = (value: number) => value.toString(16).padStart(2, "0");
  return `#${toHex(channel(a.r, b.r))}${toHex(channel(a.g, b.g))}${toHex(channel(a.b, b.b))}`;
}

export function relativeLuminance(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const channel = (value: number) => {
    const s = value / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function foregroundFor(hex: string) {
  return relativeLuminance(hex) > 0.55 ? "#0e1a33" : "#ffffff";
}

export function softTint(hex: string, alpha = 0.14) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function resolveSwatch(id: string) {
  return DASHBOARD_SWATCHES.find((swatch) => swatch.id === id) ?? null;
}

export function resolveSwatches(ids: string[]) {
  return ids
    .map((id) => resolveSwatch(id))
    .filter((swatch): swatch is (typeof DASHBOARD_SWATCHES)[number] =>
      Boolean(swatch),
    );
}

function paletteKeyForUser(userId?: string | null) {
  const id = String(userId || "").trim();
  return id ? `${PALETTE_STORAGE_KEY}:${id}` : null;
}

function parseStoredSwatch(raw: string | null): SwatchId | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed === "string" && resolveSwatch(parsed)) {
      return parsed as SwatchId;
    }
    if (Array.isArray(parsed) && typeof parsed[0] === "string") {
      const first = parsed[0] as string;
      if (resolveSwatch(first)) return first as SwatchId;
    }
  } catch {
    /* ignore */
  }
  return null;
}

/**
 * Read the dashboard color for a signed-in user.
 * Scoped per userId so accounts on the same browser stay private.
 * One-time migrate: copy legacy device-global key into this user's key only.
 */
export function readStoredColor(userId?: string | null): SwatchId {
  if (typeof window === "undefined") return DEFAULT_DASHBOARD_COLOR;
  try {
    const scopedKey = paletteKeyForUser(userId);
    if (scopedKey) {
      const scoped = parseStoredSwatch(localStorage.getItem(scopedKey));
      if (scoped) return scoped;

      // One-time migrate from old shared keys into this user's bucket.
      const legacyShared =
        parseStoredSwatch(localStorage.getItem(PALETTE_STORAGE_KEY)) ||
        parseStoredSwatch(localStorage.getItem("laps-dashboard-colors"));
      if (legacyShared) {
        localStorage.setItem(scopedKey, JSON.stringify(legacyShared));
        localStorage.removeItem(PALETTE_STORAGE_KEY);
        localStorage.removeItem("laps-dashboard-colors");
        return legacyShared;
      }
      return DEFAULT_DASHBOARD_COLOR;
    }

    // No user yet — do not leak another account's color.
    return DEFAULT_DASHBOARD_COLOR;
  } catch {
    /* ignore */
  }
  return DEFAULT_DASHBOARD_COLOR;
}

/** @deprecated */
export function readStoredColors(userId?: string | null): SwatchId[] {
  return [readStoredColor(userId)];
}

export function writeStoredColor(id: SwatchId, userId?: string | null) {
  const scopedKey = paletteKeyForUser(userId);
  if (!scopedKey) return;
  localStorage.setItem(scopedKey, JSON.stringify(id));
}

/** @deprecated */
export function writeStoredColors(ids: SwatchId[], userId?: string | null) {
  writeStoredColor(ids[0] ?? DEFAULT_DASHBOARD_COLOR, userId);
}

/**
 * Map one selected color onto every dashboard token so KPIs, charts,
 * pills, rings, and glass panels all follow the same theme.
 */
export function paletteToCssVars(ids: SwatchId[]): Record<string, string> {
  const selected =
    resolveSwatch(ids[0] ?? DEFAULT_DASHBOARD_COLOR) ??
    resolveSwatch(DEFAULT_DASHBOARD_COLOR)!;
  const primary = selected.hex;
  const secondary = mixHex(primary, "#ffffff", 0.18);
  const tertiary = mixHex(primary, "#ffffff", 0.35);
  const soft = mixHex(primary, "#c9a3b0", 0.45);
  const muted = mixHex(primary, "#64748b", 0.55);
  const fg = foregroundFor(primary);

  const accent = softTint(primary, 0.16);
  const secondaryFg = foregroundFor(secondary);

  return {
    "--primary": primary,
    "--primary-foreground": fg,
    "--secondary": secondary,
    "--secondary-foreground": secondaryFg,
    "--accent": accent,
    "--accent-foreground": primary,
    "--ring": primary,
    /* Tailwind v4 color tokens (resolved at :root otherwise) */
    "--color-primary": primary,
    "--color-primary-foreground": fg,
    "--color-secondary": secondary,
    "--color-secondary-foreground": secondaryFg,
    "--color-accent": accent,
    "--color-accent-foreground": primary,
    "--color-ring": primary,
    "--sidebar-primary": primary,
    "--sidebar-primary-foreground": fg,
    "--sidebar-accent": softTint(primary, 0.12),
    "--sidebar-accent-foreground": primary,
    "--sidebar-ring": primary,
    "--color-sidebar-primary": primary,
    "--color-sidebar-primary-foreground": fg,
    "--color-sidebar-accent": softTint(primary, 0.12),
    "--color-sidebar-accent-foreground": primary,
    "--color-sidebar-ring": primary,
    "--chart-1": primary,
    "--chart-2": secondary,
    "--chart-3": tertiary,
    "--chart-4": soft,
    "--chart-5": muted,
    "--color-chart-1": primary,
    "--color-chart-2": secondary,
    "--color-chart-3": tertiary,
    "--color-chart-4": soft,
    "--color-chart-5": muted,
    "--dash-1": primary,
    "--dash-2": secondary,
    "--dash-3": tertiary,
    "--dash-4": soft,
    "--dash-5": muted,
    "--dash-tint": softTint(primary, 0.08),
    "--dash-tint-strong": softTint(primary, 0.16),
    "--dash-gradient": `linear-gradient(135deg, ${softTint(primary, 0.28)}, ${softTint(secondary, 0.14)} 52%, ${softTint(primary, 0.06)})`,
  };
}
