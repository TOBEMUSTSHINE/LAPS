import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatEventWhen } from "@/components/laps/format";
import { fieldClass } from "./constants";
import { MeridiemTimePicker } from "./MeridiemTimePicker";
import type { EventDraft } from "./types";
import type { LapsEventsPage } from "./useLapsEventsPage";

type Props = Pick<LapsEventsPage, "draft" | "setDraft" | "publishAtIso">;

export function EventScheduledPublishSection({
  draft,
  setDraft,
  publishAtIso,
}: Props) {
  if (draft.status !== "scheduled") return null;

  return (
    <div className="space-y-3 rounded-2xl border border-primary/15 bg-primary/4 p-4 dark:bg-primary/10">
      <div>
        <p className="text-sm font-semibold">Auto-publish at</p>
        <p className="text-xs text-muted-foreground">
          Stays hidden until this time, then goes live and notifies students.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="publish-date" className="text-sm font-medium">
            Publish date
          </Label>
          <Input
            id="publish-date"
            type="date"
            value={draft.publishDate}
            className={fieldClass}
            onChange={(event) =>
              setDraft((current: EventDraft) => ({
                ...current,
                publishDate: event.target.value,
              }))
            }
          />
        </div>
        <MeridiemTimePicker
          label="Publish time"
          value={{
            hour: draft.publishHour,
            minute: draft.publishMinute,
            meridiem: draft.publishMeridiem,
          }}
          onChange={(patch) =>
            setDraft((current: EventDraft) => ({ ...current, ...patch }))
          }
          hourAriaLabel="Publish hour"
          minuteAriaLabel="Publish minute"
          footer={
            draft.publishDate && publishAtIso ? (
              <p className="text-xs text-muted-foreground">
                Goes live {formatEventWhen(publishAtIso)}
              </p>
            ) : null
          }
        />
      </div>
    </div>
  );
}