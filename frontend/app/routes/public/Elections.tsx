import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Radio,
  ShieldCheck,
  UserCheck,
  Vote,
} from "lucide-react";
import { listElections } from "@/lib/api";
import { formatWhen } from "@/components/laps/format";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import LiveResultsPanel from "./elections/LiveResultsPanel";
import {
  ArrowPill,
  CenterHero,
  FeatureTrio,
  GhostPill,
  GoldMark,
  PathwayGrid,
  QuoteSlider,
  ShowcaseBand,
  SplitCta,
  WhySplit,
} from "./shell/pageSections";

export function meta() {
  return [{ title: "Elections · LAPS" }];
}

export default function PublicElections() {
  const { data: session } = authClient.useSession();
  const elections = useQuery({
    queryKey: ["elections", "public"],
    queryFn: listElections,
    refetchInterval: 20_000,
    refetchIntervalInBackground: false,
    staleTime: 8_000,
  });

  const rows = elections.data ?? [];
  const open = rows.filter((e) => e.status === "open");
  const closed = rows.filter((e) => e.status === "closed");
  const featured = open[0] ?? closed[0];
  const ballotTo = session ? "/app/elections" : "/login";

  return (
    <div>
      <CenterHero
        eyebrow="Elections"
        title={
          <>
            Live tallies while ballots stay{" "}
            <GoldMark>open</GoldMark>.
          </>
        }
        copy="Ballots are open to signed-in members with verified dues. Candidates may vote for themselves unless an election officer turns that off. Anyone can watch results update in real time."
        primary={
          <ArrowPill to={ballotTo} tone="ink">
            {session ? "Open ballot portal" : "Sign in to vote"}
          </ArrowPill>
        }
        secondary={<GhostPill to="/dues">Clear dues first</GhostPill>}
        visual={
          featured ? (
            <div className="pub-showcase-frame relative mx-auto max-w-3xl p-4 sm:p-6">
              <div className="mb-3 flex items-center gap-2">
                {featured.status === "open" ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                    <Radio className="size-3 animate-pulse" />
                    Live
                  </span>
                ) : (
                  <span className="rounded-full bg-(--pub-ink)/10 px-2.5 py-1 text-[11px] font-semibold text-(--pub-ink)">
                    Closed
                  </span>
                )}
                <p className="truncate text-sm font-semibold text-(--pub-ink)">
                  {featured.title}
                </p>
              </div>
              <LiveResultsPanel
                electionId={featured._id}
                live={featured.status === "open"}
              />
              {featured.status === "open" ? (
                <div className="pub-bounce absolute -right-1 top-2 rounded-full border border-(--pub-line) bg-white px-3 py-1.5 text-[11px] font-bold text-emerald-700 shadow-md sm:-right-3">
                  Updating live
                </div>
              ) : null}
            </div>
          ) : (
            <div className="pub-showcase-frame mx-auto flex max-w-3xl min-h-60 items-center justify-center bg-(--pub-muted) text-sm text-(--pub-grey)">
              Live results appear when an election opens.
            </div>
          )
        }
      />

      <FeatureTrio
        items={[
          {
            icon: ShieldCheck,
            title: "Eligibility",
            copy: "Verified dues plus a signed-in student account before you can cast a ballot.",
          },
          {
            icon: Vote,
            title: "Self-vote",
            copy: "Allowed unless election officers disable it for a specific race.",
          },
          {
            icon: Radio,
            title: "Transparency",
            copy: "Tallies refresh every few seconds while a ballot is open — anyone can watch.",
          },
        ]}
      />

      <WhySplit
        title={
          <>
            Why members trust{" "}
            <GoldMark>LAPS ballots</GoldMark>.
          </>
        }
        copy="Fair access, clear rules, and open tallies — the three pillars of every race."
        media={
          <div className="overflow-hidden rounded-4xl bg-(--pub-brand) p-6 text-(--pub-on-brand) sm:p-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-(--pub-gold)">
              Eligibility
            </p>
            <p className="mt-3 font-display text-2xl font-bold sm:text-3xl">
              Verified dues plus a signed-in student account.
            </p>
            <p className="mt-3 max-w-sm text-sm text-(--pub-on-brand)/70">
              Clear your session dues, then open the ballot portal. Officers
              keep each race transparent while voting stays open.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[12px] font-semibold">
                <ShieldCheck className="size-3.5 text-(--pub-gold)" />
                Dues verified
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[12px] font-semibold">
                <UserCheck className="size-3.5 text-(--pub-gold)" />
                Student account
              </span>
            </div>
          </div>
        }
        points={[
          {
            icon: ShieldCheck,
            title: "Cleared members only",
            copy: "Voting stays with students who have verified session dues.",
            tone: "gold",
          },
          {
            icon: Vote,
            title: "Officer-controlled self-vote",
            copy: "Self-vote is allowed unless disabled for that election.",
            tone: "brand",
          },
          {
            icon: Radio,
            title: "Public live tallies",
            copy: "Results refresh while open — spectators welcome, ballots gated.",
            tone: "muted",
          },
        ]}
      />

      <ShowcaseBand
        title="Open & closed races"
        copy="Live races first, then closed results. Embedded tallies update while ballots stay open."
      >
        <div className="space-y-4 p-4 sm:p-6">
          {elections.isLoading ? (
            <p className="py-8 text-center text-sm text-(--pub-grey)">
              Loading elections…
            </p>
          ) : null}
          {[...open, ...closed].map((election) => {
            const live = election.status === "open";
            return (
              <article
                key={election._id}
                className={cn(
                  "space-y-4 rounded-3xl border border-(--pub-line) bg-(--pub-muted)/50 p-5 sm:p-6",
                  live && "ring-1 ring-(--pub-gold)/40",
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-xl font-bold text-(--pub-ink)">
                        {election.title}
                      </h3>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize",
                          live
                            ? "bg-(--pub-gold)/25 text-(--pub-ink)"
                            : "bg-white text-(--pub-grey)",
                        )}
                      >
                        {election.status}
                      </span>
                    </div>
                    {election.description ? (
                      <p className="mt-1 text-sm text-(--pub-grey)">
                        {election.description}
                      </p>
                    ) : null}
                    <p className="mt-2 text-xs text-(--pub-grey)">
                      {formatWhen(election.startAt)} –{" "}
                      {formatWhen(election.endAt)}
                    </p>
                  </div>
                  {session?.user.role === "student" ? (
                    <Link
                      to={`/app/elections/${election._id}`}
                      className="text-sm font-semibold text-(--pub-ink) underline-offset-4 hover:underline"
                    >
                      Open in portal
                    </Link>
                  ) : null}
                </div>
                <LiveResultsPanel electionId={election._id} live={live} />
              </article>
            );
          })}
          {!elections.isLoading && rows.length === 0 ? (
            <p className="rounded-3xl bg-(--pub-muted) px-5 py-10 text-center text-sm text-(--pub-grey)">
              No open or closed elections yet.
            </p>
          ) : null}
        </div>
      </ShowcaseBand>

      <PathwayGrid
        title="Around the ballot"
        copy="Clear dues, watch tallies, then vote when races open."
        items={[
          { label: "Dues", to: "/dues", hint: "Get eligible" },
          { label: "Ballot portal", to: ballotTo, hint: "Vote" },
          { label: "News", to: "/news", hint: "Notices" },
          { label: "About", to: "/about", hint: "Rules" },
          { label: "Register", to: "/register", hint: "Join" },
          { label: "Sign in", to: "/login", hint: "Account" },
          { label: "Events", to: "/events", hint: "Programmes" },
          { label: "Learning", to: "/learning", hint: "Library" },
        ]}
      />

      <QuoteSlider
        slides={[
          {
            quote:
              "Ballots are open to signed-in members with verified dues. Anyone can watch results update in real time.",
            attribution: "Ballot rules",
            role: "Elections · LAPS",
          },
          featured
            ? {
                quote: featured.description?.trim() || featured.title,
                attribution: featured.title,
                role:
                  featured.status === "open"
                    ? "Live race"
                    : `Closed · ${formatWhen(featured.endAt)}`,
              }
            : {
                quote:
                  "Live results appear when an election opens — tallies refresh every few seconds.",
                attribution: "Live tallies",
                role: "Public results",
              },
          {
            quote:
              "Clear your session dues first so your account stays eligible when the next race opens.",
            attribution: "Eligibility",
            role: "Dues · Ballot",
          },
        ]}
      />

      <SplitCta
        title={
          <>
            Cleared dues. Ready{" "}
            <span className="text-(--pub-gold)">ballot</span>.
          </>
        }
        checks={[
          "Clear session dues for eligibility",
          "Sign in to cast your vote when races open",
          "Watch live tallies anytime — even before you vote",
        ]}
        primary={
          <ArrowPill to={ballotTo} tone="gold">
            {session ? "Open ballot portal" : "Sign in to vote"}
          </ArrowPill>
        }
        media={
          <div className="flex h-full min-h-56 items-center justify-center p-8">
            <div className="pub-bounce rounded-3xl bg-white/10 px-6 py-5 text-center">
              <Vote className="mx-auto size-8 text-(--pub-gold)" />
              <p className="mt-3 text-sm font-semibold text-(--pub-on-brand)">
                {open.length} open · {closed.length} closed
              </p>
            </div>
          </div>
        }
      />
    </div>
  );
}
