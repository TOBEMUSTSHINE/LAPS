import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Users,
} from "lucide-react";
import { getSettings } from "@/lib/api";
import { cn } from "@/lib/utils";
import { PubWrap } from "../shell/primitives";

const FALLBACK_SHOTS = [
  { src: "/maps/lcu-senate.jpg", label: "Senate building" },
  { src: "/maps/lcu-campus.jpg", label: "Campus grounds" },
  { src: "/maps/lcu-gate.jpg", label: "Main gate" },
  { src: "/maps/lcu-drone.jpg", label: "Aerial view" },
] as const;

const FEATURES = [
  {
    icon: Users,
    title: "Who can join",
    copy: "Students in the physiotherapy programme. Register with a matric number or provisional identity while your matric is issued.",
    tone: "cream" as const,
  },
  {
    icon: GraduationCap,
    title: "What members get",
    copy: "Learning by level, AI study when access is active, a ballot in open elections, and direct messages with classmates.",
    tone: "sky" as const,
  },
  {
    icon: CalendarDays,
    title: "How the session runs",
    copy: "The executive publishes news and events, opens fair elections, and verifies dues that fund association programmes.",
    tone: "mist" as const,
  },
];

const TONE = {
  cream: "bg-[#FBF3E0]",
  sky: "bg-[#E8EEF7]",
  mist: "bg-[#F3E9EF]",
};

/**
 * Soft bento membership block — stacked info cards on mobile,
 * varied grid + campus image fade on larger screens.
 */
export default function AboutMembershipBento() {
  const settings = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const [page, setPage] = useState(0);

  const shots = useMemo(() => {
    const uploaded = (settings.data?.aboutCampusImageUrls ?? [])
      .map((url) => String(url ?? "").trim())
      .filter(Boolean);
    if (!uploaded.length) return [...FALLBACK_SHOTS];
    return uploaded.map((src, i) => ({
      src,
      label: FALLBACK_SHOTS[i]?.label ?? `Campus view ${i + 1}`,
    }));
  }, [settings.data?.aboutCampusImageUrls]);

  const safePage = shots.length ? page % shots.length : 0;
  const shot = shots[safePage] ?? FALLBACK_SHOTS[0];
  const ctaImage =
    settings.data?.aboutHeroImageUrl?.trim() ||
    shots[0]?.src ||
    FALLBACK_SHOTS[0].src;

  return (
    <PubWrap className="py-8 sm:py-12" data-aos>
      <div className="grid grid-cols-12 gap-3 sm:gap-4">
        {FEATURES.map((item) => (
          <article
            key={item.title}
            className={cn(
              "col-span-12 rounded-[1.35rem] p-5 shadow-[0_14px_36px_-22px_rgba(15,23,42,0.35)] sm:p-6 md:col-span-4",
              TONE[item.tone],
            )}
          >
            <span className="flex size-10 items-center justify-center rounded-2xl bg-white/85 text-[#012360] shadow-sm">
              <item.icon className="size-[18px]" strokeWidth={1.75} />
            </span>
            <h3 className="mt-4 font-display text-lg font-bold tracking-tight text-[#012360] sm:text-xl">
              {item.title}
            </h3>
            <p className="mt-2 text-[13px] leading-relaxed text-[#5a6475] sm:text-sm">
              {item.copy}
            </p>
          </article>
        ))}

        {/* Compact campus gallery — cover crop, caption overlay, no empty chrome */}
        <article className="col-span-12 overflow-hidden rounded-[1.35rem] shadow-[0_14px_36px_-22px_rgba(15,23,42,0.35)] ring-1 ring-black/5 md:col-span-4">
          <div className="relative aspect-4/5 bg-[#0b1220] sm:aspect-5/6">
            <img
              src={shot.src}
              alt={shot.label}
              className="absolute inset-0 size-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/10" />

            {shots.length > 1 ? (
              <>
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() =>
                    setPage((p) => (p - 1 + shots.length) % shots.length)
                  }
                  className="absolute left-2.5 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#012360] shadow-sm backdrop-blur-sm"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() => setPage((p) => (p + 1) % shots.length)}
                  className="absolute right-2.5 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#012360] shadow-sm backdrop-blur-sm"
                >
                  <ChevronRight className="size-4" />
                </button>
              </>
            ) : null}

            <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-5">
              <p className="font-display text-[15px] font-bold leading-tight text-white sm:text-base">
                {shot.label}
              </p>
              <p className="mt-0.5 text-[11px] text-white/75">
                Lead City University · Ibadan
              </p>
              {shots.length > 1 ? (
                <div className="mt-3 flex gap-1.5">
                  {shots.map((s, i) => (
                    <button
                      key={`${s.src}-${i}`}
                      type="button"
                      aria-label={`Show ${s.label}`}
                      onClick={() => setPage(i)}
                      className={cn(
                        "h-1.5 rounded-full transition-all",
                        i === safePage
                          ? "w-5 bg-white"
                          : "w-1.5 bg-white/45",
                      )}
                    />
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </article>

        {/* Wide campus CTA */}
        <article className="relative col-span-12 overflow-hidden rounded-[1.35rem] bg-white shadow-[0_14px_36px_-22px_rgba(15,23,42,0.35)] ring-1 ring-black/5 md:col-span-8 dark:bg-[#152033] dark:ring-white/10">
          <div className="relative grid min-h-[220px] md:min-h-[240px] md:grid-cols-[1.05fr_0.95fr]">
            <div className="relative z-10 flex flex-col justify-center px-5 py-6 sm:px-7 sm:py-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E8A317]">
                Ibadan campus
              </p>
              <h3 className="mt-2 max-w-[16ch] font-display text-2xl font-bold leading-tight tracking-tight text-[#012360] sm:text-[1.75rem] dark:text-white">
                Home for physiotherapy students at Lead City.
              </h3>
              <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-[#5a6475] sm:text-sm">
                One membership desk for news, ballots, programmes, and
                clearance — grounded on the Oyo State campus.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <Link
                  to="/register"
                  className="inline-flex h-10 items-center rounded-full bg-[#0f172a] px-5 text-[13px] font-bold text-white transition hover:bg-[#012360]"
                >
                  Join LAPS
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    window.scrollTo({ top: 0, behavior: "smooth" })
                  }
                  className="inline-flex size-10 items-center justify-center rounded-full bg-[#eef2f7] text-[#012360] transition hover:bg-[#e2e8f0] dark:bg-white/10 dark:text-white"
                  aria-label="Back to campus map"
                >
                  <ArrowUpRight className="size-4" />
                </button>
              </div>
            </div>

            <div className="pointer-events-none absolute inset-y-0 right-0 w-[58%] md:relative md:w-auto">
              <img
                src={ctaImage}
                alt=""
                className="h-full w-full object-cover object-[center_20%]"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-white via-white/70 to-transparent md:via-white/50 dark:from-[#152033] dark:via-[#152033]/75" />
            </div>
          </div>
        </article>
      </div>
    </PubWrap>
  );
}
