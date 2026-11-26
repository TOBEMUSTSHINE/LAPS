import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  CalendarDays,
  FileText,
  Megaphone,
  PenLine,
} from "lucide-react";
import { listArticles, listEvents } from "@/lib/api";
import { formatWhen } from "@/components/laps/format";
import {
  DashCard,
  DashPage,
  KpiCard,
  PageHeader,
  StatusPill,
} from "@/components/dashboard/shell";
import { roleLabel } from "@/lib/roles";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function ContentOfficerHome({
  firstName,
  role,
}: {
  firstName: string;
  role?: string | null;
}) {
  const articles = useQuery({
    queryKey: ["articles", "officer-home"],
    queryFn: () => listArticles(),
  });
  const events = useQuery({
    queryKey: ["events", "officer-home"],
    queryFn: () => listEvents(false),
  });

  const articleRows = articles.data ?? [];
  const drafts = articleRows.filter((a) => a.status === "draft");
  const publishedWeek = articleRows.filter((a) => {
    if (a.status !== "published") return false;
    const raw = a.publishedAt || a.updatedAt || a.createdAt;
    if (!raw) return false;
    const t = new Date(raw).getTime();
    return Date.now() - t < 7 * 24 * 60 * 60 * 1000;
  }).length;
  const published = articleRows.filter((a) => a.status === "published").length;
  const upcoming = (events.data ?? [])
    .filter((e) => new Date(e.startAt).getTime() >= Date.now())
    .slice(0, 4);

  return (
    <DashPage>
      <PageHeader
        title={`${greeting()}, ${firstName}`}
        subtitle={`${roleLabel(role)} · News and events for the association.`}
        action={
          <Link
            to="/laps-articles"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground shadow-sm sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <PenLine className="size-3.5 sm:size-4" />
            New article
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          accent
          icon={FileText}
          label="Drafts"
          value={drafts.length}
          hint="Awaiting publish"
          delay={40}
          to="/laps-articles"
        />
        <KpiCard
          icon={FileText}
          label="Published (7d)"
          value={publishedWeek}
          hint="This week"
          tone="up"
          delay={80}
          to="/laps-articles"
        />
        <KpiCard
          icon={CalendarDays}
          label="Upcoming events"
          value={upcoming.length}
          hint="On the programme"
          delay={120}
          to="/laps-events"
        />
        <KpiCard
          icon={Megaphone}
          label="Live articles"
          value={published}
          hint="On the site"
          delay={160}
          to="/laps-articles"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <DashCard className="lg:col-span-5" delay={100} to="/laps-articles">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold">Editorial queue</h2>
            <span className="text-xs font-semibold text-primary">Open board</span>
          </div>
          <div className="space-y-2.5">
            {(drafts.length ? drafts : articleRows.slice(0, 5)).map((item) => (
              <div
                key={item._id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-muted/60 px-3 py-2.5 dark:bg-white/5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.title}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {formatWhen(item.updatedAt || item.createdAt)}
                  </p>
                </div>
                <StatusPill
                  tone={item.status === "published" ? "success" : "warning"}
                >
                  {item.status}
                </StatusPill>
              </div>
            ))}
            {articleRows.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No drafts yet — write the first association update.
              </p>
            ) : null}
          </div>
        </DashCard>

        <DashCard className="lg:col-span-4" delay={140} to="/laps-events">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold">Programme next up</h2>
            <span className="text-xs font-semibold text-primary">Events</span>
          </div>
          <div className="space-y-2.5">
            {upcoming.map((event) => (
              <div
                key={event._id}
                className="rounded-2xl bg-muted/60 px-3 py-2.5 dark:bg-white/5"
              >
                <p className="truncate text-sm font-medium">{event.title}</p>
                <p className="text-[11px] text-muted-foreground">
                  {formatWhen(event.startAt)}
                  {event.venue ? ` · ${event.venue}` : ""}
                </p>
              </div>
            ))}
            {upcoming.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No upcoming events scheduled.
              </p>
            ) : null}
          </div>
        </DashCard>

        <DashCard className="flex flex-col lg:col-span-3" delay={180}>
          <h2 className="text-base font-semibold">Quick actions</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Keep the public site current.
          </p>
          <div className="mt-auto space-y-2 pt-5">
            <Link
              to="/laps-articles"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"
            >
              Write article
              <ArrowRight className="size-4" />
            </Link>
            <Link
              to="/laps-events"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-black/5 bg-background px-4 py-3 text-sm font-medium dark:border-white/10"
            >
              New event
            </Link>
            <Link
              to="/app"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-3 text-sm font-medium text-primary"
            >
              Student app
            </Link>
          </div>
        </DashCard>
      </div>
    </DashPage>
  );
}
