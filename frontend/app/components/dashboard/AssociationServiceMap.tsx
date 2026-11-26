import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { cn } from "@/lib/utils";

export type FlowTone = "ok" | "warm" | "alert" | "muted";

export type FlowNode = {
  id: string;
  label: string;
  sub: string;
  metric: string;
  href: string;
  /** 0–100 percent of map */
  x: number;
  y: number;
  tone: FlowTone;
  dimmed?: boolean;
};

export type FlowEdge = {
  id: string;
  from: string;
  to: string;
  label: string;
  tone: FlowTone;
  bend?: number;
  lane?: number;
  dimmed?: boolean;
};

/** LAPS palette only — navy family + restrained status accents */
const LAPS = {
  navy: "#012360",
  deep: "#0d357d",
  mid: "#3d5a99",
  soft: "#7f93b8",
  mist: "#c5d0e4",
  ink: "#0e1a33",
  warn: "#b45309",
  danger: "#be123c",
} as const;

function toneStroke(tone: FlowTone) {
  if (tone === "alert") return LAPS.danger;
  if (tone === "warm") return LAPS.warn;
  if (tone === "muted") return LAPS.soft;
  return LAPS.navy;
}

function toneDot(tone: FlowTone) {
  if (tone === "alert") return "bg-[#be123c]";
  if (tone === "warm") return "bg-[#b45309]";
  if (tone === "muted") return "bg-[#7f93b8]";
  return "bg-[#012360]";
}

/**
 * Cubic curve with inset endpoints and perpendicular bend.
 * Static — no motion.
 */
function buildCurve(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  bend = 0.28,
  lane = 0,
  inset = 48,
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;

  const startInset = Math.min(inset, len * 0.3);
  const endInset = Math.min(inset, len * 0.3);
  const sx = x1 + ux * startInset;
  const sy = y1 + uy * startInset;
  const ex = x2 - ux * endInset;
  const ey = y2 - uy * endInset;

  const cdx = ex - sx;
  const cdy = ey - sy;
  const clen = Math.hypot(cdx, cdy) || 1;
  const offset = clen * bend + lane;

  const cx1 = sx + cdx * 0.25 + nx * offset;
  const cy1 = sy + cdy * 0.25 + ny * offset;
  const cx2 = sx + cdx * 0.75 + nx * offset;
  const cy2 = sy + cdy * 0.75 + ny * offset;

  const d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`;

  const t = 0.5;
  const mt = 1 - t;
  const lx =
    mt ** 3 * sx + 3 * mt ** 2 * t * cx1 + 3 * mt * t ** 2 * cx2 + t ** 3 * ex;
  const ly =
    mt ** 3 * sy + 3 * mt ** 2 * t * cy1 + 3 * mt * t ** 2 * cy2 + t ** 3 * ey;

  return {
    d,
    labelX: lx,
    labelY: ly,
    sx,
    sy,
    ex,
    ey,
  };
}

export default function AssociationServiceMap({
  nodes,
  edges,
  empty,
}: {
  nodes: FlowNode[];
  edges: FlowEdge[];
  empty?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setSize({ w: Math.round(r.width), h: Math.round(r.height) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const placed = useMemo(
    () =>
      nodes.map((n) => ({
        ...n,
        px: (n.x / 100) * size.w,
        py: (n.y / 100) * size.h,
      })),
    [nodes, size],
  );

  const byId = useMemo(() => {
    const m = new Map(placed.map((n) => [n.id, n]));
    return m;
  }, [placed]);

  const drawn = useMemo(() => {
    if (!size.w || !size.h) return [];
    return edges
      .map((edge, index) => {
        const a = byId.get(edge.from);
        const b = byId.get(edge.to);
        if (!a || !b) return null;
        const bend = edge.bend ?? 0.26 + (index % 3) * 0.05;
        const lane =
          edge.lane ?? (index % 2 === 0 ? 1 : -1) * (12 + (index % 3) * 8);
        const curve = buildCurve(a.px, a.py, b.px, b.py, bend, lane);
        return { edge, curve, color: toneStroke(edge.tone) };
      })
      .filter(Boolean) as Array<{
      edge: FlowEdge;
      curve: ReturnType<typeof buildCurve>;
      color: string;
    }>;
  }, [edges, byId, size]);

  return (
    <div
      ref={ref}
      className="relative h-95 w-full sm:h-110 lg:h-120"
    >
      {size.w > 0 ? (
        <svg
          className="pointer-events-none absolute inset-0"
          width={size.w}
          height={size.h}
          viewBox={`0 0 ${size.w} ${size.h}`}
        >
          <defs>
            {drawn.map(({ edge, curve, color }) => (
              <linearGradient
                key={`g-${edge.id}`}
                id={`laps-edge-${edge.id}`}
                gradientUnits="userSpaceOnUse"
                x1={curve.sx}
                y1={curve.sy}
                x2={curve.ex}
                y2={curve.ey}
              >
                <stop offset="0%" stopColor={color} stopOpacity="0.28" />
                <stop offset="50%" stopColor={color} stopOpacity="1" />
                <stop offset="100%" stopColor={color} stopOpacity="0.32" />
              </linearGradient>
            ))}
          </defs>

          {drawn.map(({ edge, curve, color }) => {
            const dim = edge.dimmed;
            return (
              <g key={edge.id} opacity={dim ? 0.12 : 1}>
                {/* Defined soft ribbon */}
                <path
                  d={curve.d}
                  fill="none"
                  stroke={color}
                  strokeWidth={8}
                  strokeOpacity={0.1}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Main stroke — sharp, static */}
                <path
                  d={curve.d}
                  fill="none"
                  stroke={`url(#laps-edge-${edge.id})`}
                  strokeWidth={2.25}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Hairline for edge definition */}
                <path
                  d={curve.d}
                  fill="none"
                  stroke={color}
                  strokeWidth={1}
                  strokeOpacity={0.9}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Static connector terminals */}
                <circle
                  cx={curve.sx}
                  cy={curve.sy}
                  r={2.5}
                  fill="#fff"
                  stroke={color}
                  strokeWidth={1.5}
                />
                <circle
                  cx={curve.ex}
                  cy={curve.ey}
                  r={2.5}
                  fill={color}
                  stroke="#fff"
                  strokeWidth={1.25}
                />
              </g>
            );
          })}
        </svg>
      ) : null}

      {drawn.map(({ edge, curve, color }) =>
        edge.dimmed ? null : (
          <div
            key={`label-${edge.id}`}
            className="pointer-events-none absolute z-1 -translate-x-1/2 -translate-y-1/2"
            style={{ left: curve.labelX, top: curve.labelY }}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#012360]/10 bg-white/95 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-[#012360] shadow-[0_8px_18px_-10px_rgba(1,35,96,0.4)] backdrop-blur dark:border-white/10 dark:bg-card/95 dark:text-foreground">
              <span
                className="size-1.5 rounded-full"
                style={{ backgroundColor: color }}
              />
              {edge.label}
            </span>
          </div>
        ),
      )}

      {placed.map((node) => (
        <Link
          key={node.id}
          to={node.href}
          style={{ left: node.px, top: node.py }}
          className={cn(
            "absolute z-2 w-35 -translate-x-1/2 -translate-y-1/2 rounded-[18px] border bg-white/95 p-2.5 shadow-[0_14px_34px_-18px_rgba(1,35,96,0.45)] backdrop-blur-md dark:bg-card/95",
            node.tone === "alert" && "border-[#be123c]/35",
            node.tone === "warm" && "border-[#b45309]/35",
            node.tone === "ok" && "border-[#012360]/15",
            node.tone === "muted" && "border-[#7f93b8]/40",
            node.dimmed && "opacity-25",
          )}
        >
          <div className="flex items-start justify-between gap-1">
            <p className="text-[11px] font-semibold leading-tight tracking-tight text-[#0e1a33] dark:text-foreground">
              {node.label}
            </p>
            <span
              className={cn(
                "mt-0.5 size-1.5 shrink-0 rounded-full",
                toneDot(node.tone),
              )}
            />
          </div>
          <p className="text-[10px] text-[#5c6b82] dark:text-muted-foreground">
            {node.sub}
          </p>
          <div className="mt-2 rounded-xl bg-[#012360]/5 px-2 py-1 dark:bg-white/5">
            <p className="text-[11px] font-semibold tabular-nums text-[#012360] dark:text-foreground">
              {node.metric}
            </p>
          </div>
        </Link>
      ))}

      {empty ? (
        <div className="absolute inset-0 z-3 flex items-center justify-center text-sm text-muted-foreground">
          Loading live topology…
        </div>
      ) : null}
    </div>
  );
}
