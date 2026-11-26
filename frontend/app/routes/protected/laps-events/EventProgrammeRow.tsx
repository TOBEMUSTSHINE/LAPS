import { type CSSProperties } from "react";
import { Clock3, MapPin, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatEventWhen } from "@/components/laps/format";
import { StatusPill } from "@/components/dashboard/shell";
import type { AssociationEvent } from "@/types";
import { cn } from "@/lib/utils";
import { statusTone } from "./helpers";
import type { ProgrammeLayout } from "./programme-layout-types";
import type { LapsEventsPage } from "./useLapsEventsPage";

type Props = {
  event: AssociationEvent;
  index: number;
  layout?: ProgrammeLayout;
  editingId: string | null;
  beginEdit: LapsEventsPage["beginEdit"];
  setStatus: LapsEventsPage["setStatus"];
  setDeleteId: LapsEventsPage["setDeleteId"];
  remove: LapsEventsPage["remove"];
};

function ActionsMenu({
  event,
  editingId,
  beginEdit,
  setStatus,
  setDeleteId,
  remove,
}: Omit<Props, "index" | "layout">) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          size="icon"
          variant={editingId === event._id ? "default" : "outline"}
          className="size-9 shrink-0 rounded-full"
          aria-label={`Actions for ${event.title}`}
        >
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 rounded-2xl">
        <DropdownMenuItem onClick={() => beginEdit(event)}>
          <Pencil className="size-4" />
          Edit
        </DropdownMenuItem>
        {event.status !== "published" ? (
          <DropdownMenuItem
            disabled={setStatus.isPending}
            onClick={() =>
              setStatus.mutate({ id: event._id, status: "published" })
            }
          >
            Publish
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem
            disabled={setStatus.isPending}
            onClick={() =>
              setStatus.mutate({ id: event._id, status: "draft" })
            }
          >
            Unpublish
          </DropdownMenuItem>
        )}
        {event.status !== "cancelled" ? (
          <DropdownMenuItem
            disabled={setStatus.isPending}
            onClick={() =>
              setStatus.mutate({ id: event._id, status: "cancelled" })
            }
          >
            Cancel event
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-destructive focus:text-destructive"
          disabled={remove.isPending}
          onClick={() => setDeleteId(event._id)}
        >
          <Trash2 className="size-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function EventProgrammeRow({
  event,
  index,
  layout = "cards",
  editingId,
  beginEdit,
  setStatus,
  setDeleteId,
  remove,
}: Props) {
  const when = new Date(event.startAt);
  const dayNum = Number.isNaN(when.getTime()) ? "—" : when.getDate();
  const month = Number.isNaN(when.getTime())
    ? ""
    : when.toLocaleDateString(undefined, { month: "short" });
  const delayStyle = {
    ["--dash-delay" as string]: `${160 + index * 40}ms`,
  } as CSSProperties;

  const actions = (
    <ActionsMenu
      event={event}
      editingId={editingId}
      beginEdit={beginEdit}
      setStatus={setStatus}
      setDeleteId={setDeleteId}
      remove={remove}
    />
  );

  if (layout === "compact") {
    return (
      <div
        className="dash-row-item flex min-w-0 items-center gap-3 rounded-[18px] bg-muted/40 px-3 py-2.5 transition hover:bg-muted/70 dark:bg-white/5 dark:hover:bg-white/10"
        style={delayStyle}
      >
        <div className="flex size-10 shrink-0 flex-col items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <span className="text-[8px] font-semibold uppercase leading-none text-white/70">
            {month}
          </span>
          <span className="text-sm font-semibold tabular-nums leading-none">
            {dayNum}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-sm font-semibold">{event.title}</p>
            <StatusPill tone={statusTone(event.status)}>{event.status}</StatusPill>
          </div>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {formatEventWhen(event.startAt)} · {event.venue || "Venue TBA"}
          </p>
        </div>
        {actions}
      </div>
    );
  }

  if (layout === "grid") {
    return (
      <div
        className="dash-row-item group flex h-full min-w-0 flex-col overflow-hidden rounded-[22px] border border-black/4 bg-muted/40 transition hover:bg-muted/70 dark:border-white/10 dark:bg-white/5"
        style={delayStyle}
      >
        <div className="relative h-32 w-full overflow-hidden bg-[#E8EEF7] dark:bg-[#0b1a36] sm:h-36">
          {event.coverUrl ? (
            <img
              src={event.coverUrl}
              alt=""
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex size-full items-center justify-center">
              <div className="flex size-14 flex-col items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
                <span className="text-[10px] font-semibold uppercase tracking-wide text-white/70">
                  {month}
                </span>
                <span className="text-xl font-semibold tabular-nums leading-none">
                  {dayNum}
                </span>
              </div>
            </div>
          )}
          <div className="absolute top-3 right-3">{actions}</div>
          <div className="absolute bottom-3 left-3">
            <StatusPill tone={statusTone(event.status)}>{event.status}</StatusPill>
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-2 p-3.5">
          <p className="line-clamp-2 text-sm font-semibold leading-snug">
            {event.title}
          </p>
          <p className="mt-auto space-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock3 className="size-3 shrink-0" />
              {formatEventWhen(event.startAt)}
            </span>
            <span className="flex min-w-0 items-center gap-1">
              <MapPin className="size-3 shrink-0" />
              <span className="truncate">{event.venue || "Venue TBA"}</span>
            </span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="dash-row-item group overflow-hidden rounded-[22px] border border-black/4 bg-muted/40 transition hover:bg-muted/70 dark:border-white/10 dark:bg-white/5"
      style={delayStyle}
    >
      {event.coverUrl ? (
        <div className="relative h-36 w-full overflow-hidden sm:h-40">
          <img
            src={event.coverUrl}
            alt=""
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/55 via-black/10 to-transparent" />
          <div className="absolute bottom-3 left-3 flex size-12 flex-col items-center justify-center rounded-xl bg-white/95 text-foreground shadow-sm">
            <span className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
              {month}
            </span>
            <span className="text-lg font-semibold tabular-nums leading-none">
              {dayNum}
            </span>
          </div>
          <div className="absolute top-3 right-3">
            <StatusPill tone={statusTone(event.status)}>{event.status}</StatusPill>
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 items-start gap-3 p-3.5">
        {!event.coverUrl ? (
          <div className="flex size-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm sm:size-14">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-white/70">
              {month}
            </span>
            <span className="text-lg font-semibold tabular-nums leading-none sm:text-xl">
              {dayNum}
            </span>
          </div>
        ) : null}

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-sm font-semibold">{event.title}</p>
                {!event.coverUrl ? (
                  <StatusPill tone={statusTone(event.status)}>
                    {event.status}
                  </StatusPill>
                ) : null}
              </div>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Clock3 className="size-3" />
                  {formatEventWhen(event.startAt)}
                </span>
                <span className="inline-flex min-w-0 items-center gap-1">
                  <MapPin className="size-3 shrink-0" />
                  <span className="truncate">{event.venue || "Venue TBA"}</span>
                </span>
              </p>
              {event.status === "scheduled" && event.publishAt ? (
                <p className="mt-1 text-xs font-medium text-primary">
                  Auto-publishes {formatEventWhen(event.publishAt)}
                </p>
              ) : null}
              {event.description ? (
                <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">
                  {event.description}
                </p>
              ) : null}
            </div>
            {actions}
          </div>
        </div>
      </div>
    </div>
  );
}
