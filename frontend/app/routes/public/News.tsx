import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Bell, FileText, Megaphone, Newspaper } from "lucide-react";
import { listArticles } from "@/lib/api";
import { formatWhen, queryError } from "@/components/laps/format";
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
  return [{ title: "News · LAPS" }];
}

export default function News() {
  const articles = useQuery({
    queryKey: ["articles"],
    queryFn: () => listArticles(),
  });
  const rows = articles.data ?? [];
  const [lead, second, ...rest] = rows;
  const grid = lead ? (second ? [second, ...rest] : rest) : rows;

  return (
    <div>
      <CenterHero
        eyebrow="Association desk"
        title={
          <>
            News that keeps members{" "}
            <GoldMark>aligned</GoldMark>.
          </>
        }
        copy="Published updates from the LAPS executive — congress notices, academic briefs, and member advisories."
        primary={<ArrowPill to="/register" tone="ink">Join to get alerts</ArrowPill>}
        secondary={<GhostPill to="/login">Sign in</GhostPill>}
        visual={
          lead ? (
            <div className="pub-showcase-frame relative mx-auto max-w-3xl overflow-hidden">
              <Link to={`/news/${lead.slug}`} className="block">
                {lead.coverUrl ? (
                  <img
                    src={lead.coverUrl}
                    alt=""
                    className="aspect-16/10 w-full object-cover object-center"
                  />
                ) : (
                  <div className="flex aspect-16/10 items-end bg-(--pub-brand) p-8">
                    <p className="font-display text-2xl font-bold text-(--pub-on-brand) sm:text-3xl">
                      {lead.title}
                    </p>
                  </div>
                )}
              </Link>
              <div className="pub-bounce absolute bottom-4 left-4 max-w-56 rounded-2xl border border-(--pub-line) bg-white/95 p-3 shadow-lg backdrop-blur dark:border-white/12 dark:bg-[#0f172a]/92">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-(--pub-gold)">
                  Featured · {formatWhen(lead.publishedAt || lead.createdAt)}
                </p>
                <p className="mt-1 line-clamp-2 text-xs font-semibold text-[#012360] dark:text-[#eef3fb]">
                  {lead.title}
                </p>
              </div>
            </div>
          ) : (
            <div className="pub-showcase-frame mx-auto flex max-w-3xl aspect-16/10 items-center justify-center bg-(--pub-muted) text-sm text-(--pub-grey)">
              No published stories yet
            </div>
          )
        }
      />

      <FeatureTrio
        items={[
          {
            icon: Megaphone,
            title: "Congress notices",
            copy: "Association-wide updates from the executive — dates, venues, and member calls.",
          },
          {
            icon: FileText,
            title: "Academic briefs",
            copy: "Programme and learning-related notices that keep every level informed.",
          },
          {
            icon: Bell,
            title: "Member advisories",
            copy: "Dues, elections, and membership reminders published when the desk needs your attention.",
          },
        ]}
      />

      <WhySplit
        title={
          <>
            Why the desk keeps everyone{" "}
            <GoldMark>aligned</GoldMark>.
          </>
        }
        copy="Featured stories surface first. The full desk fills the showcase below."
        media={
          lead ? (
            <Link
              to={`/news/${lead.slug}`}
              className="block overflow-hidden rounded-4xl bg-(--pub-brand) p-6 text-(--pub-on-brand) sm:p-8"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-(--pub-gold)">
                Featured · {formatWhen(lead.publishedAt || lead.createdAt)}
              </p>
              <p className="mt-3 font-display text-2xl font-bold sm:text-3xl">
                {lead.title}
              </p>
              {lead.excerpt?.trim() ? (
                <p className="mt-3 line-clamp-3 text-sm text-(--pub-on-brand)/70">
                  {lead.excerpt.trim()}
                </p>
              ) : null}
              <span className="mt-6 inline-flex text-sm font-semibold text-(--pub-gold)">
                Read story →
              </span>
            </Link>
          ) : (
            <div className="flex min-h-64 items-center justify-center rounded-4xl bg-(--pub-brand) p-8 text-sm text-(--pub-on-brand)/70">
              Featured stories appear when the desk publishes.
            </div>
          )
        }
        points={[
          {
            icon: Newspaper,
            title: "Published only",
            copy: "What you see here is live from the executive — drafts stay off the public desk.",
            tone: "gold",
          },
          {
            icon: Megaphone,
            title: "Association-wide reach",
            copy: "Congress, academic, and membership notices in one scrollable desk.",
            tone: "brand",
          },
          {
            icon: Bell,
            title: "Alerts after you join",
            copy: "Register to stay closer to desk updates and member reminders.",
            tone: "muted",
          },
        ]}
      />

      <ShowcaseBand
        title="All published stories"
        copy="Covers, excerpts, and dates from the association desk."
      >
        <div className="p-4 sm:p-6">
          {articles.isLoading ? (
            <p className="py-10 text-center text-sm text-(--pub-grey)">
              Loading stories…
            </p>
          ) : null}
          {articles.isError ? (
            <p className="py-6 text-center text-sm text-destructive">
              {queryError(articles.error)}
            </p>
          ) : null}
          {articles.isSuccess && rows.length === 0 ? (
            <p className="py-10 text-center text-sm text-(--pub-grey)">
              Nothing published yet.
            </p>
          ) : null}
          <div className="grid gap-3 md:grid-cols-2">
            {grid.map((article) => (
              <Link
                key={article._id}
                to={`/news/${article.slug}`}
                className="pub-soft-card overflow-hidden rounded-3xl border border-(--pub-line) bg-white/70 dark:border-white/10 dark:bg-white/[0.04]"
              >
                {article.coverUrl ? (
                  <div className="overflow-hidden">
                    <img
                      src={article.coverUrl}
                      alt=""
                      className="aspect-16/10 w-full object-cover object-center"
                    />
                  </div>
                ) : null}
                <div className="space-y-2 p-5">
                  <p className="font-semibold text-(--pub-ink)">{article.title}</p>
                  <p className="line-clamp-2 text-sm text-(--pub-grey)">
                    {article.excerpt}
                  </p>
                  <p className="text-xs text-(--pub-grey)">
                    {formatWhen(article.publishedAt || article.createdAt)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </ShowcaseBand>

      <PathwayGrid
        title="From the desk to the rest of LAPS"
        copy="News sits next to programmes, ballots, and clearance."
        items={[
          { label: "Events", to: "/events", hint: "Programmes" },
          { label: "Elections", to: "/elections", hint: "Ballots" },
          { label: "Learning", to: "/learning", hint: "Library" },
          { label: "Dues", to: "/dues", hint: "Clearance" },
          { label: "About", to: "/about", hint: "Association" },
          { label: "Register", to: "/register", hint: "Join" },
          { label: "Sign in", to: "/login", hint: "Portal" },
          { label: "Sponsorship", to: "/sponsorship", hint: "Partners" },
        ]}
      />

      <QuoteSlider
        slides={[
          lead
            ? {
                quote: lead.excerpt?.trim() || lead.title,
                attribution: lead.title,
                role: `Featured · ${formatWhen(lead.publishedAt || lead.createdAt)}`,
              }
            : {
                quote:
                  "Published updates from the LAPS executive — congress notices, academic briefs, and member advisories.",
                attribution: "Association desk",
                role: "News · LAPS",
              },
          {
            quote:
              "Join LAPS to stay closer to desk alerts when congress, dues, and elections need your attention.",
            attribution: "Member alerts",
            role: "Register · Sign in",
          },
          second
            ? {
                quote: second.excerpt?.trim() || second.title,
                attribution: second.title,
                role: formatWhen(second.publishedAt || second.createdAt),
              }
            : {
                quote:
                  "Featured pieces surface first. The rest of the desk fills in as the executive publishes.",
                attribution: "Desk highlights",
                role: "Public news",
              },
        ]}
      />

      <SplitCta
        title={
          <>
            Stay with LAPS.{" "}
            <span className="text-(--pub-gold)">Get the desk</span>.
          </>
        }
        checks={[
          "Join LAPS for association alerts",
          "Read congress, academic, and member notices",
          "Jump from stories into events, dues, and elections",
        ]}
        primary={
          <ArrowPill to="/register" tone="gold">
            Join to get alerts
          </ArrowPill>
        }
        media={
          <div className="flex h-full min-h-56 items-center justify-center p-8">
            <div className="pub-bounce rounded-3xl bg-white/10 px-6 py-5 text-center">
              <Newspaper className="mx-auto size-8 text-(--pub-gold)" />
              <p className="mt-3 text-sm font-semibold text-(--pub-on-brand)">
                {rows.length} published{" "}
                {rows.length === 1 ? "story" : "stories"}
              </p>
            </div>
          </div>
        }
      />
    </div>
  );
}
