import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { Link } from "react-router";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ArrowPill, GoldMark, PubWrap, SectionHead } from "./primitives";

const PASTELS = [
  "bg-[#FBF3E0] text-[#012360] dark:bg-[#2f2818] dark:text-[#f6ecd8]",
  "bg-[#E8EEF7] text-[#012360] dark:bg-[#1a2436] dark:text-[#e8eef7]",
  "bg-[#F3E9EF] text-[#012360] dark:bg-[#2a1f28] dark:text-[#f3e9ef]",
] as const;

/** Centered product-style hero (TimBot length). No sparkle chrome. */
export function CenterHero({
  eyebrow,
  title,
  copy,
  primary,
  secondary,
  visual,
}: {
  eyebrow?: string;
  title: ReactNode;
  copy: string;
  primary: ReactNode;
  secondary?: ReactNode;
  visual: ReactNode;
}) {
  return (
    <section className="pub-wrap pb-6 pt-10 text-center sm:pb-8 sm:pt-14">
      <div className="pub-bounce-in mx-auto max-w-3xl">
        {eyebrow ? (
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-(--pub-gold)">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-display mt-4 text-[clamp(2.15rem,5vw,3.65rem)] font-bold leading-[1.06] tracking-tight text-(--pub-ink)">
          {title}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-(--pub-grey) sm:text-base">
          {copy}
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {primary}
          {secondary}
        </div>
      </div>
      <div className="pub-tilt-float relative mx-auto mt-10 max-w-4xl sm:mt-12">
        {visual}
      </div>
    </section>
  );
}

export function FeatureTrio({
  items,
}: {
  items: {
    icon: ComponentType<{ className?: string }>;
    title: string;
    copy: string;
  }[];
}) {
  return (
    <PubWrap className="py-10 sm:py-14" data-aos>
      <div className="grid gap-4 md:grid-cols-3">
        {items.map((item, i) => (
          <div
            key={item.title}
            className={cn(
              "pub-soft-card pub-bounce-in rounded-3xl p-6 sm:p-7",
              PASTELS[i % PASTELS.length],
            )}
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <span className="flex size-11 items-center justify-center rounded-2xl bg-white/80 text-[#012360] shadow-sm dark:bg-white/10 dark:text-[#E8A317]">
              <item.icon className="size-5" />
            </span>
            <h3 className="mt-5 font-display text-xl font-bold tracking-tight">
              {item.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5c6b82] dark:text-white/65">
              {item.copy}
            </p>
          </div>
        ))}
      </div>
    </PubWrap>
  );
}

export function WhySplit({
  title,
  copy,
  points,
  media,
}: {
  title: ReactNode;
  copy?: string;
  points: {
    icon: ComponentType<{ className?: string }>;
    title: string;
    copy: string;
    tone?: "gold" | "brand" | "muted";
  }[];
  media: ReactNode;
}) {
  const tones = {
    gold: "bg-(--pub-gold)/20 text-[#012360] dark:bg-(--pub-gold)/25 dark:text-[#f6ecd8]",
    brand: "bg-(--pub-brand) text-(--pub-on-brand)",
    muted: "bg-(--pub-muted) text-(--pub-ink)",
  };
  return (
    <PubWrap className="py-10 sm:py-14" data-aos>
      <SectionHead title={title} copy={copy} className="mb-8 max-w-3xl" />
      <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div className="pub-float relative">{media}</div>
        <ul className="space-y-5">
          {points.map((point) => (
            <li key={point.title} className="flex gap-4">
              <span
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-2xl",
                  tones[point.tone ?? "muted"],
                )}
              >
                <point.icon className="size-5" />
              </span>
              <div>
                <p className="font-display text-lg font-bold text-(--pub-ink)">
                  {point.title}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-(--pub-grey)">
                  {point.copy}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </PubWrap>
  );
}

export function ShowcaseBand({
  title,
  copy,
  children,
  className,
}: {
  title?: ReactNode;
  copy?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn("bg-(--pub-muted)/60 py-10 sm:py-14", className)}
      data-aos
    >
      <PubWrap>
        {title ? (
          <SectionHead
            title={title}
            copy={copy}
            align="center"
            className="mb-8"
          />
        ) : null}
        <div className="pub-showcase-frame pub-bounce mx-auto max-w-5xl">
          {children}
        </div>
      </PubWrap>
    </section>
  );
}

export function PathwayGrid({
  title,
  copy,
  items,
}: {
  title: ReactNode;
  copy?: string;
  items: { label: string; to: string; hint?: string }[];
}) {
  return (
    <PubWrap className="py-10 sm:py-14" data-aos>
      <SectionHead title={title} copy={copy} align="center" className="mb-8" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {items.map((item, i) => (
          <Link
            key={item.to + item.label}
            to={item.to}
            className={cn(
              "pub-soft-card flex min-h-24 flex-col items-center justify-center rounded-2xl border border-(--pub-line) bg-white px-3 py-5 text-center dark:bg-[#152033] dark:border-white/10",
              i % 2 === 0 ? "pub-bounce" : "pub-bounce-b",
            )}
            style={{ animationDelay: `${(i % 4) * 0.15}s` }}
          >
            <p className="text-sm font-bold text-(--pub-ink)">{item.label}</p>
            {item.hint ? (
              <p className="mt-1 text-[11px] text-(--pub-grey)">{item.hint}</p>
            ) : null}
          </Link>
        ))}
      </div>
    </PubWrap>
  );
}

export function QuoteSlider({
  slides,
}: {
  slides: { quote: string; attribution: string; role?: string }[];
}) {
  const [index, setIndex] = useState(0);
  const safe = slides.length ? slides : [];

  useEffect(() => {
    if (safe.length < 2) return;
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % safe.length),
      5600,
    );
    return () => window.clearInterval(id);
  }, [safe.length]);

  if (!safe.length) return null;
  const slide = safe[index] ?? safe[0];

  return (
    <PubWrap className="py-10 sm:py-14" data-aos>
      <div className="mx-auto max-w-2xl text-center">
        <div
          key={index}
          className="pub-bounce-in rounded-4xl border border-(--pub-line) bg-white px-6 py-10 shadow-[0_22px_50px_-32px_rgba(1,35,96,0.35)] dark:border-white/10 dark:bg-[#152033] dark:shadow-[0_22px_50px_-32px_rgba(0,0,0,0.55)] sm:px-10"
        >
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-(--pub-brand) font-display text-xl font-bold text-(--pub-on-brand)">
            {(slide.attribution[0] || "L").toUpperCase()}
          </div>
          <blockquote className="mt-6 font-display text-xl font-semibold leading-snug tracking-tight text-(--pub-ink) sm:text-2xl">
            “{slide.quote}”
          </blockquote>
          <p className="mt-5 text-sm font-bold text-(--pub-ink)">
            {slide.attribution}
          </p>
          {slide.role ? (
            <p className="mt-1 text-xs text-(--pub-grey)">{slide.role}</p>
          ) : null}
        </div>
        {safe.length > 1 ? (
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              aria-label="Previous quote"
              onClick={() =>
                setIndex((i) => (i - 1 + safe.length) % safe.length)
              }
              className="flex size-9 items-center justify-center rounded-full border border-(--pub-line) bg-white text-(--pub-ink) transition hover:bg-(--pub-muted) dark:border-white/10 dark:bg-[#152033]"
            >
              <ChevronLeft className="size-4" />
            </button>
            <div className="flex gap-1.5">
              {safe.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Go to quote ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={cn(
                    "h-2 rounded-full transition-all",
                    i === index
                      ? "w-6 bg-(--pub-brand)"
                      : "w-2 bg-(--pub-brand)/25",
                  )}
                />
              ))}
            </div>
            <button
              type="button"
              aria-label="Next quote"
              onClick={() => setIndex((i) => (i + 1) % safe.length)}
              className="flex size-9 items-center justify-center rounded-full border border-(--pub-line) bg-white text-(--pub-ink) transition hover:bg-(--pub-muted) dark:border-white/10 dark:bg-[#152033]"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        ) : null}
      </div>
    </PubWrap>
  );
}

export function SplitCta({
  title,
  checks,
  primary,
  secondary,
  media,
}: {
  title: ReactNode;
  checks: string[];
  primary: ReactNode;
  secondary?: ReactNode;
  media: ReactNode;
}) {
  return (
    <PubWrap className="pb-16 pt-4 sm:pb-20" data-aos>
      <div className="grid overflow-hidden rounded-4xl bg-(--pub-brand) text-(--pub-on-brand) lg:grid-cols-2">
        <div className="flex flex-col justify-center px-6 py-10 sm:px-10 sm:py-12 lg:py-14">
          <h2 className="font-display text-[clamp(1.7rem,3.2vw,2.4rem)] font-bold leading-[1.12] tracking-tight">
            {title}
          </h2>
          <ul className="mt-5 space-y-2.5">
            {checks.map((c) => (
              <li key={c} className="flex items-start gap-2.5 text-sm text-(--pub-on-brand)/80">
                <Check className="mt-0.5 size-4 shrink-0 text-(--pub-gold)" />
                {c}
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            {primary}
            {secondary}
          </div>
        </div>
        <div className="relative min-h-56 bg-(--pub-brand-deep)/40 lg:min-h-full">
          {media}
        </div>
      </div>
    </PubWrap>
  );
}

export function GhostPill({
  to,
  children,
}: {
  to: string;
  children: ReactNode;
}) {
  return (
    <Link
      to={to}
      className="inline-flex items-center rounded-full border border-(--pub-line) bg-white px-5 py-2.5 text-sm font-semibold text-(--pub-ink) transition hover:border-(--pub-brand)/30 hover:bg-(--pub-muted) dark:border-white/12 dark:bg-white/10"
    >
      {children}
    </Link>
  );
}

export { ArrowPill, GoldMark, PubWrap };
