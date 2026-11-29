import { useLayoutEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  GraduationCap,
  Mail,
  ShieldCheck,
  Vote,
} from "lucide-react";
import { getSettings } from "@/lib/api";
import BrandLogo from "@/components/global/BrandLogo";
import {
  LAPS_INSTAGRAM_HANDLE,
  LAPS_INSTAGRAM_URL,
  publicContactEmail,
} from "@/lib/public-contact";
import {
  ArrowPill,
  CenterHero,
  GhostPill,
  GoldMark,
  PathwayGrid,
  QuoteSlider,
  ShowcaseBand,
  SplitCta,
  WhySplit,
} from "./shell/pageSections";
import AboutOyoMap from "./about/AboutOyoMap";
import AboutMembershipBento from "./about/AboutMembershipBento";

export function meta() {
  return [
    { title: "About · LAPS" },
    {
      name: "description",
      content: "About the Lead City Association of Physiotherapy Students.",
    },
  ];
}

const PATHWAYS = [
  { label: "News", to: "/news", hint: "Desk updates" },
  { label: "Elections", to: "/elections", hint: "Live ballots" },
  { label: "Events", to: "/events", hint: "Programmes" },
  { label: "Learning", to: "/learning", hint: "By level" },
  { label: "Dues", to: "/dues", hint: "Clearance" },
  { label: "Sponsorship", to: "/sponsorship", hint: "Partners" },
  { label: "Register", to: "/register", hint: "Join LAPS" },
  { label: "Sign in", to: "/login", hint: "Member portal" },
];

export default function About() {
  const pageRef = useRef<HTMLElement>(null);
  const settings = useQuery({ queryKey: ["settings"], queryFn: getSettings });
  const name =
    settings.data?.associationName ||
    "Lead City Association of Physiotherapy Students";

  useLayoutEffect(() => {
    document.documentElement.classList.add("about-map-page");
    return () => document.documentElement.classList.remove("about-map-page");
  }, []);

  return (
    <section ref={pageRef} className="about-page relative">
      {/* Fixed full-viewport map — visible on first paint */}
      <AboutOyoMap pageRef={pageRef} />

      {/* Holds the first screen so the sheet only peeks at the bottom */}
      <div className="about-map-spacer h-svh w-full" aria-hidden />

      {/* Bottom sheet — solid so About copy stays readable over the map */}
      <div className="about-on-map about-map-sheet relative z-20 -mt-[14vh] rounded-t-[1.75rem] bg-white shadow-[0_-18px_50px_-28px_rgba(15,23,42,0.45)] dark:bg-[#0b1220] sm:-mt-[12vh]">
        <div className="flex flex-col items-center px-4 pb-2 pt-3">
          <span className="h-1 w-10 rounded-full bg-[#cbd5e1] dark:bg-white/20" />
          <p className="mt-2.5 text-[13px] font-semibold tracking-tight text-[#0f172a] dark:text-white">
            LAPS · Lead City University
          </p>
        </div>

        <CenterHero
          eyebrow="About LAPS"
          title={
            <>
              One membership home for physiotherapy students.{" "}
              <GoldMark>Organised</GoldMark>. Informed. Ready.
            </>
          }
          copy={`${name} represents physiotherapy students at Lead City University — news, elections, programmes, learning, and session dues in one trusted home.`}
          primary={<ArrowPill to="/register" tone="ink">Join LAPS</ArrowPill>}
          secondary={<GhostPill to="/dues">View dues</GhostPill>}
          visual={
            <div className="pub-showcase-frame relative mx-auto max-w-3xl bg-white/80 p-4 backdrop-blur-md sm:p-6 dark:bg-card/75">
              <div className="relative min-h-64 overflow-hidden rounded-3xl bg-(--pub-brand) sm:min-h-72">
                {settings.data?.aboutHeroImageUrl?.trim() ? (
                  <img
                    src={settings.data.aboutHeroImageUrl.trim()}
                    alt="Lead City University · LAPS"
                    className="absolute inset-0 size-full object-cover"
                  />
                ) : (
                  <img
                    src="/maps/lcu-senate.jpg"
                    alt="Lead City University · LAPS"
                    className="absolute inset-0 size-full object-cover opacity-90"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#012360]/90 via-[#012360]/35 to-[#012360]/15" />
                <div className="relative flex min-h-64 flex-col justify-end px-6 py-8 text-(--pub-on-brand) sm:min-h-72 sm:px-8 sm:py-10">
                  <p className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                    {name.includes("Association") ? "LAPS" : name}
                  </p>
                  <p className="mt-1 text-sm text-(--pub-on-brand)/75">
                    Lead City University · Ibadan, Oyo State
                  </p>
                </div>
              </div>
              <div className="pub-bounce absolute -left-2 top-8 hidden max-w-44 rounded-2xl border border-(--pub-line) bg-white/95 p-3 shadow-lg sm:block">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-(--pub-gold)">
                  Who can join
                </p>
                <p className="mt-1 text-xs font-semibold text-(--pub-ink)">
                  Physiotherapy students — matric or provisional ID
                </p>
              </div>
              <div className="pub-bounce-b absolute -right-2 bottom-10 max-w-48 rounded-2xl border border-(--pub-line) bg-white/95 p-3 shadow-lg">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-(--pub-gold)">
                  Members unlock
                </p>
                <p className="mt-1 text-xs font-semibold text-(--pub-ink)">
                  Library · ballot · messages · AI study
                </p>
              </div>
            </div>
          }
        />

        <AboutMembershipBento />

        <WhySplit
          title={
            <>
              Why students choose <GoldMark>LAPS</GoldMark>.
            </>
          }
          copy="Not a random notice board — a single association desk for the physiotherapy cohort at Lead City University, Ibadan."
          media={
            <div className="overflow-hidden rounded-4xl border border-(--pub-line) bg-white/80 backdrop-blur-md dark:bg-card/70">
              <div className="flex aspect-4/3 flex-col justify-end bg-(--pub-brand) p-6 text-(--pub-on-brand) sm:p-8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-(--pub-gold)">
                  Association desk
                </p>
                <p className="mt-2 font-display text-2xl font-bold sm:text-3xl">
                  Inform. Elect. Host. Fund.
                </p>
                <p className="mt-2 max-w-sm text-sm text-(--pub-on-brand)/70">
                  News, ballots, programmes, and verified dues — kept in one
                  membership home on the Oyo State campus.
                </p>
              </div>
            </div>
          }
          points={[
            {
              icon: ShieldCheck,
              title: "Verified membership",
              copy: "Session dues clearance unlocks elections and member tools — so access stays fair.",
              tone: "gold",
            },
            {
              icon: Vote,
              title: "Transparent ballots",
              copy: "Anyone can watch live tallies while races stay open. Voting stays with cleared members.",
              tone: "brand",
            },
            {
              icon: GraduationCap,
              title: "Learning that matches your level",
              copy: "Resources, AI study packs, and quizzes sit behind sign-in — tagged by academic level.",
              tone: "muted",
            },
          ]}
        />

        <ShowcaseBand
          className="bg-(--pub-muted)/35!"
          title="How LAPS runs the session"
          copy="Three pillars every member should know — from the desk to the ballot to clearance."
        >
          <div className="grid gap-px bg-(--pub-line) sm:grid-cols-3">
            {[
              {
                title: "News desk",
                copy: "Congress notices, academic briefs, and member advisories from the executive.",
              },
              {
                title: "Ballot box",
                copy: "Open elections with live results. Verified dues required to cast a vote.",
              },
              {
                title: "Session dues",
                copy: "Pay once, upload your receipt, get verified — then unlock full membership access.",
              },
            ].map((cell) => (
              <div
                key={cell.title}
                className="bg-white/90 p-6 backdrop-blur-sm sm:p-8 dark:bg-card/85"
              >
                <p className="font-display text-lg font-bold text-(--pub-ink)">
                  {cell.title}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-(--pub-grey)">
                  {cell.copy}
                </p>
              </div>
            ))}
          </div>
        </ShowcaseBand>

        <PathwayGrid
          title="Works across LAPS"
          copy="Jump into the tools that keep the physiotherapy cohort aligned."
          items={PATHWAYS}
        />

        <QuoteSlider
          slides={[
            {
              quote:
                "LAPS represents physiotherapy students at Lead City University — informing members, running executive elections, and hosting programmes that fund the session.",
              attribution: "Association desk",
              role: name,
            },
            {
              quote:
                "Verified dues unlock elections and member tools. Clear once for the session, then stay ready for the ballot and the library.",
              attribution: "Membership clearance",
              role: "Dues · Elections · Portal",
            },
            {
              quote:
                "Register with a matric number or provisional identity while your matric is still being issued — membership is built for the full programme.",
              attribution: "Who can join",
              role: "Physiotherapy students",
            },
          ]}
        />

        <SplitCta
          title={
            <>
              Ready for the session?{" "}
              <span className="text-(--pub-gold)">Join LAPS</span>.
            </>
          }
          checks={[
            "Create a student membership account",
            "Clear session dues when the executive publishes them",
            "Unlock elections, learning, and member messages",
          ]}
          primary={
            <ArrowPill to="/register" tone="gold">
              Join LAPS
            </ArrowPill>
          }
          secondary={
            <a
              href={`mailto:${publicContactEmail(settings.data?.supportEmail)}`}
              className="inline-flex items-center gap-2 text-sm font-semibold text-(--pub-on-brand)/85 underline-offset-4 hover:underline"
            >
              <Mail className="size-4" />
              {publicContactEmail(settings.data?.supportEmail)}
            </a>
          }
          media={
            <div className="flex h-full min-h-56 flex-col justify-between p-6 sm:p-8">
              <BrandLogo seal className="size-16 ring-2 ring-white/20" />
              <div className="space-y-3 text-sm text-(--pub-on-brand)/80">
                <p className="inline-flex min-w-0 items-center gap-2 break-all">
                  <Mail className="size-4 shrink-0 text-(--pub-gold)" />
                  {publicContactEmail(settings.data?.supportEmail)}
                </p>
                <a
                  href={LAPS_INSTAGRAM_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 transition hover:text-(--pub-gold)"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-4 shrink-0 text-(--pub-gold)"
                    aria-hidden
                  >
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                  {LAPS_INSTAGRAM_HANDLE}
                </a>
              </div>
            </div>
          }
        />
      </div>
    </section>
  );
}
