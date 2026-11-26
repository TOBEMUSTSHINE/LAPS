import { Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  EVENT_DESCRIPTION_MAX_WORDS,
  formatEventWhen,
  wordCount,
} from "@/components/laps/format";
import { DashCard } from "@/components/dashboard/shell";
import { cn } from "@/lib/utils";
import { areaClass, fieldClass, selectClass } from "./constants";
import { EventBannerField } from "./EventBannerField";
import { EventScheduledPublishSection } from "./EventScheduledPublishSection";
import { MeridiemTimePicker } from "./MeridiemTimePicker";
import type { EventDraft } from "./types";
import type { LapsEventsPage } from "./useLapsEventsPage";

type Props = Pick<
  LapsEventsPage,
  | "draft"
  | "setDraft"
  | "editingId"
  | "cancelEdit"
  | "startAtIso"
  | "publishAtIso"
  | "create"
  | "saveEdit"
  | "onSubmit"
>;

export function EventComposerCard({
  draft,
  setDraft,
  editingId,
  cancelEdit,
  startAtIso,
  publishAtIso,
  create,
  saveEdit,
  onSubmit,
}: Props) {
  return (
    <DashCard
      delay={120}
      className="min-w-0 space-y-4 rounded-3xl! xl:sticky xl:top-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              {editingId ? (
                <Pencil className="size-4" />
              ) : (
                <Plus className="size-4" />
              )}
            </span>
            <h2 className="text-base font-semibold">
              {editingId ? "Edit event" : "Create event"}
            </h2>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {editingId
              ? "Update the banner, schedule, venue, or copy, then save."
              : "Publish workshops, congress days, clinics, and socials for the association calendar."}
          </p>
        </div>
        {editingId ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={cancelEdit}
          >
            Cancel edit
          </Button>
        ) : null}
      </div>

      <div className="grid gap-4">
        <EventBannerField draft={draft} setDraft={setDraft} />

        <div className="space-y-2">
          <Label htmlFor="event-title" className="text-sm font-medium">
            Title
          </Label>
          <Input
            id="event-title"
            value={draft.title}
            placeholder="e.g. Clinical skills workshop"
            className={fieldClass}
            onChange={(event) =>
              setDraft((current: EventDraft) => ({
                ...current,
                title: event.target.value,
              }))
            }
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="event-venue" className="text-sm font-medium">
              Venue
            </Label>
            <Input
              id="event-venue"
              value={draft.venue}
              placeholder="e.g. Faculty auditorium"
              className={fieldClass}
              onChange={(event) =>
                setDraft((current: EventDraft) => ({
                  ...current,
                  venue: event.target.value,
                }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium">Status</Label>
            <Select
              value={draft.status}
              onValueChange={(status) =>
                setDraft((current: EventDraft) => ({ ...current, status }))
              }
            >
              <SelectTrigger className={selectClass}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="published">Published now</SelectItem>
                <SelectItem value="scheduled">
                  Scheduled (auto-publish)
                </SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <EventScheduledPublishSection
          draft={draft}
          setDraft={setDraft}
          publishAtIso={publishAtIso}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="event-date" className="text-sm font-medium">
              Start date
            </Label>
            <Input
              id="event-date"
              type="date"
              value={draft.date}
              className={fieldClass}
              onChange={(event) =>
                setDraft((current: EventDraft) => ({
                  ...current,
                  date: event.target.value,
                }))
              }
            />
          </div>
          <MeridiemTimePicker
            label="Start time"
            value={{
              hour: draft.hour,
              minute: draft.minute,
              meridiem: draft.meridiem,
            }}
            onChange={(patch) =>
              setDraft((current: EventDraft) => ({ ...current, ...patch }))
            }
            hourAriaLabel="Hour"
            minuteAriaLabel="Minute"
            footer={
              <p className="text-xs text-muted-foreground">
                {draft.hour}:{draft.minute} {draft.meridiem}
              </p>
            }
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Label
              htmlFor="event-description"
              className="text-sm font-medium"
            >
              Description
            </Label>
            <span
              className={cn(
                "text-xs tabular-nums",
                wordCount(draft.description) > EVENT_DESCRIPTION_MAX_WORDS
                  ? "font-semibold text-destructive"
                  : "text-muted-foreground",
              )}
            >
              {wordCount(draft.description)}/{EVENT_DESCRIPTION_MAX_WORDS} words
            </span>
          </div>
          <Textarea
            id="event-description"
            value={draft.description}
            placeholder="What should members know? (max 400 words)"
            className={areaClass}
            onChange={(event) =>
              setDraft((current: EventDraft) => ({
                ...current,
                description: event.target.value,
              }))
            }
          />
        </div>
      </div>

      {draft.date || draft.coverUrl ? (
        <div className="overflow-hidden rounded-2xl border border-black/5 bg-muted/40 dark:border-white/10 dark:bg-white/5">
          {draft.coverUrl ? (
            <img
              src={draft.coverUrl}
              alt=""
              className="h-28 w-full object-cover"
            />
          ) : null}
          <div className="px-4 py-3 text-xs">
            <p className="font-semibold text-foreground">
              Preview · {draft.title.trim() || "Untitled event"}
            </p>
            <p className="mt-1 text-muted-foreground">
              {draft.date
                ? formatEventWhen(startAtIso || undefined)
                : "Pick a start date"}
              {draft.venue.trim() ? ` · ${draft.venue.trim()}` : ""} ·{" "}
              {draft.status}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Auto-removes when the start time elapses.
            </p>
          </div>
        </div>
      ) : null}

      <Button
        className="h-12 w-full rounded-full text-sm font-semibold"
        disabled={create.isPending || saveEdit.isPending}
        onClick={onSubmit}
      >
        {editingId ? <Pencil className="size-4" /> : <Plus className="size-4" />}
        {create.isPending || saveEdit.isPending
          ? "Saving…"
          : editingId
            ? "Save changes"
            : "Create event"}
      </Button>
    </DashCard>
  );
}