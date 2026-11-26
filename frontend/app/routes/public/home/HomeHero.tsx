import {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
} from "react";
import { Link } from "react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PubWrap } from "../shell/primitives";
import type { HeroExco } from "@/types";

const LABELS = [
  { title: "Live elections", to: "/elections" },
  { title: "Verified dues", to: "/dues" },
  { title: "Learning library", to: "/learning" },
  { title: "News", to: "/news" },
  { title: "Articles", to: "/news" },
  { title: "Programme", to: "/events" },
];

const POSE: Record<
  number,
  { tx: number; ry: number; tz: number; sc: number; z: number; op: number }
> = {
  [-3]: { tx: -340, ry: 60, tz: -95, sc: 0.88, z: 1, op: 1 },
  [-2]: { tx: -230, ry: 46, tz: -48, sc: 0.93, z: 2, op: 1 },
  [-1]: { tx: -115, ry: 32, tz: -8, sc: 0.97, z: 3, op: 1 },
  [0]: { tx: 0, ry: 0, tz: 100, sc: 1.04, z: 5, op: 1 },
  [1]: { tx: 115, ry: -32, tz: -8, sc: 0.97, z: 3, op: 1 },
  [2]: { tx: 230, ry: -46, tz: -48, sc: 0.93, z: 2, op: 1 },
  [3]: { tx: 340, ry: -60, tz: -95, sc: 0.88, z: 1, op: 1 },
};

function circularOffset(index: number, active: number, total: number) {
  if (total <= 1) return 0;
  let d = index - active;
  const half = Math.floor(total / 2);
  if (d > half) d -= total;
  if (d < -half) d += total;
  return d;
}

function poseFor(offset: number) {
  if (offset in POSE) return POSE[offset];
  const dir = offset < 0 ? -1 : 1;
  return {
    tx: dir * 420,
    ry: dir * 70,
    tz: -140,
    sc: 0.82,
    z: 0,
    op: 0,
  };
}

export default function HomeHero({
  associationName,
  heroExcos,
}: {
  associationName: string;
  heroExcos?: HeroExco[];
}) {
  const slides = useMemo(() => {
    return (heroExcos ?? [])
      .filter((e) => e.imageUrl?.trim() && e.name?.trim())
      .slice(0, 7);
  }, [heroExcos]);

  const startIndex = useMemo(() => {
    const i = slides.findIndex(
      (e) => /president/i.test(e.role) && !/vice/i.test(e.role),
    );
    return i >= 0 ? i : 0;
  }, [slides]);

  const [active, setActive] = useState(startIndex);
  const [freeze, setFreeze] = useState<ReadonlySet<number>>(() => new Set());

  useEffect(() => {
    setActive(startIndex);
  }, [startIndex]);

  const moveTo = (next: number) => {
    const n = slides.length;
    if (n < 2) return;
    const wrapping = new Set<number>();
    for (let i = 0; i < n; i++) {
      const before = circularOffset(i, active, n);
      const after = circularOffset(i, next, n);
      if (Math.abs(before - after) > 1) wrapping.add(i);
    }
    if (wrapping.size) {
      setFreeze(wrapping);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setFreeze(new Set()));
      });
    }
    setActive(next);
  };

  const go = (dir: -1 | 1) => {
    const n = slides.length;
    if (n < 2) return;
    moveTo((((active + dir) % n) + n) % n);
  };

  return (
    <section className="pub-hero-stage border-b border-(--pub-line)">
      <PubWrap className="pt-12 sm:pt-14 lg:pt-16">
        <div className="mx-auto max-w-2xl px-4 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-(--pub-gold)">
            Lead City University, Ibadan.
          </p>
          <h1 className="font-display mt-4 text-[clamp(2.4rem,5vw,3.75rem)] font-bold leading-[1.05] tracking-tight text-(--pub-ink)">
            Association life, at your fingertips.
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-(--pub-grey)">
            Physiotherapy students across every level use {associationName} for
            live elections, class resources, programme dates, and session dues —
            one membership home, one trusted place.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/register"
              className="pub-pill-cta pub-cta-ghost inline-flex items-center gap-3 rounded-full py-2 pl-6 pr-2 text-sm font-semibold"
            >
              Become a member
              <span className="flex size-9 items-center justify-center rounded-full bg-(--pub-gold) text-(--pub-on-gold)">
                <ArrowRight className="size-4" />
              </span>
            </Link>
            <Link
              to="/elections"
              className="pub-pill-cta pub-cta-solid inline-flex items-center rounded-full px-6 py-3 text-sm font-semibold"
            >
              Watch live results
            </Link>
          </div>
        </div>
      </PubWrap>

      {slides.length > 0 ? (
        <div className="relative mt-12 sm:mt-14">
          {slides.length > 1 ? (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                className="pub-cf-nav absolute left-3 top-1/2 z-20 flex size-11 -translate-y-1/2 items-center justify-center rounded-full sm:left-6 sm:size-12 lg:left-10"
                aria-label="Previous executive"
              >
                <ArrowLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                className="pub-cf-nav absolute right-3 top-1/2 z-20 flex size-11 -translate-y-1/2 items-center justify-center rounded-full sm:right-6 sm:size-12 lg:right-10"
                aria-label="Next executive"
              >
                <ArrowRight className="size-4" />
              </button>
            </>
          ) : null}

          <div className="pub-coverflow">
            <div className="pub-cf-stage">
              {slides.map((exco, i) => {
                const offset = circularOffset(i, active, slides.length);
                const pose = poseFor(offset);
                return (
                  <div
                    key={`exco-${i}`}
                    className={
                      freeze.has(i)
                        ? "pub-cf-slide pub-cf-no-tween"
                        : "pub-cf-slide"
                    }
                    style={
                      {
                        transform: `translateX(${pose.tx}px) rotateY(${pose.ry}deg) translateZ(${pose.tz}px) scale(${pose.sc})`,
                        opacity: pose.op,
                        zIndex: pose.z,
                      } as CSSProperties
                    }
                  >
                    <div className="pub-cf-face">
                      <img
                        src={exco.imageUrl}
                        alt=""
                        draggable={false}
                        className="size-full object-cover object-top"
                      />
                      <div className="pub-cf-caption">
                        {exco.role?.trim() ? (
                          <p className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-(--pub-gold)">
                            {exco.role}
                          </p>
                        ) : null}
                        <p className="mt-0.5 truncate text-sm font-bold text-white">
                          {exco.name}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {slides.length > 1 ? (
            <div className="mt-5 flex items-center justify-center gap-1.5">
              {slides.map((exco, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Show ${exco.role || "executive"}`}
                  onClick={() => moveTo(i)}
                  className={`h-1.5 rounded-full transition-all ${
                    i === active
                      ? "w-6 bg-(--pub-gold)"
                      : "w-1.5 bg-(--pub-ink)/20 hover:bg-(--pub-ink)/40"
                  }`}
                />
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      <PubWrap className="pb-12 pt-10 sm:pb-14">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-2.5 px-2 sm:gap-3">
          {LABELS.map((item) => (
            <Link
              key={item.title}
              to={item.to}
              className="inline-flex items-center rounded-full border border-(--pub-line) bg-(--pub-muted) px-4 py-2 text-[13px] font-semibold text-(--pub-ink) transition hover:border-(--pub-gold)/40 hover:bg-(--pub-gold)/15 hover:text-(--pub-ink) sm:px-5 sm:py-2.5 sm:text-sm"
            >
              {item.title}
            </Link>
          ))}
        </div>
      </PubWrap>
    </section>
  );
}
