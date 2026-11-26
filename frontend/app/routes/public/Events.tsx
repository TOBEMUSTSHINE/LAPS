import { useQuery } from "@tanstack/react-query";
import {
  CalendarDays,
  EyeOff,
  MapPin,
  Megaphone,
  Users,
} from "lucide-react";
import { listEvents } from "@/lib/api";
import { formatEventWhen, queryError } from "@/components/laps/format";
import {
  EventGallery,
  EventViewMenu,
  useEventViewMode,
} from "@/components/events/EventGallery";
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
  return [{ title: "Events · LAPS" }];
}

export default function PublicEvents() {
  const events = useQuery({
    queryKey: ["events"],
    queryFn: () => listEvents(false),
  });
  const { view, setView } = useEventViewMode("grid");
  const items = events.data ?? [];
  const next = items[0];

  return (
    <div>
      <CenterHero
        eyebrow="Association calendar"
        title={
          <>
            Congress, clinics, and campus{" "}
            <GoldMark>programmes</GoldMark>.
          </>
        }
        copy="Only published events appear here. Cancelled programmes stay off the public calendar — officers still see them in admin."
        primary={
          <ArrowPill to="/register" tone="ink">
            Join to get reminders
          </ArrowPill>
        }
        secondary={<GhostPill to="/login">Sign in</GhostPill>}
        visual={
          next ? (
            <div className="pub-showcase-frame relative mx-auto max-w-3xl overflow-hidden">
              {next.coverUrl ? (
                <img
                  src={next.coverUrl}
                  alt=""
                  className="aspect-16/10 w-full object-cover"
                />
              ) : (
                <div className="flex aspect-16/10 flex-col justify-end bg-(--pub-brand) p-8 text-(--pub-on-brand)">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-(--pub-gold)">
                    Next up
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold">
                    {next.title}
                  </p>
                  <p className="mt-2 text-sm text-(--pub-on-brand)/70">
                    {formatEventWhen(next.startAt)}
                  </p>
                </div>
              )}
              <div className="pub-bounce absolute bottom-4 left-4 max-w-56 rounded-2xl border border-(--pub-line) bg-white/95 p-3 shadow-lg backdrop-blur">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-(--pub-gold)">
                  Next up
                </p>
                <p className="mt-1 line-clamp-2 text-xs font-semibold text-(--pub-ink)">
                  {next.title}
                </p>
                <p className="mt-1 text-[11px] text-(--pub-grey)">
                  {formatEventWhen(next.startAt)}
                </p>
              </div>
            </div>
          ) : (
            <div className="pub-showcase-frame mx-auto flex max-w-3xl aspect-16/10 items-center justify-center bg-(--pub-muted) text-sm text-(--pub-grey)">
              Programme covers appear here
            </div>
          )
        }
      />

      <FeatureTrio
        items={[
          {
            icon: Megaphone,
            title: "Congress",
            copy: "Association gatherings and formal programmes published by the executive.",
          },
          {
            icon: Users,
            title: "Clinics & campus",
            copy: "Academic and social programmes that keep the physiotherapy cohort together.",
          },
          {
            icon: EyeOff,
            title: "Published only",
            copy: "Cancelled events leave this calendar. Officers still manage them in admin.",
          },
        ]}
      />

      <WhySplit
        title={
          <>
            Why the public calendar stays{" "}
            <GoldMark>curated</GoldMark>.
          </>
        }
        copy="Visitors and members see the same published list — clear dates, no cancelled noise."
        media={
          <div className="overflow-hidden rounded-4xl border border-(--pub-line) bg-white p-6 sm:p-8">
            <CalendarDays className="size-8 text-(--pub-gold)" />
            <p className="mt-4 font-display text-2xl font-bold text-(--pub-ink)">
              {items.length} published{" "}
              {items.length === 1 ? "event" : "events"}
            </p>
            <p className="mt-2 text-sm text-(--pub-grey)">
              {next
                ? `Next: ${next.title} · ${formatEventWhen(next.startAt)}`
                : "Next programme appears when the executive publishes."}
            </p>
            <div className="mt-6 space-y-2">
              {items.length > 0
                ? items.slice(0, 3).map((ev) => (
                    <div
                      key={ev._id}
                      className="flex items-center justify-between gap-3 rounded-2xl bg-(--pub-muted) px-4 py-3"
                    >
                      <p className="truncate text-sm font-semibold text-(--pub-ink)">
                        {ev.title}
                      </p>
                      <p className="shrink-0 text-[11px] text-(--pub-grey)">
                        {formatEventWhen(ev.startAt)}
                      </p>
                    </div>
                  ))
                : (
                    <div className="rounded-2xl bg-(--pub-muted) px-4 py-3 text-sm text-(--pub-grey)">
                      Waiting on the executive to publish.
                    </div>
                  )}
            </div>
          </div>
        }
        points={[
          {
            icon: Megaphone,
            title: "Public = published",
            copy: "Only events the executive marks published appear for members and visitors.",
            tone: "gold",
          },
          {
            icon: EyeOff,
            title: "Cancelled stay private",
            copy: "Cancelled programmes leave this page. Officers still see them in admin.",
            tone: "brand",
          },
          {
            icon: MapPin,
            title: "Next up first",
            copy: "The soonest published programme is called out in the hero and highlights.",
            tone: "muted",
          },
        ]}
      />

      <ShowcaseBand
        title="Programme gallery"
        copy={`${items.length} published ${items.length === 1 ? "event" : "events"} on the association calendar.`}
      >
        <div className="p-4 sm:p-6">
          <div className="mb-4 flex justify-end">
            <EventViewMenu view={view} onChange={setView} />
          </div>
          {events.isLoading ? (
            <p className="py-10 text-center text-sm text-(--pub-grey)">
              Loading events…
            </p>
          ) : null}
          {events.isError ? (
            <p className="py-6 text-center text-sm text-destructive">
              {queryError(events.error)}
            </p>
          ) : null}
          {!events.isLoading && !events.isError ? (
            <EventGallery
              events={items}
              view={view}
              emptyLabel="No published events."
            />
          ) : null}
        </div>
      </ShowcaseBand>

      <PathwayGrid
        title="Around the association calendar"
        copy="Programmes connect to news, dues, and membership tools."
        items={[
          { label: "News", to: "/news", hint: "Desk" },
          { label: "Elections", to: "/elections", hint: "Ballots" },
          { label: "Learning", to: "/learning", hint: "Library" },
          { label: "Dues", to: "/dues", hint: "Clearance" },
          { label: "About", to: "/about", hint: "LAPS" },
          { label: "Register", to: "/register", hint: "Reminders" },
          { label: "Sign in", to: "/login", hint: "Portal" },
          { label: "Sponsorship", to: "/sponsorship", hint: "Partners" },
        ]}
      />

      <QuoteSlider
        slides={[
          next
            ? {
                quote: `${next.title} — ${formatEventWhen(next.startAt)}`,
                attribution: "Next up",
                role: "Association calendar",
              }
            : {
                quote:
                  "Only published events appear here. Cancelled programmes stay off the public calendar.",
                attribution: "Calendar rules",
                role: "Events · LAPS",
              },
          {
            quote:
              "Join LAPS to get reminders when congress, clinics, and campus events publish.",
            attribution: "Member reminders",
            role: "Register · Sign in",
          },
          {
            quote:
              "Officers still manage cancelled programmes in admin — the public page stays clean for the cohort.",
            attribution: "Published only",
            role: "Executive calendar",
          },
        ]}
      />

      <SplitCta
        title={
          <>
            Don&apos;t miss the next{" "}
            <span className="text-(--pub-gold)">programme</span>.
          </>
        }
        checks={[
          "Browse published congress, clinics, and campus events",
          "Join for reminders when new programmes go live",
          "Switch gallery views to scan the full calendar",
        ]}
        primary={
          <ArrowPill to="/register" tone="gold">
            Join to get reminders
          </ArrowPill>
        }
        media={
          <div className="flex h-full min-h-56 items-center justify-center p-8">
            <div className="pub-bounce rounded-3xl bg-white/10 px-6 py-5 text-center">
              <CalendarDays className="mx-auto size-8 text-(--pub-gold)" />
              <p className="mt-3 text-sm font-semibold text-(--pub-on-brand)">
                {items.length} on the public calendar
              </p>
            </div>
          </div>
        }
      />
    </div>
  );
}
