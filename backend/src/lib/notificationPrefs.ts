import { asObjectId, userCollection } from "./userRef";
import type { NotificationType } from "../models/notification";

export type NotificationPrefs = {
  sound: boolean;
  push: boolean;
  inApp: boolean;
  academic: boolean;
  events: boolean;
  admin: boolean;
  routine: boolean;
  dues: boolean;
  chat: boolean;
};

export const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = {
  sound: true,
  push: true,
  inApp: true,
  academic: true,
  events: true,
  admin: true,
  routine: true,
  dues: true,
  chat: true,
};

/** Categories that must still deliver even if a preference is off. */
const MANDATORY: NotificationType[] = ["alert", "system"];

export function mergePrefs(raw: unknown): NotificationPrefs {
  const base = { ...DEFAULT_NOTIFICATION_PREFS };
  if (!raw || typeof raw !== "object") return base;
  const src = raw as Record<string, unknown>;
  for (const key of Object.keys(base) as (keyof NotificationPrefs)[]) {
    if (typeof src[key] === "boolean") base[key] = src[key] as boolean;
  }
  return base;
}

export async function loadPrefs(userId: string): Promise<NotificationPrefs> {
  const oid = asObjectId(userId);
  if (!oid) return DEFAULT_NOTIFICATION_PREFS;
  const user = await userCollection().findOne(
    { _id: oid },
    { projection: { notificationPrefs: 1 } },
  );
  return mergePrefs(user?.notificationPrefs);
}

export function categoryAllowed(
  prefs: NotificationPrefs,
  type: NotificationType,
): boolean {
  if (MANDATORY.includes(type)) return true;
  if (type === "broadcast" || type === "admin") return prefs.admin;
  if (type === "academic") return prefs.academic;
  if (type === "event" || type === "event_reminder") return prefs.events;
  if (type === "dues") return prefs.dues;
  if (type === "chat") return prefs.chat;
  if (type === "learning" || type === "assignment" || type === "quiz") {
    return prefs.academic;
  }
  if (type === "election") return prefs.admin;
  return prefs.routine;
}

/** Lock-screen safe body — never leak dues/chat/personal detail. */
export function safePushBody(
  type: NotificationType,
  title: string,
  message: string,
): { title: string; body: string } {
  if (type === "dues" || type === "chat") {
    return {
      title: "LAPS",
      body: "You have a new update in LAPS. Open the app to view it.",
    };
  }
  const body =
    message.length > 120 ? `${message.slice(0, 117).trim()}…` : message;
  return { title: title.slice(0, 80), body };
}
