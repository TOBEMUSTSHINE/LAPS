import {
  useDeferredValue,
  useEffect,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  CalendarDays,
  Newspaper,
  Search,
  X,
} from "lucide-react";
import { formatWhen } from "@/components/laps/format";
import type { Article, ArticleAuthor, AssociationEvent } from "@/types";
import { cn } from "@/lib/utils";

const BULLETIN_INTERVAL_MS = 4800;

function normalizeQuery(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function matchesQuery(haystack: string | null | undefined, query: string) {
  if (!query) return true;
  return (haystack || "").toLowerCase().includes(query);
}

function articleSearchText(article: Article) {
  const author = articleAuthor(article);
  return [
    article.title,
    article.excerpt,
    article.slug,
    author.name,
  ]
    .filter(Boolean)
    .join(" ");
}

function eventSearchText(event: AssociationEvent) {
  return [event.title, event.venue, event.description]
    .filter(Boolean)
    .join(" ");
}

function daysUntil(iso?: string) {
  if (!iso) return null;
  const diff = new Date(iso).getTime() - Date.now();
  if (Number.isNaN(diff)) return null;
  const days = Math.ceil(diff / 86_400_000);
  if (days < 0) return "Past";
  if (days === 0) return "Today";
  if (days === 1) return "1 day left";
  return `${days} days left`;
}

function editionStamp(date = new Date()) {
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function sortStories(stories: Article[]) {
  return [...stories].sort((a, b) => {
    const aAt = new Date(a.publishedAt || a.createdAt).getTime();
    const bAt = new Date(b.publishedAt || b.createdAt).getTime();
    return bAt - aAt;
  });
}

function articleAuthor(article: Article): ArticleAuthor {
  if (article.author && typeof article.author === "object") {
    return article.author;
  }
  return {
    _id: String(article.author || ""),
    name: "Unknown author",
    image: null,
  };
}

function authorInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function AuthorByline({ article }: { article: Article }) {
  const author = articleAuthor(article);
  const when = formatWhen(article.publishedAt || article.createdAt);

  return (
    <div className="flex items-center gap-2.5">
      <span className="relative flex size-8 shrink-0 overflow-hidden rounded-full bg-[rgba(1,35,96,0.08)] ring-2 ring-white/70 dark:bg-white/10 dark:ring-white/10">
        {author.image ? (
          <img src={author.image} alt="" className="size-full object-cover" />
        ) : (
          <span className="flex size-full items-center justify-center text-[10px] font-bold text-(--news-ink)">
            {authorInitials(author.name)}
          </span>
        )}
      </span>
      <div className="min-w-0 text-left">
        <p className="pub-news-byline truncate text-(--news-ink)">
          {author.name}
        </p>
        <p className="truncate text-[11px] text-(--news-mute)">{when}</p>
      </div>
    </div>
  );
}

/** Inset media — padded inside the page, image fills the frame */
function InsetMedia({
  src,
  alt = "",
  fallback,
  className,
  fill = false,
}: {
  src?: string;
  alt?: string;
  fallback: ReactNode;
  className?: string;
  fill?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative px-3.5 pb-3.5",
        fill && "flex min-h-35 flex-1 flex-col",
        className,
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-[0.85rem] bg-[rgba(1,35,96,0.06)] dark:bg-white/10",
          fill ? "min-h-35 flex-1" : "aspect-16/10",
        )}
      >
        {src ? (
          <img
            src={src}
            alt={alt}
            className="absolute inset-0 size-full object-cover object-center transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            {fallback}
          </div>
        )}
      </div>
    </div>
  );
}

function BulletinCard({ story }: { story: Article }) {
  return (
    <Link
      to={`/news/${story.slug}`}
      className="group flex h-full min-h-0 flex-col overflow-hidden bg-transparent"
    >
      <div className="px-5 pt-4 sm:px-6">
        <p className="pub-news-dateline">
          Desk · {formatWhen(story.publishedAt || story.createdAt)}
        </p>
      </div>

      <div className="shrink-0 px-5 pt-3 sm:px-6">
        <h3 className="font-display text-[1.35rem] font-bold leading-snug tracking-tight text-(--news-ink) sm:text-[1.55rem]">
          {story.title}
        </h3>
        {story.excerpt?.trim() ? (
          <p className="pub-news-lede mt-2.5 line-clamp-3">
            {story.excerpt.trim()}
          </p>
        ) : null}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-(--news-rule) pt-3">
          <AuthorByline article={story} />
          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-(--news-ink) transition-all group-hover:gap-2">
            Continue
            <ArrowRight className="size-3.5 opacity-70" />
          </span>
        </div>
      </div>

      <InsetMedia
        src={story.coverUrl}
        fill
        className="mt-3"
        fallback={
          <div className="flex size-full items-center justify-center bg-[linear-gradient(160deg,#012360,#0D357D)]">
            <Newspaper className="size-8 text-white/80" />
          </div>
        }
      />
    </Link>
  );
}

function BulletinDeck({
  stories,
  emptyTitle = "No desk stories yet",
  emptyHint = "Published updates will slide here.",
}: {
  stories: Article[];
  emptyTitle?: string;
  emptyHint?: string;
}) {
  const deck = stories.slice(0, 6);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setIndex(0);
  }, [deck.length, stories]);

  useEffect(() => {
    if (paused || deck.length <= 1) return;
    const tick = window.setInterval(() => {
      setIndex((i) => (i + 1) % deck.length);
    }, BULLETIN_INTERVAL_MS);
    return () => window.clearInterval(tick);
  }, [paused, deck.length]);

  // Warm next cover so crossfade never flashes empty
  useEffect(() => {
    if (deck.length <= 1) return;
    const next = deck[(index + 1) % deck.length];
    const src = next?.coverUrl;
    if (!src || typeof window === "undefined") return;
    const img = new window.Image();
    img.src = src;
  }, [deck, index]);

  if (deck.length === 0) {
    return (
      <div className="flex h-full min-h-70 items-center justify-center px-6 py-12 text-center">
        <div>
          <p className="font-display text-lg font-bold text-(--news-ink)">
            {emptyTitle}
          </p>
          <p className="mt-1 text-xs text-(--news-mute)">{emptyHint}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="pub-bulletin-stage relative flex h-full flex-col"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setPaused(false);
        }
      }}
    >
      <div className="relative min-h-80 flex-1 md:min-h-0">
        {deck.map((story, i) => (
          <div
            key={story._id}
            className="pub-bulletin-layer absolute inset-0 flex flex-col"
            data-active={i === index}
            aria-hidden={i !== index}
          >
            <BulletinCard story={story} />
          </div>
        ))}
      </div>

      {deck.length > 1 ? (
        <div className="relative z-3 shrink-0 px-5 pb-4 pt-1 sm:px-6">
          <div className="flex items-center justify-center gap-1.5">
            {deck.map((item, i) => (
              <button
                key={item._id}
                type="button"
                aria-label={`Show story ${i + 1}`}
                aria-current={i === index}
                onClick={(e) => {
                  e.preventDefault();
                  setIndex(i);
                }}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  i === index
                    ? "w-7 bg-(--news-accent)"
                    : "w-1.5 bg-(--news-ink)/20 hover:bg-(--news-ink)/40",
                )}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="pb-2" />
      )}
    </div>
  );
}

function PageHeader({
  folio,
  title,
  to,
}: {
  folio: string;
  title: string;
  to: string;
}) {
  return (
    <div className="flex items-end justify-between gap-3 border-b border-(--news-rule) px-5 pb-3 pt-4 sm:px-6">
      <div className="min-w-0">
        <p className="pub-news-kicker">{folio}</p>
        <h3 className="font-display mt-1 text-lg font-bold tracking-tight text-(--news-ink) sm:text-xl">
          {title}
        </h3>
      </div>
      <Link
        to={to}
        className="shrink-0 pb-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-(--news-mute) transition hover:text-(--news-ink)"
      >
        View all
      </Link>
    </div>
  );
}

type HappeningHit =
  | { kind: "news"; id: string; title: string; hint: string; to: string }
  | { kind: "event"; id: string; title: string; hint: string; to: string };

export default function HomeHappening({
  upcoming,
  stories,
}: {
  upcoming: AssociationEvent[];
  stories: Article[];
}) {
  const searchId = useId();
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const normalized = normalizeQuery(deferredQuery);
  const searching = normalized.length > 0;

  const sortedStories = useMemo(() => sortStories(stories), [stories]);

  const filteredStories = useMemo(() => {
    if (!searching) return sortedStories;
    return sortedStories.filter((story) =>
      matchesQuery(articleSearchText(story), normalized),
    );
  }, [sortedStories, searching, normalized]);

  const filteredEvents = useMemo(() => {
    if (!searching) return upcoming;
    return upcoming.filter((event) =>
      matchesQuery(eventSearchText(event), normalized),
    );
  }, [upcoming, searching, normalized]);

  const featuredEvent = filteredEvents[0];
  const moreEvents = filteredEvents.slice(1, 3);
  const stamp = useMemo(() => editionStamp(), []);

  const liveHits = useMemo(() => {
    if (!searching) return [] as HappeningHit[];
    const newsHits: HappeningHit[] = filteredStories.slice(0, 6).map((story) => ({
      kind: "news",
      id: story._id,
      title: story.title,
      hint:
        story.excerpt?.trim() ||
        formatWhen(story.publishedAt || story.createdAt),
      to: `/news/${story.slug}`,
    }));
    const eventHits: HappeningHit[] = filteredEvents.slice(0, 6).map((event) => ({
      kind: "event",
      id: event._id,
      title: event.title,
      hint: [
        formatWhen(event.startAt),
        event.venue,
        daysUntil(event.startAt),
      ]
        .filter(Boolean)
        .join(" · "),
      to: "/events",
    }));
    return [...newsHits, ...eventHits].slice(0, 8);
  }, [searching, filteredStories, filteredEvents]);

  const totalMatches = filteredStories.length + filteredEvents.length;

  return (
    <div className="pub-newsdesk">
      <div className="pub-rise mx-auto mb-8 max-w-2xl text-center">
        <span className="inline-flex rounded-full border border-(--pub-ink)/15 px-3.5 py-1 text-[12px] font-medium text-(--pub-ink)">
          Happening now
        </span>
        <h2 className="font-display mt-5 text-3xl font-bold tracking-tight text-(--pub-ink) sm:text-4xl lg:text-[2.75rem]">
          What&apos;s Going On This Week?
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-(--pub-grey) sm:text-[15px]">
          Open the weekly edition — desk stories on the left, programme dates on
          the right. Search as you type to jump straight to a story or date.
        </p>

        <div className="relative mx-auto mt-6 max-w-md text-left">
          <label htmlFor={searchId} className="sr-only">
            Search this week&apos;s news and events
          </label>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-(--pub-grey)" />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search news, programmes, venues…"
            autoComplete="off"
            className="h-12 w-full rounded-full border border-(--pub-line) bg-white py-2.5 pl-10 pr-11 text-sm text-(--pub-ink) shadow-[0_12px_28px_-22px_rgba(1,35,96,0.45)] outline-none transition placeholder:text-(--pub-grey)/70 focus:border-(--pub-gold)/50 focus:ring-2 focus:ring-(--pub-gold)/25 dark:bg-white/5"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-(--pub-grey) transition hover:bg-(--pub-muted) hover:text-(--pub-ink)"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          ) : null}

          {searching ? (
            <div
              className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-20 overflow-hidden rounded-3xl border border-(--pub-line) bg-white shadow-[0_22px_50px_-28px_rgba(1,35,96,0.45)] dark:bg-card"
              role="listbox"
              aria-label="Live search results"
            >
              <div className="flex items-center justify-between gap-2 border-b border-(--pub-line) px-4 py-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-(--pub-grey)">
                  {totalMatches === 0
                    ? "No matches"
                    : `${totalMatches} match${totalMatches === 1 ? "" : "es"}`}
                </p>
                <p className="truncate text-[11px] text-(--pub-grey)">
                  “{deferredQuery.trim()}”
                </p>
              </div>
              {liveHits.length > 0 ? (
                <ul className="max-h-72 overflow-y-auto py-1.5">
                  {liveHits.map((hit) => (
                    <li key={`${hit.kind}-${hit.id}`}>
                      <Link
                        to={hit.to}
                        className="flex items-start gap-3 px-4 py-2.5 transition hover:bg-(--pub-muted)"
                        role="option"
                      >
                        <span
                          className={cn(
                            "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
                            hit.kind === "news"
                              ? "bg-(--pub-brand)/10 text-(--pub-brand)"
                              : "bg-(--pub-gold)/20 text-(--pub-ink)",
                          )}
                        >
                          {hit.kind === "news" ? (
                            <Newspaper className="size-3.5" />
                          ) : (
                            <CalendarDays className="size-3.5" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-(--pub-grey)">
                              {hit.kind === "news" ? "News" : "Event"}
                            </span>
                          </span>
                          <span className="mt-0.5 block truncate text-sm font-semibold text-(--pub-ink)">
                            {hit.title}
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-(--pub-grey)">
                            {hit.hint}
                          </span>
                        </span>
                        <ArrowRight className="mt-2 size-3.5 shrink-0 text-(--pub-grey)" />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-4 py-6 text-center text-sm text-(--pub-grey)">
                  Nothing this week matches that search. Try another word.
                </p>
              )}
            </div>
          ) : null}
        </div>
      </div>

      {/* Opened newspaper — deckled hand-torn silhouette */}
      <div className="pub-news-stage">
        <div className="pub-news-spread">
          <div className="pub-news-safe">
          <header className="pub-news-masthead">
            <p className="pub-news-masthead-meta">
              <span>Lead City · Ibadan</span>
              <span aria-hidden>·</span>
              <span>Vol. {new Date().getFullYear()}</span>
              <span aria-hidden>·</span>
              <span>{stamp}</span>
              {searching ? (
                <>
                  <span aria-hidden>·</span>
                  <span>Filtered</span>
                </>
              ) : null}
            </p>
            <p className="font-display mt-2.5 text-[1.65rem] font-bold tracking-tight text-(--news-ink) sm:text-3xl">
              The LAPS Weekly
            </p>
            <p className="mt-1 text-xs font-medium uppercase tracking-[0.2em] text-(--news-mute)">
              {searching
                ? `Showing matches for “${deferredQuery.trim()}”`
                : "Association desk & programme"}
            </p>
          </header>

        <div className="pub-news-pages">
          {/* LEFT PAGE */}
          <section className="pub-news-page-left flex min-h-0 flex-col">
            <PageHeader folio="Page 1 · A" title="Bulletin Corner" to="/news" />
            <div className="flex min-h-80 flex-1 flex-col md:min-h-0">
              <BulletinDeck
                stories={filteredStories}
                emptyTitle={
                  searching ? "No matching stories" : "No desk stories yet"
                }
                emptyHint={
                  searching
                    ? "Try another keyword from this week’s desk."
                    : "Published updates will slide here."
                }
              />
            </div>
          </section>

          {/* RIGHT PAGE */}
          <section className="pub-news-page-right flex min-w-0 flex-col">
            <PageHeader
              folio="Page 2 · B"
              title="Trending Events"
              to="/events"
            />

            <div className="flex flex-1 flex-col">
              {featuredEvent ? (
                <Link to="/events" className="group flex flex-1 flex-col">
                  <div className="px-5 pt-4 sm:px-6">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="pub-news-kicker text-(--news-ink)">
                        Featured
                      </span>
                      <span aria-hidden className="text-(--news-mute)">
                        ·
                      </span>
                      <span className="pub-news-dateline">
                        {daysUntil(featuredEvent.startAt)}
                      </span>
                    </div>
                    <p className="font-display mt-3 text-xl font-bold tracking-tight text-(--news-ink) sm:text-2xl">
                      {featuredEvent.title}
                    </p>
                    <p className="mt-1.5 text-sm text-(--news-mute)">
                      {formatWhen(featuredEvent.startAt)}
                      {featuredEvent.venue
                        ? ` · ${featuredEvent.venue}`
                        : ""}
                    </p>
                  </div>
                  <InsetMedia
                    src={featuredEvent.coverUrl}
                    className="mt-3"
                    fallback={
                      <div className="flex size-full items-center justify-center bg-[linear-gradient(145deg,#012360,#0D357D)]">
                        <CalendarDays className="size-9 text-white/80" />
                      </div>
                    }
                  />
                </Link>
              ) : (
                <div className="flex flex-1 items-center justify-center px-6 py-16 text-center">
                  <div>
                    <p className="font-display text-lg font-bold text-(--news-ink)">
                      {searching
                        ? "No matching programmes"
                        : "No upcoming dates yet"}
                    </p>
                    <p className="mt-1 text-xs text-(--news-mute)">
                      {searching
                        ? "Try a different title or venue."
                        : "Published programmes will show here."}
                    </p>
                  </div>
                </div>
              )}

              {moreEvents.length > 0 ? (
                <div className="grid gap-3 border-t border-(--news-rule) p-3 sm:grid-cols-2 sm:p-4">
                  {moreEvents.map((event) => (
                    <Link
                      key={event._id}
                      to="/events"
                      className="group overflow-hidden rounded-[0.9rem] border border-(--news-rule) bg-white/40 transition hover:bg-white/70 dark:bg-white/5 dark:hover:bg-white/10"
                    >
                      <div className="px-3.5 pt-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-display text-sm font-bold tracking-tight text-(--news-ink)">
                            {event.title}
                          </p>
                          <span className="pub-news-dateline shrink-0 text-[10px]">
                            {daysUntil(event.startAt)}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-(--news-mute)">
                          {formatWhen(event.startAt)}
                        </p>
                      </div>
                      <InsetMedia
                        src={event.coverUrl}
                        className="mt-2 px-2.5! pb-2.5!"
                        fallback={
                          <div className="flex size-full items-center justify-center bg-[linear-gradient(160deg,#012360,#0D357D)]">
                            <CalendarDays className="size-6 text-white/80" />
                          </div>
                        }
                      />
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          </section>
        </div>
          </div>
        </div>
      </div>
    </div>
  );
}
