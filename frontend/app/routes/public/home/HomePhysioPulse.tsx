import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BadgeCheck,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Globe2,
  Loader2,
  MapPin,
  Newspaper,
  RefreshCw,
} from "lucide-react";
import { getPhysioPulse, readPhysioPulseItem } from "@/lib/api";
import { formatWhen } from "@/components/laps/format";
import type { PhysioPulseFact, PhysioPulseItem } from "@/types";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Tab = "facts" | "opportunities" | "news";

type ReaderDoc = {
  kind: Tab;
  title: string;
  preview: string;
  url: string;
  source: string;
  meta?: string;
  region?: PhysioPulseItem["region"];
};

const TABS: { id: Tab; label: string; icon: typeof BadgeCheck }[] = [
  { id: "facts", label: "Verified facts", icon: BadgeCheck },
  { id: "opportunities", label: "Opportunities", icon: Briefcase },
  { id: "news", label: "News desk", icon: Newspaper },
];

const FACTS_PAGE_SIZE = 4;
const FEED_PAGE_SIZE = 6;
const BODY_PAGE_CHARS = 700;

function regionLabel(region: PhysioPulseItem["region"]) {
  if (region === "local") return "Local";
  if (region === "abroad") return "Abroad";
  return "Global";
}

function regionTone(region: PhysioPulseItem["region"]) {
  if (region === "local")
    return "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300";
  if (region === "abroad")
    return "bg-sky-500/15 text-sky-800 dark:text-sky-300";
  return "bg-(--pub-gold)/20 text-(--pub-ink)";
}

function paginateText(text: string, size = BODY_PAGE_CHARS) {
  const clean = text.replace(/\r\n/g, "\n").replace(/[ \t]+\n/g, "\n").trim();
  if (!clean) return [""];
  if (clean.length <= size) return [clean];

  const pages: string[] = [];
  let rest = clean;
  while (rest.length > 0) {
    if (rest.length <= size) {
      pages.push(rest.trim());
      break;
    }
    const window = rest.slice(0, size);
    let cut = window.lastIndexOf("\n\n");
    if (cut < size * 0.45) cut = window.lastIndexOf("\n");
    if (cut < size * 0.45) cut = window.lastIndexOf(". ");
    if (cut < size * 0.45) cut = window.lastIndexOf(" ");
    if (cut < size * 0.35) cut = size;
    if (cut < window.length && window[cut] === ".") cut += 1;
    pages.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  return pages.length ? pages : [clean];
}

function PulseCard({
  title,
  summary,
  eyebrow,
  meta,
  index,
  onOpen,
}: {
  title: string;
  summary: string;
  eyebrow: ReactNode;
  meta?: string;
  index: number;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex h-full flex-col rounded-[1.35rem] border border-(--pub-line) bg-white p-5 text-left transition duration-300 hover:-translate-y-1 hover:border-(--pub-gold)/40 hover:shadow-[0_20px_44px_-28px_rgba(1,35,96,0.4)] dark:bg-white/5"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      {eyebrow}
      <p className="mt-3 text-sm font-bold leading-snug text-(--pub-ink) sm:text-[15px]">
        {title}
      </p>
      {summary ? (
        <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-(--pub-grey)">
          {summary}
        </p>
      ) : null}
      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-[11px] text-(--pub-grey)">{meta || " "}</span>
        <span className="text-xs font-semibold text-(--pub-ink) transition group-hover:translate-x-0.5">
          Read in LAPS
        </span>
      </div>
    </button>
  );
}

function ListPager({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <div className="mt-5 flex items-center justify-center gap-3">
      <button
        type="button"
        aria-label="Previous page"
        disabled={page === 0}
        onClick={() => onChange(page - 1)}
        className="flex size-9 items-center justify-center rounded-full border border-(--pub-line) text-(--pub-ink) disabled:opacity-40"
      >
        <ChevronLeft className="size-4" />
      </button>
      <span className="text-xs font-semibold text-(--pub-grey)">
        Page {page + 1} of {totalPages}
      </span>
      <button
        type="button"
        aria-label="Next page"
        disabled={page >= totalPages - 1}
        onClick={() => onChange(page + 1)}
        className="flex size-9 items-center justify-center rounded-full border border-(--pub-line) text-(--pub-ink) disabled:opacity-40"
      >
        <ChevronRight className="size-4" />
      </button>
    </div>
  );
}

export default function HomePhysioPulse() {
  const [tab, setTab] = useState<Tab>("news");
  const [listPage, setListPage] = useState(0);
  const [reader, setReader] = useState<ReaderDoc | null>(null);
  const [bodyPage, setBodyPage] = useState(0);

  const pulse = useQuery({
    queryKey: ["physio-pulse"],
    queryFn: getPhysioPulse,
    staleTime: 15 * 60_000,
    refetchInterval: 30 * 60_000,
  });

  const fullRead = useQuery({
    queryKey: ["physio-pulse-read", reader?.url],
    queryFn: () =>
      readPhysioPulseItem({
        url: reader!.url,
        title: reader!.title,
      }),
    enabled: Boolean(reader?.url),
    staleTime: 60 * 60_000,
    retry: 1,
  });

  const counts = useMemo(
    () => ({
      facts: pulse.data?.facts.length ?? 0,
      opportunities: pulse.data?.opportunities.length ?? 0,
      news: pulse.data?.news.length ?? 0,
    }),
    [pulse.data],
  );

  const fullBody = useMemo(() => {
    if (!reader) return "";
    const live = fullRead.data?.body?.trim() || "";
    const preview = reader.preview.trim();
    // Prefer the longer complete briefing once loaded.
    if (live.length >= preview.length && live.length > 0) return live;
    if (live.length > 0) return live;
    // Show curated/RSS preview immediately while the reader fetches.
    if (preview.length > 0) return preview;
    return "";
  }, [reader, fullRead.data]);

  const bodyPages = useMemo(() => paginateText(fullBody), [fullBody]);

  useEffect(() => {
    setListPage(0);
  }, [tab]);

  useEffect(() => {
    setBodyPage(0);
  }, [reader?.url, fullBody]);

  const openFact = (fact: PhysioPulseFact) => {
    setReader({
      kind: "facts",
      title: fact.title,
      preview: fact.body,
      url: fact.sourceUrl,
      source: fact.source,
      meta: "Verified fact",
    });
  };

  const openItem = (item: PhysioPulseItem, kind: "opportunities" | "news") => {
    setReader({
      kind,
      title: item.title,
      preview: item.body?.trim() || item.summary || item.title,
      url: item.url,
      source: item.source,
      meta: item.publishedAt ? formatWhen(item.publishedAt) : "Recent",
      region: item.region,
    });
  };

  const listItems = useMemo(() => {
    if (tab === "facts") return pulse.data?.facts ?? [];
    if (tab === "opportunities") return pulse.data?.opportunities ?? [];
    return pulse.data?.news ?? [];
  }, [pulse.data, tab]);

  const pageSize = tab === "facts" ? FACTS_PAGE_SIZE : FEED_PAGE_SIZE;
  const listTotalPages = Math.max(1, Math.ceil(listItems.length / pageSize));
  const safeListPage = Math.min(listPage, listTotalPages - 1);
  const visible = useMemo(() => {
    const start = safeListPage * pageSize;
    const slice = listItems.slice(start, start + pageSize);
    // Facts rail must stay full (4-up). If the last page would leave empty
    // slots, slide back so this page still shows a complete set of 4.
    if (
      tab === "facts" &&
      slice.length > 0 &&
      slice.length < FACTS_PAGE_SIZE &&
      listItems.length >= FACTS_PAGE_SIZE
    ) {
      return listItems.slice(listItems.length - FACTS_PAGE_SIZE);
    }
    return slice;
  }, [listItems, safeListPage, pageSize, tab]);

  return (
    <section className="pub-rise">
      <div className="mx-auto max-w-2xl px-4 text-center sm:px-0">
        <span className="inline-flex items-center gap-2 rounded-full border border-(--pub-ink)/15 px-3.5 py-1 text-[12px] font-medium text-(--pub-ink)">
          <Globe2 className="size-3.5 text-(--pub-gold)" />
          World physio pulse
        </span>
        <h2 className="font-display mt-5 text-balance text-3xl font-bold tracking-tight text-(--pub-ink) sm:text-4xl lg:text-[2.75rem]">
          Verified facts, opportunities, and news.
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-(--pub-grey) sm:text-[15px]">
          Stay current with physiotherapy: cited clinical facts, openings and
          scholarships, plus headlines from Nigeria and around the world.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
        {TABS.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition",
                active
                  ? "bg-(--pub-brand) text-(--pub-on-brand)"
                  : "border border-(--pub-line) bg-white text-(--pub-ink) hover:border-(--pub-gold)/40 dark:bg-white/5",
              )}
            >
              <Icon className="size-3.5" />
              {item.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px]",
                  active
                    ? "bg-white/15"
                    : "bg-(--pub-muted) dark:bg-white/10",
                )}
              >
                {counts[item.id]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 min-h-70">
        {pulse.isLoading ? (
          <div className="flex min-h-70 flex-col items-center justify-center gap-3 rounded-[1.75rem] border border-dashed border-(--pub-line)">
            <Loader2 className="size-6 animate-spin text-(--pub-gold)" />
            <p className="text-sm text-(--pub-grey)">
              Loading verified sources…
            </p>
          </div>
        ) : pulse.isError ? (
          <div className="flex min-h-70 flex-col items-center justify-center gap-3 rounded-[1.75rem] border border-dashed border-(--pub-line) px-6 text-center">
            <p className="text-sm font-semibold text-(--pub-ink)">
              Could not refresh the pulse right now
            </p>
            <button
              type="button"
              onClick={() => void pulse.refetch()}
              className="inline-flex items-center gap-2 rounded-full bg-(--pub-brand) px-4 py-2 text-sm font-semibold text-(--pub-on-brand)"
            >
              <RefreshCw className="size-3.5" />
              Retry
            </button>
          </div>
        ) : visible.length === 0 ? (
          <EmptyFeed
            label={
              tab === "facts"
                ? "No verified facts available"
                : tab === "opportunities"
                  ? "No live opportunities in this refresh"
                  : "No headlines in this refresh"
            }
            onRetry={() => void pulse.refetch()}
          />
        ) : (
          <>
            {tab === "facts" ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {(visible as PhysioPulseFact[]).map((fact, i) => (
                  <PulseCard
                    key={fact.id}
                    index={i}
                    title={fact.title}
                    summary={fact.body}
                    meta={`Source · ${fact.source}`}
                    onOpen={() => openFact(fact)}
                    eyebrow={
                      <div className="flex items-center gap-2">
                        <span className="flex size-8 items-center justify-center rounded-full bg-(--pub-gold)/25 text-(--pub-ink)">
                          <BadgeCheck className="size-4" />
                        </span>
                        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-(--pub-gold)">
                          Verified
                        </span>
                      </div>
                    }
                  />
                ))}
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {(visible as PhysioPulseItem[]).map((item, i) => (
                  <PulseCard
                    key={item.id}
                    index={i}
                    title={item.title}
                    summary={item.summary}
                    meta={
                      item.publishedAt ? formatWhen(item.publishedAt) : "Recent"
                    }
                    onOpen={() =>
                      openItem(
                        item,
                        tab === "opportunities" ? "opportunities" : "news",
                      )
                    }
                    eyebrow={
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em]",
                            regionTone(item.region),
                          )}
                        >
                          {item.region === "local" ? (
                            <MapPin className="size-3" />
                          ) : (
                            <Globe2 className="size-3" />
                          )}
                          {regionLabel(item.region)}
                        </span>
                        <span className="truncate text-[11px] text-(--pub-grey)">
                          {item.source}
                        </span>
                      </div>
                    }
                  />
                ))}
              </div>
            )}
            <ListPager
              page={safeListPage}
              totalPages={listTotalPages}
              onChange={setListPage}
            />
          </>
        )}
      </div>

      {pulse.data?.fetchedAt ? (
        <p className="mt-5 text-center text-[11px] text-(--pub-grey)">
          Last refreshed {formatWhen(pulse.data.fetchedAt)} · Read inside LAPS
        </p>
      ) : null}

      <Dialog
        open={Boolean(reader)}
        onOpenChange={(open) => {
          if (!open) setReader(null);
        }}
      >
        <DialogContent className="flex max-h-[88vh] flex-col overflow-hidden sm:max-w-xl">
          {reader ? (
            <>
              <DialogHeader className="pr-8 text-left">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-(--pub-muted) px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-(--pub-ink) dark:bg-white/10">
                    {reader.kind === "facts"
                      ? "Verified fact"
                      : reader.kind === "opportunities"
                        ? "Opportunity"
                        : "News"}
                  </span>
                  {reader.region ? (
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em]",
                        regionTone(reader.region),
                      )}
                    >
                      {regionLabel(reader.region)}
                    </span>
                  ) : null}
                </div>
                <DialogTitle className="font-display text-left text-xl leading-snug">
                  {fullRead.data?.title || reader.title}
                </DialogTitle>
                <DialogDescription className="text-left text-xs">
                  {reader.source}
                  {reader.meta ? ` · ${reader.meta}` : ""}
                  {fullRead.isFetching ? " · Loading full briefing…" : ""}
                </DialogDescription>
              </DialogHeader>

              <div className="min-h-50 flex-1 overflow-y-auto rounded-2xl bg-(--pub-muted)/70 p-4 dark:bg-white/5">
                {!fullBody && (fullRead.isLoading || fullRead.isFetching) ? (
                  <div className="flex min-h-45 flex-col items-center justify-center gap-3 text-center">
                    <Loader2 className="size-5 animate-spin text-(--pub-gold)" />
                    <p className="text-sm text-(--pub-grey)">
                      Loading full briefing…
                    </p>
                  </div>
                ) : (
                  <>
                    {fullRead.isFetching && fullBody.length < 280 ? (
                      <div className="mb-3 flex items-center gap-2 text-[11px] font-medium text-(--pub-grey)">
                        <Loader2 className="size-3.5 animate-spin text-(--pub-gold)" />
                        Fetching full article…
                      </div>
                    ) : null}
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-(--pub-ink)">
                      {bodyPages[Math.min(bodyPage, bodyPages.length - 1)]}
                    </p>
                  </>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  disabled={bodyPage === 0 || !fullBody}
                  onClick={() => setBodyPage((p) => Math.max(0, p - 1))}
                  className="inline-flex items-center gap-1 rounded-full border border-(--pub-line) px-3 py-2 text-xs font-semibold text-(--pub-ink) disabled:opacity-40"
                >
                  <ChevronLeft className="size-3.5" />
                  Prev
                </button>
                <span className="text-[11px] font-semibold text-(--pub-grey)">
                  {!fullBody
                    ? "Preparing…"
                    : bodyPages.length > 1
                      ? `Page ${Math.min(bodyPage, bodyPages.length - 1) + 1} of ${bodyPages.length}`
                      : "Full briefing"}
                </span>
                <button
                  type="button"
                  disabled={
                    !fullBody || bodyPage >= bodyPages.length - 1
                  }
                  onClick={() =>
                    setBodyPage((p) => Math.min(bodyPages.length - 1, p + 1))
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-(--pub-line) px-3 py-2 text-xs font-semibold text-(--pub-ink) disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="size-3.5" />
                </button>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function EmptyFeed({
  label,
  onRetry,
}: {
  label: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex min-h-55 flex-col items-center justify-center gap-3 rounded-[1.75rem] border border-dashed border-(--pub-line) px-6 text-center">
      <p className="text-sm font-semibold text-(--pub-ink)">{label}</p>
      <p className="max-w-sm text-xs text-(--pub-grey)">
        Feeds update throughout the day. Try again in a moment.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-2 rounded-full border border-(--pub-line) px-4 py-2 text-sm font-semibold text-(--pub-ink)"
      >
        <RefreshCw className="size-3.5" />
        Refresh
      </button>
    </div>
  );
}
