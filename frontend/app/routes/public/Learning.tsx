import { Link } from "react-router";
import {
  ArrowUpRight,
  BookOpen,
  Brain,
  ClipboardCheck,
  Layers,
  Library,
  Zap,
} from "lucide-react";
import { ACADEMIC_LEVELS } from "@/components/laps/format";
import { cn } from "@/lib/utils";
import {
  ArrowPill,
  CenterHero,
  FeatureTrio,
  GhostPill,
  GoldMark,
  PathwayGrid,
  PubWrap,
  QuoteSlider,
  SplitCta,
  WhySplit,
} from "./shell/pageSections";

export function meta() {
  return [{ title: "Learning · LAPS" }];
}

/** Flat illustrated avatars — geometric faces, not stock photos */
function ChatAvatar({
  tone,
  className,
}: {
  tone: "sky" | "mint" | "sun";
  className?: string;
}) {
  const bg =
    tone === "sky" ? "#9ec9ea" : tone === "mint" ? "#7ebfa3" : "#f0b35a";
  const shirt =
    tone === "sky" ? "#e07a3a" : tone === "mint" ? "#2f6fed" : "#c43c3c";
  return (
    <span className={cn("laps-chat-avatar", className)} style={{ background: bg }}>
      <svg viewBox="0 0 40 40" className="size-full" aria-hidden>
        <circle cx="20" cy="15" r="7" fill="#2a1f18" opacity="0.9" />
        <ellipse cx="20" cy="34" rx="12" ry="10" fill={shirt} />
        <circle cx="20" cy="17" r="6.2" fill="#f3c7a6" />
      </svg>
    </span>
  );
}

function LevelsMeetBand() {
  return (
    <section
      className="relative overflow-hidden bg-white py-14 sm:py-16 lg:py-20 dark:bg-[#0b1220]"
      data-aos
    >

      <PubWrap className="relative">
        <div className="laps-chat-stage">
          {/* Motion swooshes */}
          <span className="laps-chat-swoosh left-[18%] top-[10%] -rotate-12" />
          <span className="laps-chat-swoosh right-[16%] top-[12%] rotate-[28deg]" />

          {/* —— Bubble collage (hard navy offset shadows) —— */}
          <Link
            to="/login"
            className="laps-chat-bubble is-white is-round left-[2%] top-[5%] z-4 w-[11rem] sm:left-[3%] sm:top-[7%] sm:w-[12.75rem]"
          >
            <p className="text-[13px] font-semibold leading-snug sm:text-sm">
              Hello physiotherapist
            </p>
            <span className="laps-chat-tail is-bl text-white" />
          </Link>
          <ChatAvatar
            tone="sky"
            className="left-[3.5%] top-[8rem] sm:left-[4.5%] sm:top-[9rem]"
          />

          {/* Clear of the greeting — sits mid-top, not over “Hello physiotherapist” */}
          <Link
            to="/login"
            className="laps-chat-bubble is-sky left-[48%] top-[1%] z-3 w-[8.5rem] rotate-[-4deg] sm:left-[32%] sm:top-[2%] sm:w-[10rem] lg:left-[30%]"
          >
            <p className="text-[12px] font-bold leading-snug sm:text-[13px]">
              100 Level
              <br />
              <span className="font-semibold opacity-80">Anatomy slides</span>
            </p>
          </Link>

          <Link
            to="/login"
            className="laps-chat-bubble is-sun is-round right-[3%] top-[5%] z-5 w-[10.5rem] sm:right-[6%] sm:top-[7%] sm:w-[13rem]"
          >
            <p className="font-display text-[1.05rem] font-bold leading-tight tracking-tight sm:text-[1.25rem]">
              200 Level
              <br />
              notes are up
            </p>
            <span className="laps-chat-tail is-br text-[#f2d45c]" />
          </Link>
          <ChatAvatar
            tone="sun"
            className="right-[5%] top-[9.4rem] sm:right-[8%] sm:top-[10.6rem]"
          />

          <Link
            to="/login"
            className="laps-chat-bubble is-white right-[14%] top-[22%] z-2 w-[8.25rem] rotate-[3deg] sm:right-[16%] sm:w-[9.5rem]"
          >
            <p className="text-[12px] font-bold leading-snug sm:text-[13px]">
              500 Level
              <br />
              <span className="font-semibold opacity-75">Clinic briefs</span>
            </p>
          </Link>

          {/* Prominent 300 Level card */}
          <Link
            to="/login"
            className="laps-chat-bubble is-sun is-round left-[16%] bottom-[26%] z-7 w-[10.5rem] -rotate-6 sm:left-[18%] sm:bottom-[24%] sm:w-[12.5rem] lg:left-[20%]"
          >
            <p className="font-display text-[1.15rem] font-bold leading-tight tracking-tight sm:text-[1.35rem]">
              300 Level
            </p>
            <p className="mt-1 text-[12px] font-semibold leading-snug text-[#5c4a12] sm:text-[13px]">
              Biomechanics pack ready
            </p>
            <span className="laps-chat-tail is-bl text-[#f2d45c]" />
          </Link>

          <Link
            to="/login"
            className="laps-chat-bubble is-sky is-round left-[3%] bottom-[16%] z-5 w-[10rem] sm:left-[5%] sm:bottom-[14%] sm:w-[12rem]"
          >
            <p className="text-[13px] font-semibold leading-snug sm:text-sm">
              Great work on the past questions
            </p>
            <span className="laps-chat-tail is-bl text-[#9ec9ea]" />
          </Link>
          <ChatAvatar
            tone="mint"
            className="bottom-[9.5%] left-[4.5%] sm:bottom-[8%] sm:left-[6.5%]"
          />

          <Link
            to="/login"
            className="laps-chat-bubble is-white is-round right-[2%] bottom-[15%] z-6 w-[11rem] sm:right-[4%] sm:bottom-[12%] sm:w-[13.5rem]"
          >
            <p className="font-display text-[1.15rem] font-bold leading-tight tracking-tight sm:text-[1.4rem]">
              Quiz live · 400 Level
            </p>
            <span className="laps-chat-tail is-br text-white" />
          </Link>

          <Link
            to="/login"
            className="laps-chat-bubble is-sky right-[12%] bottom-[30%] z-4 w-[8.5rem] rotate-2 sm:right-[14%] sm:w-[9.5rem] lg:right-[16%]"
          >
            <p className="text-[12px] font-bold leading-snug sm:text-[13px]">
              600 Level
              <br />
              <span className="font-semibold opacity-80">Research pack</span>
            </p>
          </Link>

          <Link
            to="/login"
            className="laps-chat-bubble is-white left-[20%] top-[30%] z-2 w-[7.5rem] rotate-[-8deg] md:left-[22%]"
          >
            <p className="text-[12px] font-bold leading-snug">
              AI study
              <br />
              <span className="font-semibold opacity-75">Mark complete</span>
            </p>
          </Link>

          <Link
            to="/login"
            className="laps-chat-bubble is-sun right-[20%] top-[34%] z-3 w-[7.75rem] rotate-[6deg] md:right-[22%]"
          >
            <p className="text-[12px] font-bold leading-snug">
              Library open
              <br />
              <span className="font-semibold text-[#5c4a12]">Sign in to browse</span>
            </p>
          </Link>

          {/* Center title + CTAs */}
          <div className="relative z-20 mx-auto flex h-full min-h-[34rem] w-full max-w-[22rem] flex-col items-center justify-center px-3 text-center sm:min-h-[38rem] sm:max-w-[26rem] lg:min-h-[42rem]">
            <h2 className="font-display text-[clamp(2.35rem,5.2vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.035em] text-[#171717] dark:text-white">
              Meet the
              <br />
              levels
            </h2>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link to="/login" className="laps-meet-cta-dark">
                Open library
                <Zap className="size-3.5 fill-current" aria-hidden />
              </Link>
              <Link to="/register" className="laps-meet-cta-sage">
                Create account
                <span className="flex size-6 items-center justify-center rounded-full bg-black/10">
                  <ArrowUpRight className="size-3.5" aria-hidden />
                </span>
              </Link>
            </div>

            <div className="mt-14 flex flex-col items-center gap-3.5 sm:mt-16">
              <p className="text-[13px] font-medium tracking-[-0.01em] text-[#8a9099] dark:text-white/55">
                Here To Help
              </p>
              <div className="flex items-center gap-2.5">
                {[
                  { icon: Library, label: "Library" },
                  { icon: Brain, label: "AI study" },
                  { icon: ClipboardCheck, label: "Quizzes" },
                ].map(({ icon: Icon, label }) => (
                  <span key={label} title={label} className="laps-meet-help-icon">
                    <Icon className="size-[1.05rem]" strokeWidth={1.75} aria-hidden />
                    <span className="sr-only">{label}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </PubWrap>
    </section>
  );
}

export default function PublicLearning() {
  return (
    <div>
      <CenterHero
        eyebrow="Learning library"
        title={
          <>
            Notes, slides, and past questions —{" "}
            <GoldMark>by level</GoldMark>.
          </>
        }
        copy="Members browse resources by academic level and course code. AI study packs turn uploads into topics you can mark complete. Quizzes sit beside the library for revision."
        primary={
          <ArrowPill to="/register" tone="ink">
            Create a student account
          </ArrowPill>
        }
        secondary={<GhostPill to="/login">Sign in to the library</GhostPill>}
        visual={
          <div className="pub-showcase-frame relative mx-auto max-w-3xl p-4 sm:p-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {ACADEMIC_LEVELS.slice(0, 4).map((level) => (
                <div
                  key={level}
                  className="rounded-2xl border border-(--pub-line) bg-(--pub-muted) p-4"
                >
                  <BookOpen className="size-4 text-(--pub-gold)" />
                  <p className="mt-3 text-sm font-bold text-(--pub-ink)">
                    {level.replace(" Level", "")}
                  </p>
                  <p className="mt-1 text-[11px] text-(--pub-grey)">Level</p>
                </div>
              ))}
            </div>
            <div className="pub-bounce absolute -right-2 bottom-2 max-w-48 rounded-2xl border border-(--pub-line) bg-white p-3 shadow-lg sm:-right-3">
              <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-(--pub-grey)">
                <Brain className="size-3.5 text-(--pub-brand)" />
                AI study
              </p>
              <p className="mt-1 text-xs font-semibold text-(--pub-ink)">
                Topics from uploads — mark complete as you go
              </p>
            </div>
          </div>
        }
      />

      <FeatureTrio
        items={[
          {
            icon: Library,
            title: "Level library",
            copy: "Notes, slides, and past questions tagged by academic level and course code after you sign in.",
          },
          {
            icon: Brain,
            title: "AI study packs",
            copy: "Upload material in the portal to generate topic packs you can work through and mark complete.",
          },
          {
            icon: ClipboardCheck,
            title: "Quizzes",
            copy: "Revision quizzes sit alongside the library for exams and practicals.",
          },
        ]}
      />

      <WhySplit
        title={
          <>
            Why members open the{" "}
            <GoldMark>LAPS library</GoldMark>.
          </>
        }
        copy="The public page shows what unlocks after sign-in. Full files live in the student portal."
        media={
          <div className="overflow-hidden rounded-4xl bg-(--pub-brand) p-6 text-(--pub-on-brand) sm:p-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-(--pub-gold)">
              Library
            </p>
            <p className="mt-3 font-display text-2xl font-bold sm:text-3xl">
              Browse by level. Study with AI. Revise with quizzes.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {["Notes", "Slides", "Past questions", "Course codes"].map(
                (tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-white/10 px-3 py-1.5 text-[12px] font-semibold"
                  >
                    {tag}
                  </span>
                ),
              )}
            </div>
          </div>
        }
        points={[
          {
            icon: Layers,
            title: "Matched to your year",
            copy: `Resources appear under ${ACADEMIC_LEVELS[0]} through ${ACADEMIC_LEVELS[ACADEMIC_LEVELS.length - 1]} once you are signed in.`,
            tone: "gold",
          },
          {
            icon: Brain,
            title: "AI from your uploads",
            copy: "Turn course material into structured topics you can track to completion.",
            tone: "brand",
          },
          {
            icon: ClipboardCheck,
            title: "Quizzes for revision",
            copy: "Practice beside the library before exams and practical assessments.",
            tone: "muted",
          },
        ]}
      />

      <LevelsMeetBand />

      <PathwayGrid
        title="Connected to the rest of LAPS"
        copy="Learning sits next to dues, elections, and the association desk."
        items={[
          { label: "Sign in", to: "/login", hint: "Open library" },
          { label: "Register", to: "/register", hint: "New account" },
          { label: "Dues", to: "/dues", hint: "Clearance" },
          { label: "Quizzes path", to: "/login", hint: "Via portal" },
          { label: "News", to: "/news", hint: "Academic briefs" },
          { label: "Events", to: "/events", hint: "Clinics" },
          { label: "About", to: "/about", hint: "Who we are" },
          { label: "Elections", to: "/elections", hint: "Ballots" },
        ]}
      />

      <QuoteSlider
        slides={[
          {
            quote:
              "Members browse resources by academic level and course code — then use AI study packs and quizzes for revision.",
            attribution: "Learning library",
            role: "LAPS member tools",
          },
          {
            quote:
              "AI study packs turn uploaded material into topics you can mark complete as you go.",
            attribution: "AI study",
            role: "Student portal",
          },
          {
            quote:
              "Quizzes sit alongside the library so revision stays next to the notes you already use.",
            attribution: "Revision desk",
            role: "Exams & practicals",
          },
        ]}
      />

      <SplitCta
        title={
          <>
            Open the library.{" "}
            <span className="text-(--pub-gold)">Start revising</span>.
          </>
        }
        checks={[
          "Create a student account or sign in",
          "Browse resources tagged to your academic level",
          "Use AI study packs and quizzes in the portal",
        ]}
        primary={
          <ArrowPill to="/register" tone="gold">
            Create a student account
          </ArrowPill>
        }
        media={
          <div className="flex h-full min-h-56 flex-col items-center justify-center gap-3 p-8">
            {ACADEMIC_LEVELS.slice(0, 3).map((level, i) => (
              <div
                key={level}
                className={
                  i === 1 ? "pub-bounce" : i === 2 ? "pub-bounce-b" : undefined
                }
                style={{ marginLeft: i * 12 }}
              >
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-(--pub-on-brand)">
                  <BookOpen className="size-3.5 text-(--pub-gold)" />
                  {level}
                </span>
              </div>
            ))}
          </div>
        }
      />
    </div>
  );
}
