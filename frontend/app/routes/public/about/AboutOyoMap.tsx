import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AttributionControl,
  Map as MapLibreMap,
  Marker,
  Popup,
  type StyleSpecification,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  ChevronLeft,
  ChevronRight,
  Layers,
  LocateFixed,
  MapPinned,
  Mountain,
  Search,
  Settings2,
  University,
  X,
} from "lucide-react";
import { getSettings } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const FALLBACK_SHOTS = [
  {
    src: "/maps/lcu-senate.jpg",
    label: "Senate",
    caption: "Senate building · Ibadan campus",
  },
  {
    src: "/maps/lcu-campus.jpg",
    label: "Campus",
    caption: "Campus grounds",
  },
  {
    src: "/maps/lcu-gate.jpg",
    label: "Main gate",
    caption: "Main gate · Toll-Gate Area",
  },
  {
    src: "/maps/lcu-drone.jpg",
    label: "Aerial",
    caption: "Aerial · Ibadan campus",
  },
] as const;

/** Lead City University, Ibadan — Wikidata WGS84 */
const LCU = {
  lng: 3.8764195386308744,
  lat: 7.327555568195423,
  label: "Lead City University",
};

const OYO_OVERVIEW = {
  center: [3.72, 8.05] as [number, number],
  zoom: 8.35,
  bearing: -12,
  pitch: 32,
};

const CAMPUS_FOCUS = {
  center: [LCU.lng, LCU.lat] as [number, number],
  zoom: 16.4,
  bearing: 28,
  pitch: 58,
};

const STREET_STYLE = "https://tiles.openfreemap.org/styles/liberty";

const SATELLITE_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    esri: {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      attribution:
        "Tiles © Esri — Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community",
      maxzoom: 19,
    },
  },
  layers: [{ id: "esri-sat", type: "raster", source: "esri" }],
};

const FILTERS = [
  { id: "all", label: "All", tone: "white" as const },
  { id: "campus", label: "Campus", icon: University, tone: "mint" as const },
  { id: "oyo", label: "Oyo State", icon: Mountain, tone: "sky" as const },
];

function bounceOut(t: number) {
  const n1 = 7.5625;
  const d1 = 2.75;
  if (t < 1 / d1) return n1 * t * t;
  if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
  if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
  return n1 * (t -= 2.625 / d1) * t + 0.984375;
}

function waitMoveEnd(map: InstanceType<typeof MapLibreMap>, ms = 4000) {
  return new Promise<void>((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    map.once("moveend", finish);
    window.setTimeout(finish, ms);
  });
}

function remountMarker(
  map: InstanceType<typeof MapLibreMap>,
  prev: InstanceType<typeof Marker> | null,
) {
  prev?.remove();
  const el = document.createElement("div");
  el.className = "about-map-pin";
  el.innerHTML =
    `<span class="about-map-pin-dot"></span><span class="about-map-pin-ring"></span>`;
  return new Marker({ element: el, anchor: "bottom" })
    .setLngLat([LCU.lng, LCU.lat])
    .setPopup(
      new Popup({ offset: 18, closeButton: false }).setHTML(
        `<strong style="font-family:Syne,sans-serif">${LCU.label}</strong><br/><span style="opacity:.7;font-size:12px">Ibadan · Oyo State · LAPS</span>`,
      ),
    )
    .addTo(map);
}

/**
 * Full-bleed MapLibre map for About.
 * Campus → modal with real LCU photo + fly-in.
 * Oyo State → bounce fly across the state.
 * Wheel scrolls the page (scrollZoom off) so content stays reachable.
 */
export default function AboutOyoMap({
  pageRef: _pageRef,
}: {
  pageRef: RefObject<HTMLElement | null>;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<InstanceType<typeof MapLibreMap> | null>(null);
  const markerRef = useRef<InstanceType<typeof Marker> | null>(null);
  const animRef = useRef(0);
  const settings = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const [filter, setFilter] = useState("all");
  const [threeD, setThreeD] = useState(true);
  const [campusOpen, setCampusOpen] = useState(false);
  const [campusPage, setCampusPage] = useState(0);
  const [chromeVisible, setChromeVisible] = useState(true);
  const threeDRef = useRef(threeD);
  threeDRef.current = threeD;

  const campusShots = useMemo(() => {
    const uploaded = (settings.data?.aboutCampusImageUrls ?? [])
      .map((url) => String(url ?? "").trim())
      .filter(Boolean);
    if (!uploaded.length) return [...FALLBACK_SHOTS];
    return uploaded.map((src, i) => ({
      src,
      label: FALLBACK_SHOTS[i]?.label ?? `Campus ${i + 1}`,
      caption: FALLBACK_SHOTS[i]?.caption ?? `Campus view ${i + 1}`,
    }));
  }, [settings.data?.aboutCampusImageUrls]);

  const safeCampusPage = campusShots.length
    ? campusPage % campusShots.length
    : 0;
  const campusShot = campusShots[safeCampusPage] ?? FALLBACK_SHOTS[0];

  useEffect(() => {
    if (!hostRef.current || mapRef.current) return;

    const map = new MapLibreMap({
      container: hostRef.current,
      style: STREET_STYLE,
      center: OYO_OVERVIEW.center,
      zoom: OYO_OVERVIEW.zoom,
      bearing: OYO_OVERVIEW.bearing,
      pitch: OYO_OVERVIEW.pitch,
      attributionControl: false,
      interactive: true,
      dragRotate: true,
      pitchWithRotate: true,
      // Page scroll must win — otherwise the rest of About is unreachable
      scrollZoom: false,
      cooperativeGestures: false,
    });

    map.on("style.load", () => {
      try {
        map.setProjection({ type: "mercator" });
      } catch {
        /* ignore */
      }
    });

    map.addControl(new AttributionControl({ compact: true }), "bottom-left");
    markerRef.current = remountMarker(map, null);

    map.on("load", () => {
      try {
        map.setProjection({ type: "mercator" });
      } catch {
        /* ignore */
      }
      map.resize();
    });

    mapRef.current = map;

    const onResize = () => map.resize();
    window.addEventListener("resize", onResize);
    const raf = requestAnimationFrame(() => map.resize());

    // Hide floating chrome once the sheet covers most of the map
    const onScroll = () => {
      setChromeVisible(window.scrollY < window.innerHeight * 0.45);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      markerRef.current?.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  const ensureStreetStyle = async (map: InstanceType<typeof MapLibreMap>) => {
    const isSat = map.getStyle()?.layers?.some((l) => l.id === "esri-sat");
    if (!isSat) return;
    await new Promise<void>((resolve) => {
      map.once("style.load", () => resolve());
      map.setStyle(STREET_STYLE);
    });
    try {
      map.setProjection({ type: "mercator" });
    } catch {
      /* ignore */
    }
    markerRef.current = remountMarker(map, markerRef.current);
  };

  const ensureSatelliteStyle = async (map: InstanceType<typeof MapLibreMap>) => {
    const isSat = map.getStyle()?.layers?.some((l) => l.id === "esri-sat");
    if (isSat) return;
    await new Promise<void>((resolve) => {
      map.once("style.load", () => resolve());
      map.setStyle(SATELLITE_STYLE);
    });
    markerRef.current = remountMarker(map, markerRef.current);
  };

  const showCampus = () => {
    // Modal first — instant feedback, no dependency on map ready
    setFilter("campus");
    setCampusPage(0);
    setCampusOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });

    const map = mapRef.current;
    if (!map) return;
    const ticket = ++animRef.current;
    void (async () => {
      try {
        await ensureSatelliteStyle(map);
        if (ticket !== animRef.current) return;
        map.flyTo({
          ...CAMPUS_FOCUS,
          pitch: threeDRef.current ? CAMPUS_FOCUS.pitch : 0,
          essential: true,
          duration: 2000,
          curve: 1.6,
          speed: 0.75,
        });
      } catch {
        /* style swap can fail offline — modal still shows */
      }
    })();
  };

  const showOyoState = () => {
    setFilter("oyo");
    setCampusOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });

    const map = mapRef.current;
    if (!map) return;
    const ticket = ++animRef.current;
    void (async () => {
      try {
        await ensureStreetStyle(map);
        if (ticket !== animRef.current) return;
        map.flyTo({
          center: OYO_OVERVIEW.center,
          zoom: OYO_OVERVIEW.zoom - 0.55,
          bearing: OYO_OVERVIEW.bearing - 24,
          pitch: threeDRef.current ? OYO_OVERVIEW.pitch + 8 : 0,
          essential: true,
          duration: 2000,
          curve: 1.8,
          speed: 0.65,
        });
        await waitMoveEnd(map);
        if (ticket !== animRef.current) return;
        map.easeTo({
          center: OYO_OVERVIEW.center,
          zoom: OYO_OVERVIEW.zoom,
          bearing: OYO_OVERVIEW.bearing,
          pitch: threeDRef.current ? OYO_OVERVIEW.pitch : 0,
          duration: 900,
          easing: bounceOut,
          essential: true,
        });
      } catch {
        /* ignore */
      }
    })();
  };

  const showAll = () => {
    setFilter("all");
    setCampusOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });

    const map = mapRef.current;
    if (!map) return;
    const ticket = ++animRef.current;
    void (async () => {
      try {
        await ensureStreetStyle(map);
        if (ticket !== animRef.current) return;
        map.flyTo({
          ...OYO_OVERVIEW,
          pitch: threeDRef.current ? OYO_OVERVIEW.pitch : 0,
          essential: true,
          duration: 1400,
        });
      } catch {
        /* ignore */
      }
    })();
  };

  return (
    <>
      <div className="about-oyo-map fixed inset-0 z-0 h-svh w-full overflow-hidden">
        <div ref={hostRef} className="absolute inset-0 h-full w-full" />

        {/* Floating chrome — fades once you scroll into the About sheet */}
        <div
          className={cn(
            "pointer-events-none absolute inset-0 z-10 transition-opacity duration-300",
            chromeVisible ? "opacity-100" : "pointer-events-none opacity-0",
          )}
          aria-hidden={!chromeVisible}
        >
          <div
            className={cn(
              "mx-auto w-full max-w-lg px-3 pt-[max(4.75rem,calc(env(safe-area-inset-top)+4.25rem))] sm:max-w-xl sm:px-4 sm:pt-[5.25rem]",
              chromeVisible && "pointer-events-auto",
            )}
          >
            <div className="flex items-center gap-2 rounded-full bg-white px-3.5 py-2.5 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.45)] ring-1 ring-black/5 dark:bg-[#152033] dark:ring-white/10">
              <Search className="size-4 shrink-0 text-[#64748b]" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-[#0f172a] dark:text-white">
                  Lead City University · Oyo
                </p>
                <p className="truncate text-[11px] text-[#64748b]">
                  {filter === "campus"
                    ? "Campus · Lead City University"
                    : filter === "oyo"
                      ? "Full Oyo State"
                      : "Drag to pan · scroll for About"}
                </p>
              </div>
              <button
                type="button"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#f1f5f9] text-[#0f172a] dark:bg-white/10 dark:text-white"
                aria-label="Map settings"
              >
                <Settings2 className="size-3.5" />
              </button>
            </div>

            <div className="mt-2.5 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {FILTERS.map((chip) => {
                const Icon = chip.icon;
                const active = filter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => {
                      if (chip.id === "campus") showCampus();
                      else if (chip.id === "oyo") showOyoState();
                      else showAll();
                    }}
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-semibold shadow-[0_8px_20px_-14px_rgba(15,23,42,0.4)] ring-1 transition",
                      active
                        ? "bg-[#0f172a] text-white ring-[#0f172a]"
                        : chip.tone === "mint"
                          ? "bg-[#d8f0d4] text-[#0f172a] ring-black/5"
                          : chip.tone === "sky"
                            ? "bg-[#d6ebf8] text-[#0f172a] ring-black/5"
                            : "bg-white text-[#0f172a] ring-black/5 dark:bg-[#152033] dark:text-white",
                    )}
                  >
                    {Icon ? <Icon className="size-3.5" strokeWidth={2} /> : null}
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          {chromeVisible ? (
            <>
              <div className="pointer-events-auto absolute right-3 top-[11.5rem] sm:right-4 sm:top-[12.25rem]">
                <button
                  type="button"
                  onClick={() => {
                    setThreeD((v) => {
                      const next = !v;
                      mapRef.current?.easeTo({
                        pitch: next
                          ? Math.max(mapRef.current.getPitch(), 36)
                          : 0,
                        duration: 500,
                      });
                      return next;
                    });
                  }}
                  className={cn(
                    "flex flex-col items-center gap-0.5 rounded-2xl px-2.5 py-2.5 text-[10px] font-bold shadow-[0_10px_24px_-14px_rgba(15,23,42,0.45)] ring-1 ring-black/5",
                    threeD
                      ? "bg-[#cfe8f8] text-[#0f172a]"
                      : "bg-white text-[#0f172a] dark:bg-[#152033] dark:text-white",
                  )}
                  aria-pressed={threeD}
                  aria-label="Toggle 3D pitch"
                >
                  <Layers className="size-4" />
                  3D
                </button>
              </div>

              <div className="pointer-events-auto absolute bottom-[calc(11rem+env(safe-area-inset-bottom))] left-3 sm:bottom-[12.5rem] sm:left-4">
                <button
                  type="button"
                  onClick={showCampus}
                  className="flex size-11 items-center justify-center rounded-full bg-[#cfe8f8] text-[#0f172a] shadow-[0_10px_24px_-12px_rgba(15,23,42,0.5)] ring-1 ring-black/5"
                  aria-label="Locate Lead City University"
                >
                  <LocateFixed className="size-5" />
                </button>
              </div>

              <div className="pointer-events-auto absolute inset-x-0 bottom-[calc(7.25rem+env(safe-area-inset-bottom))] flex justify-center sm:bottom-[8.5rem]">
                <button
                  type="button"
                  onClick={showCampus}
                  className="inline-flex items-center gap-2 rounded-full bg-[#012360] px-5 py-2.5 text-[13px] font-bold text-white shadow-[0_14px_32px_-14px_rgba(1,35,96,0.65)]"
                >
                  <MapPinned className="size-4" />
                  Find campus
                </button>
              </div>
            </>
          ) : null}
        </div>
      </div>

      {/* Campus modal — cover crop carousel, admin gallery with stock fallback */}
      <Dialog open={campusOpen} onOpenChange={setCampusOpen}>
        <DialogContent
          showCloseButton={false}
          className="gap-0 overflow-hidden border-0 bg-white p-0 shadow-[0_28px_60px_-28px_rgba(15,23,42,0.55)] sm:max-w-sm dark:bg-[#0b1220]"
        >
          <div className="relative aspect-4/3 overflow-hidden bg-[#0b1220] sm:aspect-16/10">
            <img
              src={campusShot.src}
              alt={campusShot.caption}
              className="absolute inset-0 size-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/10" />

            <DialogClose
              className="absolute right-2.5 top-2.5 z-20 flex size-8 items-center justify-center rounded-full bg-white text-[#012360] shadow-[0_8px_20px_-8px_rgba(0,0,0,0.55)] ring-1 ring-black/10 transition hover:bg-[#f8fafc]"
              aria-label="Close"
            >
              <X className="size-4" strokeWidth={2.5} />
            </DialogClose>

            {campusShots.length > 1 ? (
              <>
                <button
                  type="button"
                  aria-label="Previous campus photo"
                  onClick={() =>
                    setCampusPage(
                      (p) =>
                        (p - 1 + campusShots.length) % campusShots.length,
                    )
                  }
                  className="absolute left-2.5 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#012360] shadow-sm"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next campus photo"
                  onClick={() =>
                    setCampusPage((p) => (p + 1) % campusShots.length)
                  }
                  className="absolute right-2.5 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#012360] shadow-sm"
                >
                  <ChevronRight className="size-4" />
                </button>
              </>
            ) : null}

            <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#E8A317]">
                  Lead City University
                </p>
                <p className="mt-0.5 truncate font-display text-[15px] font-bold leading-tight text-white">
                  {campusShot.caption}
                </p>
              </div>
              {campusShots.length > 1 ? (
                <p className="shrink-0 rounded-full bg-black/35 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white/90 backdrop-blur-sm">
                  {safeCampusPage + 1}/{campusShots.length}
                </p>
              ) : null}
            </div>
          </div>

          <div className="px-5 pb-5 pt-3.5">
            {campusShots.length > 1 ? (
              <div className="mb-3.5 flex items-center justify-center gap-1.5">
                {campusShots.map((shot, i) => (
                  <button
                    key={`${shot.src}-${i}`}
                    type="button"
                    aria-label={`Show ${shot.label}`}
                    onClick={() => setCampusPage(i)}
                    className={cn(
                      "h-1.5 rounded-full transition-all",
                      i === safeCampusPage
                        ? "w-5 bg-[#012360]"
                        : "w-1.5 bg-[#cbd5e1]",
                    )}
                  />
                ))}
              </div>
            ) : null}

            <DialogHeader className="gap-1.5 text-left">
              <DialogTitle className="font-display text-lg text-[#012360] dark:text-white">
                Our campus home
              </DialogTitle>
              <DialogDescription className="text-[13px] leading-relaxed text-[#64748b]">
                Lead City University sits in the Toll-Gate Area of Ibadan, Oyo
                State — the home ground for LAPS physiotherapy students.
              </DialogDescription>
            </DialogHeader>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
