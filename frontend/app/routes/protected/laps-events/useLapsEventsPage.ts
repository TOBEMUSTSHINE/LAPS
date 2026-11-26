import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createEvent, deleteEvent, listEvents, updateEvent } from "@/lib/api";
import {
  EVENT_DESCRIPTION_MAX_WORDS,
  queryError,
  wordCount,
} from "@/components/laps/format";
import type { AssociationEvent } from "@/types";
import type { StatusFilter } from "./types";
import {
  calendarDaySignal,
  draftFromEvent,
  emptyDraft,
  sameDay,
  startOfDay,
  toIsoFromParts,
} from "./helpers";
import type { EventDraft } from "./types";

export function useLapsEventsPage() {
  const client = useQueryClient();
  const formRef = useRef<HTMLDivElement>(null);
  const events = useQuery({
    queryKey: ["events", "manage"],
    queryFn: () => listEvents(false),
    refetchInterval: 30_000,
  });

  const [draft, setDraft] = useState<EventDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const startAtIso = useMemo(
    () =>
      toIsoFromParts(draft.date, draft.hour, draft.minute, draft.meridiem),
    [draft.date, draft.hour, draft.minute, draft.meridiem],
  );

  const publishAtIso = useMemo(
    () =>
      toIsoFromParts(
        draft.publishDate,
        draft.publishHour,
        draft.publishMinute,
        draft.publishMeridiem,
      ),
    [
      draft.publishDate,
      draft.publishHour,
      draft.publishMinute,
      draft.publishMeridiem,
    ],
  );

  const allEvents = events.data ?? [];
  const now = useMemo(() => new Date(), []);

  const published = allEvents.filter((event) => event.status === "published");
  const scheduled = allEvents.filter((event) => event.status === "scheduled");
  const drafts = allEvents.filter((event) => event.status === "draft");
  const cancelled = allEvents.filter((event) => event.status === "cancelled");
  const upcoming = allEvents.filter((event) => {
    const when = new Date(event.startAt);
    return (
      !Number.isNaN(when.getTime()) &&
      when >= now &&
      event.status === "published"
    );
  });

  const calendarDays = useMemo(() => {
    const anchor = startOfDay(now);
    const startWeekday = (anchor.getDay() + 6) % 7;
    const gridStart = new Date(anchor);
    gridStart.setDate(anchor.getDate() - startWeekday);

    return Array.from({ length: 35 }, (_, index) => {
      const day = new Date(gridStart);
      day.setDate(gridStart.getDate() + index);
      const key = day.toDateString();
      const dayEvents = allEvents.filter((event) => {
        const when = new Date(event.startAt);
        return !Number.isNaN(when.getTime()) && sameDay(when, day);
      });
      return {
        key,
        date: day,
        label: day.getDate(),
        inMonth:
          day.getMonth() === anchor.getMonth() &&
          day.getFullYear() === anchor.getFullYear(),
        isToday: sameDay(day, now),
        count: dayEvents.length,
        events: dayEvents,
        signal: calendarDaySignal(dayEvents, now),
      };
    });
  }, [allEvents, now]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return allEvents
      .filter((event) => (filter === "all" ? true : event.status === filter))
      .filter((event) => {
        if (!selectedDay) return true;
        const when = new Date(event.startAt);
        return !Number.isNaN(when.getTime()) && when.toDateString() === selectedDay;
      })
      .filter((event) => {
        if (!query) return true;
        return (
          event.title.toLowerCase().includes(query) ||
          (event.venue || "").toLowerCase().includes(query) ||
          (event.description || "").toLowerCase().includes(query)
        );
      })
      .sort(
        (a, b) =>
          new Date(a.startAt).getTime() - new Date(b.startAt).getTime(),
      );
  }, [allEvents, filter, search, selectedDay]);

  const refresh = () => client.invalidateQueries({ queryKey: ["events"] });

  const payload = () => ({
    title: draft.title.trim(),
    description: draft.description.trim(),
    venue: draft.venue.trim(),
    startAt: startAtIso,
    coverUrl: draft.coverUrl,
    status: draft.status as AssociationEvent["status"],
    publishAt:
      draft.status === "scheduled" ? publishAtIso || undefined : null,
  });

  const create = useMutation({
    mutationFn: () => createEvent(payload()),
    onSuccess: () => {
      toast.success("Event saved");
      setDraft(emptyDraft);
      setEditingId(null);
      refresh();
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const saveEdit = useMutation({
    mutationFn: () => {
      if (!editingId) throw new Error("Nothing to edit");
      return updateEvent(editingId, payload());
    },
    onSuccess: () => {
      toast.success("Event updated");
      setDraft(emptyDraft);
      setEditingId(null);
      refresh();
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const remove = useMutation({
    mutationFn: deleteEvent,
    onSuccess: (_data, id) => {
      toast.success("Event deleted");
      setDeleteId(null);
      if (editingId === id) {
        setDraft(emptyDraft);
        setEditingId(null);
      }
      refresh();
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const setStatus = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: AssociationEvent["status"];
    }) => updateEvent(id, { status }),
    onSuccess: () => {
      toast.success("Status updated");
      refresh();
    },
    onError: (error) => toast.error(queryError(error)),
  });

  const validateDraft = (forEdit: boolean) => {
    if (!draft.title.trim()) {
      toast.error("Add an event title");
      return false;
    }
    if (wordCount(draft.description) > EVENT_DESCRIPTION_MAX_WORDS) {
      toast.error(
        `Description must be ${EVENT_DESCRIPTION_MAX_WORDS} words or fewer`,
      );
      return false;
    }
    if (!draft.coverUrl) {
      toast.error("Upload an event banner");
      return false;
    }
    if (!draft.date) {
      toast.error("Pick a start date");
      return false;
    }
    if (!startAtIso) {
      toast.error("Start date/time is invalid");
      return false;
    }
    if (!forEdit && new Date(startAtIso).getTime() <= Date.now()) {
      toast.error("Start time must be in the future");
      return false;
    }
    if (forEdit) {
      const original = (events.data ?? []).find((item) => item._id === editingId);
      const unchanged =
        original &&
        new Date(original.startAt).getTime() === new Date(startAtIso).getTime();
      if (!unchanged && new Date(startAtIso).getTime() <= Date.now()) {
        toast.error("Start time must be in the future");
        return false;
      }
    }
    if (draft.status === "scheduled") {
      if (!draft.publishDate || !publishAtIso) {
        toast.error("Pick when this event should publish");
        return false;
      }
      if (new Date(publishAtIso).getTime() <= Date.now()) {
        toast.error("Publish time must be in the future");
        return false;
      }
      if (new Date(publishAtIso).getTime() >= new Date(startAtIso).getTime()) {
        toast.error("Publish time must be before the event start");
        return false;
      }
    }
    return true;
  };

  const onSubmit = () => {
    if (editingId) {
      if (!validateDraft(true)) return;
      saveEdit.mutate();
      return;
    }
    if (!validateDraft(false)) return;
    create.mutate();
  };

  const beginEdit = (event: AssociationEvent) => {
    setEditingId(event._id);
    setDraft(draftFromEvent(event));
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDraft(emptyDraft);
  };

  const focusComposer = () => {
    setEditingId(null);
    setDraft(emptyDraft);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const monthLabel = now.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  const deleteTarget = allEvents.find((event) => event._id === deleteId);

  return {
    formRef,
    events,
    draft,
    setDraft,
    editingId,
    deleteId,
    setDeleteId,
    filter,
    setFilter,
    search,
    setSearch,
    selectedDay,
    setSelectedDay,
    startAtIso,
    publishAtIso,
    allEvents,
    published,
    scheduled,
    drafts,
    cancelled,
    upcoming,
    calendarDays,
    filtered,
    create,
    saveEdit,
    remove,
    setStatus,
    onSubmit,
    beginEdit,
    cancelEdit,
    focusComposer,
    monthLabel,
    deleteTarget,
  };
}

export type LapsEventsPage = ReturnType<typeof useLapsEventsPage>;