import type { Request, Response } from "express";
import Event from "../models/event";
import { asObjectId, routeParam } from "../lib/userRef";
import { notifyAllStudents } from "../lib/notify";

const EVENT_DESCRIPTION_MAX_WORDS = 400;

type EventStatus = "draft" | "scheduled" | "published" | "cancelled";

const wordCount = (text?: string | null) => {
  if (!text?.trim()) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
};

const assertDescriptionLimit = (description: unknown) => {
  if (description === undefined || description === null) return null;
  if (typeof description !== "string") {
    return "Description must be text";
  }
  if (wordCount(description) > EVENT_DESCRIPTION_MAX_WORDS) {
    return `Description must be ${EVENT_DESCRIPTION_MAX_WORDS} words or fewer`;
  }
  return null;
};

const parseStatus = (value: unknown): EventStatus => {
  if (value === "draft" || value === "scheduled" || value === "cancelled") {
    return value;
  }
  return "published";
};

const formatEventLabel = (startAt: Date) => {
  const day = startAt.getDate();
  const mod100 = day % 100;
  let ordinal = `${day}th`;
  if (!(mod100 >= 11 && mod100 <= 13)) {
    switch (day % 10) {
      case 1:
        ordinal = `${day}st`;
        break;
      case 2:
        ordinal = `${day}nd`;
        break;
      case 3:
        ordinal = `${day}rd`;
        break;
    }
  }
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  let hours = startAt.getHours();
  const minutes = String(startAt.getMinutes()).padStart(2, "0");
  const meridiem = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${ordinal} ${months[startAt.getMonth()]} ${startAt.getFullYear()}, ${hours}:${minutes} ${meridiem}`;
};

const notifyEventPublished = async (event: {
  _id: unknown;
  title: string;
  startAt: Date;
  venue?: string | null;
}) => {
  const when = formatEventLabel(new Date(event.startAt));
  const venue = event.venue?.trim() ? ` · ${event.venue.trim()}` : "";
  await notifyAllStudents(
    "New LAPS event",
    `${event.title} — ${when}${venue}`,
    "/app/events",
    "event",
  );
};

const resolvePublishAt = (
  status: EventStatus,
  publishAtRaw: unknown,
  start: Date,
) => {
  if (status !== "scheduled") {
    return { publishAt: null as Date | null, error: null as string | null };
  }
  if (!publishAtRaw) {
    return {
      publishAt: null,
      error: "Schedule a publish date and time for scheduled events",
    };
  }
  const publishAt = new Date(publishAtRaw as string);
  if (Number.isNaN(publishAt.getTime())) {
    return { publishAt: null, error: "Invalid publish time" };
  }
  if (publishAt.getTime() <= Date.now()) {
    return {
      publishAt: null,
      error: "Publish time must be in the future",
    };
  }
  if (publishAt.getTime() >= start.getTime()) {
    return {
      publishAt: null,
      error: "Publish time must be before the event start time",
    };
  }
  return { publishAt, error: null };
};

/** Auto-publish scheduled events whose publishAt has arrived. */
export const publishScheduledEvents = async () => {
  const now = new Date();
  const due = await Event.find({
    status: "scheduled",
    publishAt: { $ne: null, $lte: now },
  }).limit(50);

  for (const event of due) {
    event.status = "published";
    try {
      if (!event.publishedNotifiedAt) {
        await notifyEventPublished(event);
        event.publishedNotifiedAt = new Date();
      }
    } catch (error) {
      console.error("notifyEventPublished (scheduled) error:", error);
    }
    await event.save();
  }

  return due.length;
};

/** Remove programmes whose start time has already passed. */
export const purgeElapsedEvents = async () => {
  const result = await Event.deleteMany({ startAt: { $lt: new Date() } });
  return result.deletedCount ?? 0;
};

/** Send a one-time reminder when an event is within 15 minutes of starting. */
export const sendUpcomingEventReminders = async () => {
  const now = Date.now();
  const horizon = new Date(now + 15 * 60 * 1000);
  const due = await Event.find({
    status: "published",
    reminder15SentAt: null,
    startAt: { $gt: new Date(now), $lte: horizon },
  }).limit(50);

  for (const event of due) {
    const when = formatEventLabel(new Date(event.startAt));
    const venue = event.venue?.trim() ? ` at ${event.venue.trim()}` : "";
    await notifyAllStudents(
      "Event starts in 15 minutes",
      `${event.title} begins at ${when}${venue}. Don’t miss it.`,
      "/app/events",
      "event_reminder",
    );
    event.reminder15SentAt = new Date();
    await event.save();
  }

  return due.length;
};

let purgeTimer: ReturnType<typeof setInterval> | null = null;

/** Poll: auto-publish schedules, purge elapsed, send 15-minute reminders. */
export const startElapsedEventsPurge = (intervalMs = 30_000) => {
  if (purgeTimer) return;
  const run = () => {
    publishScheduledEvents().catch((error) =>
      console.error("publishScheduledEvents error:", error),
    );
    purgeElapsedEvents().catch((error) =>
      console.error("purgeElapsedEvents error:", error),
    );
    sendUpcomingEventReminders().catch((error) =>
      console.error("sendUpcomingEventReminders error:", error),
    );
  };
  run();
  purgeTimer = setInterval(run, intervalMs);
  if (typeof purgeTimer.unref === "function") {
    purgeTimer.unref();
  }
};

export const listEvents = async (req: Request, res: Response) => {
  try {
    await publishScheduledEvents();
    await purgeElapsedEvents();
    const role = (req as any).user?.role as string | undefined;
    const staff = [
      "admin",
      "superadmin",
      "content_editor",
      "editor_in_chief",
    ].includes(role ?? "");
    // Public / students only ever see live published events — never cancelled, draft, or scheduled.
    const filter: Record<string, unknown> = staff
      ? {}
      : { status: "published" };
    if (req.query.upcoming === "true") {
      filter.startAt = { $gte: new Date() };
    }
    const events = await Event.find(filter).sort({ startAt: 1 }).limit(100);
    res.json(events);
  } catch (error) {
    console.error("listEvents error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getEvent = async (req: Request, res: Response) => {
  try {
    await publishScheduledEvents();
    await purgeElapsedEvents();
    const event = await Event.findById(routeParam(req.params.id));
    if (!event) return res.status(404).json({ message: "Event not found" });
    const role = (req as any).user?.role as string | undefined;
    const staff = [
      "admin",
      "superadmin",
      "content_editor",
      "editor_in_chief",
    ].includes(role ?? "");
    if (!staff && event.status !== "published") {
      return res.status(404).json({ message: "Event not found" });
    }
    res.json(event);
  } catch (error) {
    console.error("getEvent error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const createEvent = async (req: Request, res: Response) => {
  try {
    await purgeElapsedEvents();
    const userId = asObjectId((req as any).user?.id);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const {
      title,
      description,
      venue,
      startAt,
      endAt,
      coverUrl,
      status,
      publishAt,
    } = req.body ?? {};
    if (!title || !startAt) {
      return res
        .status(400)
        .json({ message: "Title and start time are required" });
    }
    if (!coverUrl || typeof coverUrl !== "string") {
      return res.status(400).json({ message: "Event banner is required" });
    }
    const descriptionError = assertDescriptionLimit(description);
    if (descriptionError) {
      return res.status(400).json({ message: descriptionError });
    }
    const start = new Date(startAt);
    if (Number.isNaN(start.getTime())) {
      return res.status(400).json({ message: "Invalid start time" });
    }
    if (start.getTime() <= Date.now()) {
      return res
        .status(400)
        .json({ message: "Start time must be in the future" });
    }
    const nextStatus = parseStatus(status);
    const schedule = resolvePublishAt(nextStatus, publishAt, start);
    if (schedule.error) {
      return res.status(400).json({ message: schedule.error });
    }

    const event = await Event.create({
      title,
      description,
      venue,
      startAt: start,
      endAt,
      coverUrl,
      status: nextStatus,
      publishAt: schedule.publishAt,
      cancelledAt: nextStatus === "cancelled" ? new Date() : null,
      createdBy: userId,
    });

    if (nextStatus === "published") {
      try {
        await notifyEventPublished(event);
        event.publishedNotifiedAt = new Date();
        await event.save();
      } catch (error) {
        console.error("notifyEventPublished error:", error);
      }
    }

    res.status(201).json(event);
  } catch (error) {
    console.error("createEvent error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateEvent = async (req: Request, res: Response) => {
  try {
    await purgeElapsedEvents();
    const existing = await Event.findById(routeParam(req.params.id));
    if (!existing) return res.status(404).json({ message: "Event not found" });

    const allowed = [
      "title",
      "description",
      "venue",
      "startAt",
      "endAt",
      "coverUrl",
      "status",
      "publishAt",
    ];
    const patch: Record<string, unknown> = {};
    for (const key of allowed) {
      if (req.body?.[key] !== undefined) patch[key] = req.body[key];
    }
    if (patch.description !== undefined) {
      const descriptionError = assertDescriptionLimit(patch.description);
      if (descriptionError) {
        return res.status(400).json({ message: descriptionError });
      }
    }

    let nextStart = existing.startAt
      ? new Date(existing.startAt)
      : new Date();
    if (patch.startAt !== undefined) {
      const start = new Date(patch.startAt as string);
      if (Number.isNaN(start.getTime())) {
        return res.status(400).json({ message: "Invalid start time" });
      }
      const unchanged =
        existing.startAt &&
        new Date(existing.startAt).getTime() === start.getTime();
      if (!unchanged && start.getTime() <= Date.now()) {
        return res
          .status(400)
          .json({ message: "Start time must be in the future" });
      }
      patch.startAt = start;
      nextStart = start;
      if (!unchanged) {
        patch.reminder15SentAt = null;
      }
    }

    const nextStatus =
      patch.status !== undefined
        ? parseStatus(patch.status)
        : (existing.status as EventStatus);
    patch.status = nextStatus;

    if (nextStatus === "scheduled") {
      const publishRaw =
        patch.publishAt !== undefined ? patch.publishAt : existing.publishAt;
      const schedule = resolvePublishAt(nextStatus, publishRaw, nextStart);
      if (schedule.error) {
        return res.status(400).json({ message: schedule.error });
      }
      patch.publishAt = schedule.publishAt;
    } else if (patch.status !== undefined) {
      patch.publishAt = null;
    }

    const wasPublished = existing.status === "published";
    const wasCancelled = existing.status === "cancelled";
    if (nextStatus === "cancelled" && !wasCancelled) {
      patch.cancelledAt = new Date();
    } else if (nextStatus !== "cancelled") {
      patch.cancelledAt = null;
    }
    Object.assign(existing, patch);
    await existing.save();

    const becamePublished =
      !wasPublished &&
      existing.status === "published" &&
      !existing.publishedNotifiedAt;
    const firstPublishNotify =
      existing.status === "published" && !existing.publishedNotifiedAt;

    if (becamePublished || firstPublishNotify) {
      try {
        await notifyEventPublished(existing);
        existing.publishedNotifiedAt = new Date();
        await existing.save();
      } catch (error) {
        console.error("notifyEventPublished error:", error);
      }
    }

    res.json(existing);
  } catch (error) {
    console.error("updateEvent error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteEvent = async (req: Request, res: Response) => {
  try {
    const event = await Event.findByIdAndDelete(routeParam(req.params.id));
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json({ message: "Event deleted" });
  } catch (error) {
    console.error("deleteEvent error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
