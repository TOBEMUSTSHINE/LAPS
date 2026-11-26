import { useQuery } from "@tanstack/react-query";
import { listEvents } from "@/lib/api";
import { queryError } from "@/components/laps/format";
import { DashPage, PageHeader } from "@/components/dashboard/shell";
import {
  EventGallery,
  EventViewMenu,
  useEventViewMode,
} from "@/components/events/EventGallery";

export function meta() {
  return [{ title: "Events · LAPS" }];
}

export default function StudentEvents() {
  const events = useQuery({
    queryKey: ["events"],
    queryFn: () => listEvents(false),
  });
  const { view, setView } = useEventViewMode("grid");
  const items = events.data ?? [];

  return (
    <DashPage>
      <PageHeader
        title="Events"
        subtitle="Congress, clinics, and association programmes."
        action={<EventViewMenu view={view} onChange={setView} />}
      />

      {events.isError && (
        <p className="text-sm text-destructive">{queryError(events.error)}</p>
      )}
      {events.isLoading ? (
        <p className="text-sm text-muted-foreground">Loading events…</p>
      ) : (
        <EventGallery
          events={items}
          view={view}
          emptyLabel="No events published yet."
        />
      )}
    </DashPage>
  );
}
