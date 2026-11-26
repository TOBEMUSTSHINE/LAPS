import mongoose from "mongoose";
import { getIO } from "./socket";
import Notification, {
  type NotificationPriority,
  type NotificationType,
} from "../models/notification";
import {
  categoryAllowed,
  loadPrefs,
  mergePrefs,
  safePushBody,
  type NotificationPrefs,
} from "./notificationPrefs";
import { sendWebPushToUsers } from "./webPush";

export type { NotificationType };

export type NotifySound =
  | "default"
  | "event"
  | "event_reminder"
  | "broadcast";

export type NotifyOptions = {
  link?: string;
  type?: NotificationType;
  priority?: NotificationPriority;
  broadcastId?: string;
  audienceLabel?: string;
  /** Skip preference checks (security / mandatory). */
  force?: boolean;
};

const soundForType = (type: NotificationType): NotifySound => {
  if (type === "event_reminder") return "event_reminder";
  if (type === "event") return "event";
  if (type === "broadcast" || type === "alert" || type === "admin") {
    return "broadcast";
  }
  return "default";
};

const priorityForType = (
  type: NotificationType,
  override?: NotificationPriority,
): NotificationPriority => {
  if (override) return override;
  if (type === "broadcast" || type === "alert") return "critical";
  if (type === "event_reminder" || type === "dues") return "high";
  if (type === "event" || type === "academic" || type === "admin") {
    return "high";
  }
  if (type === "learning" || type === "quiz" || type === "assignment") {
    return "normal";
  }
  return "normal";
};

async function deliverRealtimeAndPush(
  userId: string,
  doc: {
    _id: unknown;
    title: string;
    message: string;
    type: NotificationType;
    priority: NotificationPriority;
    link?: string;
    broadcastId?: string;
    audienceLabel?: string;
    pushBody?: string;
  },
  prefsSound: boolean,
  prefsPush: boolean,
) {
  const sound = soundForType(doc.type);
  try {
    getIO().emit(`new_notification_${userId}`, {
      id: String(doc._id),
      type: doc.type,
      sound: prefsSound ? sound : "silent",
      title: doc.title,
      message: doc.message,
      link: doc.link,
      priority: doc.priority,
      broadcastId: doc.broadcastId,
      audienceLabel: doc.audienceLabel,
    });
  } catch (error) {
    console.error("Socket notify failed:", error);
  }

  if (!prefsPush) return;

  const preview = safePushBody(
    doc.type,
    doc.title,
    doc.pushBody || doc.message,
  );
  const frontend = (process.env.FRONTEND_URL || "http://localhost:5173").replace(
    /\/$/,
    "",
  );
  const path = doc.link?.startsWith("/") ? doc.link : "/app/notifications";
  await sendWebPushToUsers([userId], {
    title: preview.title,
    body: preview.body,
    url: `${frontend}${path}`,
    tag: doc.broadcastId || String(doc._id),
    type: doc.type,
    priority: doc.priority,
    notificationId: String(doc._id),
  });
}

export const notifyUser = async (
  userId: string,
  title: string,
  message: string,
  link?: string,
  type: NotificationType = "system",
  options: NotifyOptions = {},
) => {
  if (!userId) return null;
  const resolvedType = options.type || type;
  const prefs = await loadPrefs(userId);
  if (!options.force && !categoryAllowed(prefs, resolvedType)) {
    return null;
  }
  if (!prefs.inApp && !options.force) {
    // Still allow mandatory; categoryAllowed already passed mandatory types.
  }

  const priority = priorityForType(resolvedType, options.priority);
  const doc = await Notification.create({
    user: userId,
    title,
    message,
    type: resolvedType,
    priority,
    link: options.link ?? link,
    broadcastId: options.broadcastId,
    audienceLabel: options.audienceLabel,
    pushBody: message,
  });

  await deliverRealtimeAndPush(
    userId,
    {
      _id: doc._id,
      title: doc.title,
      message: doc.message,
      type: resolvedType,
      priority,
      link: doc.link,
      broadcastId: doc.broadcastId,
      audienceLabel: doc.audienceLabel,
      pushBody: doc.pushBody,
    },
    prefs.sound,
    prefs.push,
  );

  return doc;
};

export const notifyMany = async (
  userIds: string[],
  title: string,
  message: string,
  link?: string,
  type: NotificationType = "system",
  options: NotifyOptions = {},
) => {
  const ids = [...new Set(userIds.filter(Boolean))];
  if (!ids.length) return 0;

  const resolvedType = options.type || type;
  const priority = priorityForType(resolvedType, options.priority);
  const broadcastId =
    options.broadcastId ||
    (resolvedType === "broadcast"
      ? new mongoose.Types.ObjectId().toString()
      : undefined);

  const oids = ids
    .map((id) => {
      try {
        return new mongoose.Types.ObjectId(id);
      } catch {
        return null;
      }
    })
    .filter(Boolean) as mongoose.Types.ObjectId[];
  const users = await mongoose.connection
    .collection("user")
    .find({ _id: { $in: oids } }, { projection: { notificationPrefs: 1 } })
    .toArray();
  const prefsMap = new Map<string, NotificationPrefs>();
  for (const u of users) {
    prefsMap.set(String(u._id), mergePrefs(u.notificationPrefs));
  }
  for (const id of ids) {
    if (!prefsMap.has(id)) prefsMap.set(id, mergePrefs(null));
  }

  const eligible = ids.filter((id) => {
    const prefs = prefsMap.get(id)!;
    return options.force || categoryAllowed(prefs, resolvedType);
  });
  if (!eligible.length) return 0;

  const docs = await Notification.insertMany(
    eligible.map((user) => ({
      user,
      title,
      message,
      type: resolvedType,
      priority,
      link: options.link ?? link,
      broadcastId,
      audienceLabel: options.audienceLabel,
      pushBody: message,
    })),
  );

  // Socket fan-out first (fast), then one web-push batch.
  try {
    const io = getIO();
    for (const doc of docs) {
      const userId = String(doc.user);
      const prefs = prefsMap.get(userId)!;
      const sound = soundForType(resolvedType);
      io.emit(`new_notification_${userId}`, {
        id: String(doc._id),
        type: resolvedType,
        sound: prefs.sound ? sound : "silent",
        title: doc.title,
        message: doc.message,
        link: doc.link,
        priority,
        broadcastId: doc.broadcastId,
        audienceLabel: doc.audienceLabel,
      });
    }
  } catch (error) {
    console.error("Socket notify failed:", error);
  }

  const pushTargets = eligible.filter((id) => prefsMap.get(id)?.push);
  if (pushTargets.length) {
    const preview = safePushBody(resolvedType, title, message);
    const frontend = (
      process.env.FRONTEND_URL || "http://localhost:5173"
    ).replace(/\/$/, "");
    const path = (options.link ?? link)?.startsWith("/")
      ? (options.link ?? link)!
      : "/app/notifications";
    await sendWebPushToUsers(pushTargets, {
      title: preview.title,
      body: preview.body,
      url: `${frontend}${path}`,
      tag: broadcastId || `blast-${Date.now()}`,
      type: resolvedType,
      priority,
    });
  }

  return eligible.length;
};

/** Notify every student account (role = student). */
export const notifyAllStudents = async (
  title: string,
  message: string,
  link?: string,
  type: NotificationType = "event",
  options: NotifyOptions = {},
) => {
  const people = await mongoose.connection
    .collection("user")
    .find({ role: "student" }, { projection: { _id: 1 } })
    .limit(10_000)
    .toArray();
  return notifyMany(
    people.map((person) => String(person._id)),
    title,
    message,
    link,
    type,
    options,
  );
};

/** Students at a given academic level (or all if level omitted / "all"). */
export const notifyStudentsByLevel = async (
  academicLevel: string | undefined,
  title: string,
  message: string,
  link?: string,
  options: NotifyOptions = {},
) => {
  const filter: Record<string, unknown> = { role: "student" };
  if (academicLevel && academicLevel !== "all") {
    filter.academicLevel = academicLevel;
  }
  const people = await mongoose.connection
    .collection("user")
    .find(filter, { projection: { _id: 1 } })
    .limit(10_000)
    .toArray();
  const audienceLabel =
    academicLevel && academicLevel !== "all"
      ? academicLevel
      : "All students";
  return notifyMany(
    people.map((person) => String(person._id)),
    title,
    message,
    link,
    "broadcast",
    {
      ...options,
      type: "broadcast",
      priority: options.priority || "critical",
      audienceLabel,
      force: true,
    },
  );
};

/** Notify admin + superadmin accounts. */
export const notifyAllAdmins = async (
  title: string,
  message: string,
  link?: string,
  type: NotificationType = "alert",
) => {
  const people = await mongoose.connection
    .collection("user")
    .find(
      { role: { $in: ["admin", "superadmin"] } },
      { projection: { _id: 1 } },
    )
    .limit(500)
    .toArray();
  return notifyMany(
    people.map((person) => String(person._id)),
    title,
    message,
    link,
    type,
  );
};
