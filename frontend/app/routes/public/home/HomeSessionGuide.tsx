import { Link } from "react-router";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  Landmark,
  Mail,
  ShieldCheck,
  Vote,
} from "lucide-react";
import type { PlatformSettings } from "@/types";
import BrandLogo from "@/components/global/BrandLogo";
import {
  LAPS_INSTAGRAM_HANDLE,
  LAPS_INSTAGRAM_URL,
  publicContactEmail,
} from "@/lib/public-contact";
import { ArrowPill } from "../shell/primitives";

function InstagramGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}


const STEPS = [
  {
    n: "01",
    title: "Create your membership profile",
    copy: "Register with your full name, level, and contact details so the executive can verify you as a physiotherapy student.",
    to: "/register",
    cta: "Register now",
    icon: ClipboardList,
  },
  {
    n: "02",
    title: "Clear session dues",
    copy: "Transfer the published amount to the association account, then upload your receipt for verification.",
    to: "/dues",
    cta: "Pay dues",
    icon: ShieldCheck,
  },
  {
    n: "03",
    title: "Use member tools",
    copy: "Once cleared, vote in open ballots, browse the learning library, and stay on top of programme dates and desk news.",
    to: "/learning",
    cta: "Open tools",
    icon: BookOpen,
  },
] as const;

const UNLOCKS = [
  {
    icon: Vote,
    title: "Elections & tallies",
    copy: "Cast a verified ballot when races open, and follow live results with the rest of the association.",
  },
  {
    icon: BookOpen,
    title: "Learning library",
    copy: "Notes, slides, and past questions filtered by academic level — plus AI study when access is active.",
  },
  {
    icon: GraduationCap,
    title: "Programme & desk",
    copy: "Published events only, plus official news so cancelled dates never clutter your calendar.",
  },
] as const;

export default function HomeSessionGuide({
  associationName,
  settings,
  duesLabel,
}: {
  associationName: string;
  settings?: PlatformSettings;
  duesLabel: string;
}) {
  const session = settings?.duesSession?.trim() || "";
  const bankReady = Boolean(
    settings?.bankName?.trim() &&
      settings?.accountName?.trim() &&
      settings?.accountNumber?.trim(),
  );
  const instructions = settings?.duesInstructions?.trim() || "";
  const learningImage = settings?.learningCardImageUrl?.trim() || "";

  return (
    <section>
      <div className="pub-rise mx-auto max-w-2xl text-center">
        <span className="inline-flex rounded-full border border-(--pub-ink)/15 px-3.5 py-1 text-[12px] font-medium text-(--pub-ink)">
          Session guide
        </span>
        <h2 className="font-display mt-5 text-3xl font-bold tracking-tight text-(--pub-ink) sm:text-4xl lg:text-[2.75rem]">
          How {associationName} works this session.
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-(--pub-grey) sm:text-[15px]">
          A clear path from registration to dues clearance — then elections,
          learning, and programme access for every physiotherapy level.
        </p>
      </div>

      {/* Steps */}
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {STEPS.map((step, i) => {
          const Icon = step.icon;
          return (
            <div
              key={step.n}
              className="pub-soft pub-soft-lift flex flex-col rounded-[1.75rem] border border-(--pub-line) bg-white p-6 dark:bg-white/5 sm:p-7"
              style={{ animationDelay: `${80 + i * 90}ms` }}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-display text-sm font-bold tracking-[0.18em] text-(--pub-gold)">
                  {step.n}
                </span>
                <span className="flex size-10 items-center justify-center rounded-full bg-(--pub-muted) text-(--pub-ink) transition duration-300 group-hover:scale-105 dark:bg-white/10">
                  <Icon className="size-4" />
                </span>
              </div>
              <h3 className="font-display mt-5 text-xl font-bold tracking-tight text-(--pub-ink)">
                {step.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-(--pub-grey)">
                {step.copy}
              </p>
              <Link
                to={step.to}
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-(--pub-ink) transition-all duration-300 hover:gap-3"
              >
                {step.cta}
                <ArrowRight className="size-4" />
              </Link>
            </div>
          );
        })}
      </div>

      {/* Breathing room after steps → dues + unlocks as separate cards */}
      <div className="mt-12 grid gap-5 md:grid-cols-[1.15fr_0.85fr] md:items-stretch">
        <div
          className="pub-soft pub-soft-lift flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-(--pub-line) bg-(--pub-muted) dark:bg-white/4"
          style={{ animationDelay: "220ms" }}
        >
          {/* Top: copy + phone as one balanced band */}
          <div className="grid items-center gap-8 p-6 sm:p-8 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:gap-6 lg:gap-10">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-(--pub-gold)">
                Dues details
              </p>
              <h3 className="font-display mt-2 text-2xl font-bold tracking-tight text-(--pub-ink) sm:text-3xl">
                {session || "Association dues"}
              </h3>
              {instructions ? (
                <p className="mt-3 max-w-md text-sm leading-relaxed text-(--pub-grey)">
                  {instructions}
                </p>
              ) : (
                <p className="mt-3 max-w-md text-sm leading-relaxed text-(--pub-grey)">
                  Payment instructions will appear here once the executive
                  publishes them.
                </p>
              )}

              <ul className="mt-6 hidden space-y-2.5 md:block">
                {[
                  "Pay only to the account published above.",
                  "Upload a clear receipt after transfer.",
                  "Wait for executive verification before ballot access.",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-(--pub-ink)"
                  >
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-(--pub-gold)" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 hidden md:block">
                <ArrowPill to="/dues" tone="ink">
                  Go to dues
                </ArrowPill>
              </div>
            </div>

            {/* Phone stage */}
            <div className="relative flex justify-center md:justify-end">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-2 right-0 hidden w-[85%] rounded-4xl bg-[radial-gradient(ellipse_at_center,rgba(232,163,23,0.22),transparent_70%)] md:block"
              />
              <div
                className="relative w-51 sm:w-54"
                aria-label={`Amount due ${duesLabel}`}
              >
                <div className="relative rounded-4xl bg-[#0b1220] p-[0.6rem] shadow-[0_28px_48px_-20px_rgba(1,35,96,0.6)] ring-1 ring-black/25">
                  <span className="absolute -left-0.5 top-17 h-8 w-0.5 rounded-l bg-[#2a3344]" />
                  <span className="absolute -left-0.5 top-29 h-12 w-0.5 rounded-l bg-[#2a3344]" />
                  <span className="absolute -right-0.5 top-24 h-16 w-0.5 rounded-r bg-[#2a3344]" />

                  <div className="relative overflow-hidden rounded-[1.55rem] bg-[linear-gradient(165deg,#012360_0%,#0D357D_48%,#0a244f_100%)]">
                    <div className="absolute left-1/2 top-2.5 z-10 h-4 w-17 -translate-x-1/2 rounded-full bg-[#0b1220]" />

                    <div className="flex min-h-78 flex-col px-3.5 pb-5 pt-10">
                      <div className="flex items-center gap-2.5">
                        <BrandLogo seal className="size-8 ring-1 ring-white/25" />
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold tracking-tight text-white">
                            LAPS
                          </p>
                          <p className="truncate text-[8px] font-medium uppercase tracking-[0.14em] text-white/55">
                            Member dues
                          </p>
                        </div>
                      </div>

                      <div className="mt-6 rounded-[1.15rem] bg-white p-4 shadow-[0_16px_32px_-14px_rgba(0,0,0,0.5)]">
                        <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#6b7280]">
                          Amount due
                        </p>
                        <p className="font-display mt-1.5 text-[1.75rem] font-bold leading-none tracking-tight text-[#012360]">
                          {duesLabel}
                        </p>
                        <p className="mt-2 truncate text-[10px] font-medium text-[#6b7280]">
                          {session || "Association dues"}
                        </p>
                        <div className="mt-3.5 h-1.5 overflow-hidden rounded-full bg-[#EEF1F5]">
                          <div className="h-full w-[42%] rounded-full bg-(--pub-gold)" />
                        </div>
                        <Link
                          to="/dues"
                          className="mt-3.5 flex items-center justify-between gap-2 rounded-full bg-(--pub-gold) px-3 py-2 transition hover:brightness-105"
                        >
                          <span className="truncate text-[11px] font-bold text-[#012360]">
                            Clear dues
                          </span>
                          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#012360] text-[10px] font-bold text-white">
                            →
                          </span>
                        </Link>
                      </div>

                      <p className="mt-auto pt-5 text-center text-[8px] font-semibold uppercase tracking-[0.16em] text-white/40">
                        Lead City · Physiotherapy
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bank details strip */}
          <div className="border-t border-(--pub-line) bg-white/70 px-6 py-5 dark:bg-black/20 sm:px-8">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-(--pub-line) bg-white p-4 dark:bg-white/5">
                <div className="flex items-center gap-2 text-(--pub-ink)">
                  <Landmark className="size-4" />
                  <p className="text-xs font-semibold uppercase tracking-[0.12em]">
                    Bank
                  </p>
                </div>
                <p className="mt-3 text-sm font-bold text-(--pub-ink)">
                  {settings?.bankName?.trim() || "Not published yet"}
                </p>
                <p className="mt-1 text-xs text-(--pub-grey)">
                  {bankReady
                    ? "Official association account"
                    : "Awaiting executive update"}
                </p>
              </div>
              <div className="rounded-2xl border border-(--pub-line) bg-white p-4 dark:bg-white/5">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-(--pub-ink)">
                  Account name
                </p>
                <p className="mt-3 text-sm font-bold text-(--pub-ink)">
                  {settings?.accountName?.trim() || "—"}
                </p>
                <p className="mt-1 text-xs text-(--pub-grey)">
                  Match this name on your transfer
                </p>
              </div>
              <div className="rounded-2xl border border-(--pub-line) bg-white p-4 dark:bg-white/5">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-(--pub-ink)">
                  Account number
                </p>
                <p className="mt-3 font-mono text-sm font-bold tracking-wide text-(--pub-ink)">
                  {settings?.accountNumber?.trim() || "—"}
                </p>
                <p className="mt-1 text-xs text-(--pub-grey)">
                  Keep your receipt for upload
                </p>
              </div>
            </div>

            {/* Mobile-only checklist + CTA (desktop version lives beside the phone) */}
            <ul className="mt-5 space-y-2.5 md:hidden">
              {[
                "Pay only to the account published above.",
                "Upload a clear receipt after transfer.",
                "Wait for executive verification before ballot access.",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-(--pub-ink)"
                >
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-(--pub-gold)" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 md:hidden">
              <ArrowPill to="/dues" tone="ink">
                Go to dues
              </ArrowPill>
            </div>
          </div>
        </div>

        <div className="flex h-full min-h-0 flex-col gap-4">
          {UNLOCKS.map((item, i) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="pub-soft pub-soft-lift flex flex-1 flex-col justify-center rounded-3xl border border-(--pub-line) bg-white p-5 dark:bg-white/5 sm:p-6"
                style={{ animationDelay: `${280 + i * 100}ms` }}
              >
                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-(--pub-gold)/20 text-(--pub-ink) transition duration-300">
                    <Icon className="size-4" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-(--pub-ink)">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-(--pub-grey) sm:text-sm">
                      {item.copy}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Breathing room before learning library */}
      <div
        className="pub-soft relative mt-12 overflow-hidden rounded-[1.75rem] border border-(--pub-line) bg-[linear-gradient(135deg,var(--pub-brand),var(--pub-brand-deep))] p-6 text-(--pub-on-brand) sm:p-8"
        style={{ animationDelay: "420ms" }}
      >
        <div
          className={
            learningImage
              ? "relative z-1 grid items-center gap-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]"
              : "relative z-1"
          }
        >
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-(--pub-gold)">
              Learning library
            </p>
            <h3 className="font-display mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Notes, past questions, and study packs.
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-(--pub-on-brand)/75">
              Cleared members get the fullest access — including AI study tools
              where the executive has enabled them.
            </p>
            <Link
              to="/learning"
              className="mt-6 inline-flex shrink-0 items-center gap-2 rounded-full bg-(--pub-gold) px-5 py-3 text-sm font-semibold text-(--pub-on-gold) transition duration-300 hover:gap-3 hover:brightness-105"
            >
              Open the library
              <ArrowRight className="size-4" />
            </Link>
          </div>

          {learningImage ? (
            <div
              className="pointer-events-none mx-auto w-full max-w-[18rem] shrink-0 md:mx-0 md:max-w-none md:justify-self-end"
              aria-hidden
            >
              <img
                src={learningImage}
                alt=""
                width={640}
                height={800}
                decoding="async"
                className="aspect-4/5 w-full rounded-[1.25rem] object-cover shadow-[0_22px_40px_-18px_rgba(0,0,0,0.55)] ring-1 ring-white/15"
              />
            </div>
          ) : null}
        </div>
      </div>

      <div
        className="pub-soft mt-5 flex flex-col gap-4 rounded-[1.75rem] bg-(--pub-brand) px-6 py-6 text-(--pub-on-brand) sm:flex-row sm:items-center sm:justify-between sm:px-8"
        style={{ animationDelay: "520ms" }}
      >
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-(--pub-gold)">
            Need help?
          </p>
          <p className="mt-2 text-lg font-bold tracking-tight">
            Reach the {associationName} executive desk.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href={`mailto:${publicContactEmail(settings?.supportEmail)}`}
            className="inline-flex items-center gap-2 rounded-full bg-white/12 px-4 py-2.5 text-sm font-semibold text-(--pub-on-brand) transition hover:bg-white/18"
          >
            <Mail className="size-4" />
            {publicContactEmail(settings?.supportEmail)}
          </a>
          <a
            href={LAPS_INSTAGRAM_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-(--pub-gold) px-4 py-2.5 text-sm font-semibold text-(--pub-on-gold)"
          >
            <InstagramGlyph className="size-4" />
            {LAPS_INSTAGRAM_HANDLE}
          </a>
        </div>
      </div>
    </section>
  );
}
