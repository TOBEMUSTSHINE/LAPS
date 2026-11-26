import { formatEventWhen } from "@/components/laps/format";
import { DashCard } from "@/components/dashboard/shell";
import type { AssociationEvent } from "@/types";

type Props = {
  event: AssociationEvent;
};

export function EventNextUpCard({ event }: Props) {
  return (
    <DashCard
      delay={180}
      className="mt-4 overflow-hidden rounded-3xl! p-0!"
    >
      {event.coverUrl ? (
        <div className="relative h-36">
          <img
            src={event.coverUrl}
            alt=""
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-primary via-primary/50 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-4 text-primary-foreground">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-white/70">
              Next up
            </p>
            <p className="mt-1 text-lg font-semibold leading-snug">{event.title}</p>
            <p className="mt-1 text-sm text-white/80">
              {formatEventWhen(event.startAt)}
              {event.venue ? ` · ${event.venue}` : ""}
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-primary p-5 text-primary-foreground">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-white/70">
            Next up
          </p>
          <p className="mt-2 text-lg font-semibold leading-snug">{event.title}</p>
          <p className="mt-1 text-sm text-white/80">
            {formatEventWhen(event.startAt)}
            {event.venue ? ` · ${event.venue}` : ""}
          </p>
        </div>
      )}
    </DashCard>
  );
}