import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  ArrowUpRight,
  Handshake,
  Megaphone,
  Package,
  Send,
  ShieldCheck,
  Users,
} from "lucide-react";
import BrandLogo from "@/components/global/BrandLogo";

const FAN_CARDS = [
  {
    tone: "gold" as const,
    label: "Academic award",
    code: "LAPS · AWD",
    holder: "Excellence prize",
    meta: "Named trophy",
  },
  {
    tone: "ink" as const,
    label: "Congress partner",
    code: "LAPS · CNG",
    holder: "Stage & branding",
    meta: "Keynote rights",
  },
  {
    tone: "deep" as const,
    label: "Sports kit",
    code: "LAPS · KIT",
    holder: "Team outfit",
    meta: "Season branding",
  },
];

const STRIP = [
  {
    icon: Handshake,
    title: "Fund a lane",
    copy: "Congress, kits, awards, or custom welfare — pick what fits your brief.",
  },
  {
    icon: ShieldCheck,
    title: "Clear terms",
    copy: "Professional reply from the executive with naming rights and deliverables.",
  },
  {
    icon: Users,
    title: "Student impact",
    copy: "Your brand lands with physiotherapy students who feel the difference.",
  },
];

const MOBILE_PILLS = [
  { icon: Send, title: "Clear brief", copy: "Pick a lane, send an enquiry." },
  {
    icon: Megaphone,
    title: "Real impact",
    copy: "Congress, kits, awards, welfare.",
  },
];

export default function SponsorHero({
  associationName,
  avatarUrl,
}: {
  associationName: string;
  avatarUrl?: string;
  avatarName?: string;
}) {
  return (
    <section className="relative overflow-x-clip pb-6 pt-6 sm:pb-10 sm:pt-10">
      <div className="pub-wrap relative" data-aos>
        {/* —— Mobile: centered stack —— */}
        <div className="mx-auto max-w-xl text-center md:hidden">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-(--pub-gold)">
            Partners · LAPS
          </p>

          <h1 className="font-display mt-4 text-[clamp(2.15rem,8.5vw,3.25rem)] font-bold leading-[1.08] tracking-tight text-(--pub-ink)">
            Let&apos;s start something{" "}
            <span className="relative inline-block text-(--pub-ink)">
              big
              <svg
                aria-hidden
                className="pointer-events-none absolute -bottom-1 left-[-4%] w-[108%] text-(--pub-gold)"
                viewBox="0 0 120 12"
                fill="none"
              >
                <path
                  d="M2 8c18-6 36 4 54-2s36-4 52 3"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  className="sponsor-draw"
                />
              </svg>
            </span>{" "}
            <span className="font-semibold text-(--pub-grey)">
              with LAPS.
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-88 text-[14px] leading-relaxed text-(--pub-grey) sm:max-w-md sm:text-[15px]">
            Clinics, brands, and alumni fund congress, kits, awards, and student
            welfare — with a clear brief from the executive.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 px-1">
            <Link
              to="#enquiry"
              className="pub-pill-cta inline-flex items-center gap-2.5 rounded-full bg-(--pub-brand) py-2 pl-5 pr-2 text-sm font-semibold text-(--pub-on-brand) shadow-[0_14px_32px_-16px_rgba(1,35,96,0.5)]"
            >
              Get started
              <span className="flex size-9 items-center justify-center rounded-full bg-(--pub-gold) text-(--pub-on-gold)">
                <ArrowUpRight className="size-4" />
              </span>
            </Link>
            <a
              href="#packages"
              className="pub-pill-cta inline-flex items-center gap-2 rounded-full border border-(--pub-line) bg-white px-4 py-2.5 text-sm font-semibold text-(--pub-ink)"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-(--pub-gold)/15 text-(--pub-ink)">
                <Package className="size-3.5" />
              </span>
              View packages
            </a>
          </div>

          <div className="mx-auto mt-8 grid max-w-sm grid-cols-2 gap-4 px-2">
            {MOBILE_PILLS.map((item) => (
              <div
                key={item.title}
                className="flex flex-col items-center gap-2 text-center"
              >
                <span className="flex size-11 items-center justify-center rounded-full bg-(--pub-brand) text-(--pub-on-brand) shadow-sm">
                  <item.icon className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-(--pub-ink)">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-(--pub-grey)">
                    {item.copy}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="relative mx-auto mt-10 w-full max-w-70 pb-4 pt-8 sm:max-w-[20rem]">
            <div className="pub-float absolute left-[8%] top-0 z-20 size-12 overflow-hidden rounded-full bg-white shadow-[0_16px_36px_-14px_rgba(1,35,96,0.45)] ring-4 ring-white sm:size-14">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt=""
                  className="size-full object-cover"
                />
              ) : (
                <span className="flex size-full items-center justify-center bg-(--pub-muted)">
                  <BrandLogo seal className="size-9" />
                </span>
              )}
            </div>

            {/* Small floating package chips around the fan */}
            <div className="pub-float-b absolute -left-1 top-[42%] z-10 hidden rounded-xl border border-(--pub-line) bg-white px-2.5 py-1.5 text-[10px] font-bold text-(--pub-ink) shadow-md sm:block">
              Congress
            </div>
            <div className="pub-float-c absolute -right-1 top-[28%] z-10 rounded-xl border border-(--pub-line) bg-white px-2.5 py-1.5 text-[10px] font-bold text-(--pub-ink) shadow-md">
              Awards
            </div>

            <CardFan size="mobile" />
          </div>
        </div>

        {/* —— Tablet + desktop: split composition —— */}
        <div className="hidden items-center gap-8 md:grid md:grid-cols-[1.05fr_0.95fr] lg:gap-10 xl:gap-12">
          <div className="relative max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-(--pub-grey)">
              Partners · {associationName}
            </p>
            <h1 className="font-display mt-4 text-[clamp(2.25rem,4.2vw,4.15rem)] font-bold leading-[1.02] tracking-tight text-(--pub-ink)">
              Let&apos;s start something{" "}
              <span className="relative inline-block">
                big
                <svg
                  aria-hidden
                  className="pointer-events-none absolute -bottom-1 left-[-4%] w-[108%] text-(--pub-gold)"
                  viewBox="0 0 120 12"
                  fill="none"
                >
                  <path
                    d="M2 8c18-6 36 4 54-2s36-4 52 3"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    className="sponsor-draw"
                  />
                </svg>
              </span>{" "}
              with LAPS.
            </h1>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-(--pub-grey)">
              Clinics, brands, and alumni fund congress, kits, awards, and
              student welfare — with a clear brief from the executive.
            </p>

            <div className="relative mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="#enquiry"
                className="pub-pill-cta pub-cta-solid inline-flex items-center gap-3 rounded-full py-2 pl-6 pr-2 text-sm font-semibold"
              >
                Get started
                <span className="flex size-9 items-center justify-center rounded-full bg-(--pub-gold) text-(--pub-on-gold)">
                  <ArrowUpRight className="size-4" />
                </span>
              </Link>
              <a
                href="#packages"
                className="pub-pill-cta pub-cta-ghost inline-flex items-center gap-2.5 rounded-full px-5 py-3 text-sm font-semibold"
              >
                <span className="flex size-8 items-center justify-center rounded-full border-2 border-(--pub-gold) text-(--pub-ink)">
                  <Package className="size-3.5" />
                </span>
                View packages
              </a>
            </div>

            <div className="mt-10 grid max-w-md grid-cols-2 gap-5">
              {MOBILE_PILLS.map((item) => (
                <div key={item.title} className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-(--pub-brand) text-(--pub-on-brand)">
                    <item.icon className="size-4" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-(--pub-ink)">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-snug text-(--pub-grey)">
                      {item.copy}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[20rem] justify-self-end pb-16 pt-4 lg:max-w-88 lg:pb-20 xl:max-w-[24rem]">
            <div className="pub-float absolute left-[10%] top-0 z-20 size-14 overflow-hidden rounded-full bg-white shadow-[0_16px_36px_-14px_rgba(1,35,96,0.45)] ring-4 ring-white lg:size-16">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt=""
                  className="size-full object-cover"
                />
              ) : (
                <span className="flex size-full items-center justify-center bg-(--pub-muted)">
                  <BrandLogo seal className="size-9 lg:size-10" />
                </span>
              )}
            </div>
            <CardFan size="desktop" />
          </div>
        </div>

        {/* Dark feature strip — clear of fan overflow */}
        <div className="relative z-10 mt-12 overflow-hidden rounded-3xl bg-[linear-gradient(135deg,#041530_0%,var(--pub-brand)_48%,var(--pub-brand-deep)_100%)] px-4 py-5 text-(--pub-on-brand) shadow-[0_28px_60px_-32px_rgba(1,35,96,0.55)] sm:mt-14 sm:rounded-4xl sm:px-8 sm:py-7 md:mt-16 lg:mt-20">
          <div className="grid gap-5 sm:grid-cols-3 sm:gap-0">
            {STRIP.map((feat, i) => (
              <div
                key={feat.title}
                className="relative flex gap-3 border-b border-white/10 pb-5 last:border-0 last:pb-0 sm:border-0 sm:px-5 sm:pb-0"
              >
                {i > 0 ? (
                  <span
                    aria-hidden
                    className="absolute -left-1 top-1/2 hidden -translate-y-1/2 text-(--pub-gold)/50 sm:block"
                  >
                    <ArrowUpRight className="size-4 rotate-45" />
                  </span>
                ) : null}
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-(--pub-gold)">
                  <feat.icon className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-bold">{feat.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-white/65 sm:text-[13px]">
                    {feat.copy}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function CardFan({ size }: { size: "mobile" | "desktop" }) {
  const [active, setActive] = useState(0);
  const n = FAN_CARDS.length;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setActive((i) => (i + 1) % n);
    }, 2000);
    return () => window.clearInterval(id);
  }, [n]);

  return (
    <div
      className={
        size === "mobile"
          ? "sponsor-card-fan relative mx-auto h-66 w-54"
          : "sponsor-card-fan relative mx-auto h-76 w-62 lg:h-88 lg:w-[18rem]"
      }
    >
      {FAN_CARDS.map((card, i) => {
        const pose = ((i - active) % n + n) % n;
        return <PartnerCard key={card.label} card={card} pose={pose} />;
      })}
    </div>
  );
}

function PartnerCard({
  card,
  pose,
}: {
  card: (typeof FAN_CARDS)[number];
  pose: number;
}) {
  const tones = {
    gold: "bg-[linear-gradient(145deg,#f0c14d_0%,#E8A317_45%,#c8870f_100%)] text-(--pub-on-gold)",
    ink: "bg-[linear-gradient(145deg,#0D357D_0%,#012360_55%,#041530_100%)] text-white",
    deep: "bg-[linear-gradient(145deg,#16448f_0%,#0a2f6e_50%,#061828_100%)] text-white",
  };

  const muted = {
    gold: "text-(--pub-on-gold)/55",
    ink: "text-white/45",
    deep: "text-white/45",
  };

  return (
    <article
      className={`sponsor-fan-card absolute inset-x-0 top-0 overflow-hidden rounded-[1.35rem] p-5 shadow-[0_28px_50px_-22px_rgba(1,35,96,0.5)] sm:rounded-3xl sm:p-6 ${tones[card.tone]}`}
      data-pose={pose}
    >
      <div className="flex items-start justify-between gap-3">
        <BrandLogo
          seal
          className={`size-9 ring-2 ${card.tone === "gold" ? "ring-black/10" : "ring-white/25"}`}
        />
        <p
          className={`text-[10px] font-bold uppercase tracking-[0.16em] ${muted[card.tone]}`}
        >
          Partner card
        </p>
      </div>

      <div className="mt-8 flex items-center gap-2">
        <span
          className={`block h-7 w-9 rounded-md ${card.tone === "gold" ? "bg-black/15" : "bg-white/15"}`}
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(255,255,255,0.12) 2px, rgba(255,255,255,0.12) 3px)",
          }}
        />
        <span className={`text-[10px] font-semibold ${muted[card.tone]}`}>
          {card.code}
        </span>
      </div>

      <p className="mt-6 font-display text-xl font-bold tracking-tight sm:text-2xl">
        {card.label}
      </p>
      <div className="mt-4 flex items-end justify-between gap-3 border-t border-current/10 pt-3">
        <div>
          <p
            className={`text-[9px] font-semibold uppercase tracking-[0.14em] ${muted[card.tone]}`}
          >
            Lane
          </p>
          <p className="mt-0.5 text-sm font-semibold">{card.holder}</p>
        </div>
        <div className="text-right">
          <p
            className={`text-[9px] font-semibold uppercase tracking-[0.14em] ${muted[card.tone]}`}
          >
            Perk
          </p>
          <p className="mt-0.5 text-sm font-semibold">{card.meta}</p>
        </div>
      </div>
    </article>
  );
}
