import type { ComponentPropsWithoutRef } from "react";
import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function PubWrap({
  children,
  className,
  ...rest
}: ComponentPropsWithoutRef<"div">) {
  return (
    <div className={cn("pub-wrap", className)} {...rest}>
      {children}
    </div>
  );
}

export function ArrowPill({
  to,
  children,
  tone = "soft",
  className,
}: {
  to: string;
  children: React.ReactNode;
  tone?: "soft" | "ink" | "gold";
  className?: string;
}) {
  const tones = {
    soft:
      "bg-[#ECEFF3] text-(--pub-on-gold) dark:bg-white/12 dark:text-(--pub-ink)",
    ink: "bg-(--pub-brand) text-(--pub-on-brand)",
    gold: "bg-(--pub-gold) text-(--pub-on-gold)",
  };
  const dot = {
    soft: "bg-(--pub-gold) text-(--pub-on-gold)",
    ink: "bg-(--pub-gold) text-(--pub-on-gold)",
    gold: "bg-(--pub-brand) text-(--pub-on-brand)",
  };
  return (
    <Link
      to={to}
      className={cn(
        "pub-pill-cta group inline-flex items-center gap-3 rounded-full py-2 pl-5 pr-2 text-sm font-semibold",
        tones[tone],
        className,
      )}
    >
      {children}
      <span
        className={cn(
          "flex size-9 items-center justify-center rounded-full",
          dot[tone],
        )}
      >
        <ArrowUpRight className="pub-arrow size-4" />
      </span>
    </Link>
  );
}

export function RoundIconLink({
  to,
  label,
  className,
}: {
  to: string;
  label: string;
  className?: string;
}) {
  return (
    <Link
      to={to}
      aria-label={label}
      className={cn(
        "group inline-flex size-11 items-center justify-center rounded-full bg-(--pub-brand) text-(--pub-on-brand) transition hover:scale-105",
        className,
      )}
    >
      <ArrowUpRight className="pub-arrow size-4" />
    </Link>
  );
}

export function SoftPanel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-4xl bg-(--pub-muted) p-6 sm:rounded-[2.25rem] sm:p-8 lg:p-10",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function GoldMark({ children }: { children: React.ReactNode }) {
  return <span className="text-(--pub-ink)">{children}</span>;
}

export function ChipRow({
  items,
  className,
}: {
  items: string[];
  className?: string;
}) {
  if (items.length === 0) return null;
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2 pt-8 lg:pt-10",
        className,
      )}
    >
      {items.map((item) => (
        <span
          key={item}
          className="inline-flex items-center rounded-full border border-(--pub-line) bg-(--pub-muted) px-3.5 py-1.5 text-[12px] font-semibold text-(--pub-ink) sm:px-4 sm:py-2 sm:text-[13px]"
        >
          {item}
        </span>
      ))}
    </div>
  );
}

export function SectionHead({
  badge,
  title,
  copy,
  align = "left",
  className,
}: {
  badge?: string;
  title: React.ReactNode;
  copy?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {badge ? (
        <span className="inline-flex items-center rounded-full border border-(--pub-line) bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-(--pub-gold)">
          {badge}
        </span>
      ) : null}
      <h2
        className={cn(
          "font-display text-[clamp(1.65rem,3.4vw,2.45rem)] font-bold leading-[1.12] tracking-tight text-(--pub-ink)",
          badge ? "mt-4" : null,
        )}
      >
        {title}
      </h2>
      {copy ? (
        <p className="mt-3 text-sm leading-relaxed text-(--pub-grey) sm:text-[15px]">
          {copy}
        </p>
      ) : null}
    </div>
  );
}

export function CloseCta({
  title,
  copy,
  primary,
  secondary,
}: {
  title: React.ReactNode;
  copy: string;
  primary: React.ReactNode;
  secondary?: React.ReactNode;
}) {
  return (
    <section className="pub-wrap pb-16 pt-4 sm:pb-20">
      <div className="relative overflow-hidden rounded-4xl bg-(--pub-muted) px-6 py-12 text-center sm:rounded-[2.25rem] sm:px-10 sm:py-14">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-(--pub-gold)">
          Next step
        </p>
        <h2 className="font-display mx-auto mt-3 max-w-xl text-[clamp(1.75rem,3.6vw,2.6rem)] font-bold leading-[1.1] tracking-tight text-(--pub-ink)">
          {title}
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-(--pub-grey) sm:text-[15px]">
          {copy}
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {primary}
          {secondary}
        </div>
      </div>
    </section>
  );
}

export function PageHero({
  eyebrow,
  title,
  copy,
  action,
  visual,
  chips,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  copy: string;
  action?: React.ReactNode;
  visual?: React.ReactNode;
  chips?: string[];
}) {
  return (
    <section className="pub-wrap py-10 lg:py-14">
      <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div className="pub-rise max-w-xl">
          {eyebrow ? (
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-(--pub-gold)">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="font-display mt-3 text-[clamp(2.2rem,4.8vw,3.6rem)] font-bold leading-[1.05] tracking-tight text-(--pub-ink)">
            {title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-(--pub-grey)">
            {copy}
          </p>
          {action ? <div className="mt-7">{action}</div> : null}
        </div>
        {visual ? (
          <div className="pub-rise pub-d2 relative">{visual}</div>
        ) : null}
      </div>
      {chips?.length ? <ChipRow items={chips} /> : null}
    </section>
  );
}
