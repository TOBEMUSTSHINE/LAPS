import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashPage, PageHeader } from "@/components/dashboard/shell";
import { EventsCalendarCard } from "./laps-events/EventsCalendarCard";
import { EventsDeleteDialog } from "./laps-events/EventsDeleteDialog";
import { EventComposerCard } from "./laps-events/EventComposerCard";
import { EventNextUpCard } from "./laps-events/EventNextUpCard";
import { EventsKpiRow } from "./laps-events/EventsKpiRow";
import { EventsProgrammeList } from "./laps-events/EventsProgrammeList";
import { useLapsEventsPage } from "./laps-events/useLapsEventsPage";

export function meta() {
  return [{ title: "LAPS events" }];
}

export default function LapsEvents() {
  const page = useLapsEventsPage();

  return (
    <DashPage className="min-w-0 overflow-x-clip">
      <PageHeader
        title="LAPS events"
        subtitle="Publish now, save drafts, or schedule auto-publish."
        action={
          <Button className="rounded-full" onClick={page.focusComposer}>
            <Plus className="size-4" />
            <span className="hidden sm:inline">New event</span>
            <span className="sm:hidden">New</span>
          </Button>
        }
      />

      <EventsDeleteDialog
        deleteId={page.deleteId}
        setDeleteId={page.setDeleteId}
        deleteTarget={page.deleteTarget}
        remove={page.remove}
      />

      <EventsKpiRow
        allEvents={page.allEvents}
        upcoming={page.upcoming}
        published={page.published}
        scheduled={page.scheduled}
        drafts={page.drafts}
        cancelled={page.cancelled}
        filter={page.filter}
        setFilter={page.setFilter}
      />

      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="min-w-0 space-y-4 xl:col-span-7">
          <EventsCalendarCard
            monthLabel={page.monthLabel}
            selectedDay={page.selectedDay}
            setSelectedDay={page.setSelectedDay}
            calendarDays={page.calendarDays}
          />
          <EventsProgrammeList
            filtered={page.filtered}
            filter={page.filter}
            setFilter={page.setFilter}
            search={page.search}
            setSearch={page.setSearch}
            selectedDay={page.selectedDay}
            events={page.events}
            editingId={page.editingId}
            beginEdit={page.beginEdit}
            setStatus={page.setStatus}
            setDeleteId={page.setDeleteId}
            remove={page.remove}
            focusComposer={page.focusComposer}
          />
        </div>

        <div className="min-w-0 xl:col-span-5" ref={page.formRef}>
          <EventComposerCard
            draft={page.draft}
            setDraft={page.setDraft}
            editingId={page.editingId}
            cancelEdit={page.cancelEdit}
            startAtIso={page.startAtIso}
            publishAtIso={page.publishAtIso}
            create={page.create}
            saveEdit={page.saveEdit}
            onSubmit={page.onSubmit}
          />
          {page.upcoming[0] ? (
            <EventNextUpCard event={page.upcoming[0]} />
          ) : null}
        </div>
      </div>
    </DashPage>
  );
}