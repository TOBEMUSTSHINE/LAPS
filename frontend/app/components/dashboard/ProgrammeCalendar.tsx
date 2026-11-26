import { Link } from "react-router";
import { format, parseISO, isValid } from "date-fns";
import { DashCard } from "@/components/dashboard/shell";
import { Badge } from "@/components/ui/badge";
import { formatWhen } from "@/components/laps/format";

type CalItem = {
  _id: string;
  title: string;
  startAt?: string;
  venue?: string;
  kind: "election" | "event";
  status?: string;
};

function dayLabel(iso?: string) {
  if (!iso) return "TBA";
  const d = parseISO(iso);
  if (!isValid(d)) return formatWhen(iso);
  return format(d, "EEE d");
}

export default function ProgrammeCalendar({
  items,
  delay = 0,
}: {
  items: CalItem[];
  delay?: number;
}) {
  const monthLabel = (() => {
    const first = items.find((i) => i.startAt)?.startAt;
    if (!first) return "Programme";
    const d = parseISO(first);
    return isValid(d) ? format(d, "MMMM yyyy") : "Programme";
  })();

  return (
    <DashCard className="flex h-full flex-col" delay={delay}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight">{monthLabel}</h2>
          <p className="text-xs text-muted-foreground">
            Elections and association events
          </p>
        </div>
        <Link to="/laps-events" className="text-xs font-semibold text-primary">
          Manage
        </Link>
      </div>

      <div className="space-y-3">
        {items.slice(0, 5).map((item) => (
          <div
            key={item._id}
            className={
              item.kind === "election"
                ? "rounded-[20px] border border-primary/10 bg-primary/5 px-3.5 py-3 dark:bg-primary/15"
                : "rounded-[20px] bg-muted/70 px-3.5 py-3"
            }
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {item.title}
                </p>
                <p className="text-xs capitalize text-muted-foreground">
                  {item.kind === "election"
                    ? `Election · ${item.status || "scheduled"}`
                    : item.venue || "Venue TBA"}
                </p>
              </div>
              <Badge
                variant="secondary"
                className="shrink-0 rounded-full bg-background text-[11px] font-medium shadow-sm dark:bg-white/10"
              >
                {dayLabel(item.startAt)}
              </Badge>
            </div>
          </div>
        ))}
        {items.length === 0 ? (
          <p className="rounded-[20px] bg-muted/70 px-3 py-10 text-center text-sm text-muted-foreground">
            No open elections or upcoming events yet.
          </p>
        ) : null}
      </div>
    </DashCard>
  );
}
