import PushSubscription from "../models/pushSubscription";

// web-push is CJS; Bun's ESM default import fails — use require.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const webpush = require("web-push") as {
  setVapidDetails: (subject: string, publicKey: string, privateKey: string) => void;
  sendNotification: (
    subscription: {
      endpoint: string;
      keys: { p256dh: string; auth: string };
    },
    payload: string,
    options?: { TTL?: number; urgency?: string },
  ) => Promise<unknown>;
};

const publicKey = process.env.VAPID_PUBLIC_KEY || "";
const privateKey = process.env.VAPID_PRIVATE_KEY || "";
const subject = process.env.VAPID_SUBJECT || "mailto:admin@laps.local";

let configured = false;

export function isWebPushConfigured() {
  return Boolean(publicKey && privateKey);
}

export function getVapidPublicKey() {
  return publicKey;
}

function ensureConfigured() {
  if (configured) return isWebPushConfigured();
  if (!isWebPushConfigured()) return false;
  webpush.setVapidDetails(subject, publicKey, privateKey);
  configured = true;
  return true;
}

export type PushPayload = {
  title: string;
  body: string;
  url?: string;
  tag?: string;
  icon?: string;
  badge?: string;
  type?: string;
  priority?: string;
  notificationId?: string;
};

/** Send a Web Push to every stored subscription for these users. */
export async function sendWebPushToUsers(
  userIds: string[],
  payload: PushPayload,
) {
  if (!ensureConfigured()) return { sent: 0, failed: 0 };
  const ids = [...new Set(userIds.filter(Boolean))];
  if (!ids.length) return { sent: 0, failed: 0 };

  const subs = await PushSubscription.find({
    user: { $in: ids },
  }).lean();

  let sent = 0;
  let failed = 0;
  const stale: string[] = [];
  const body = JSON.stringify({
    ...payload,
    icon: payload.icon || "/favicon.png",
    badge: payload.badge || "/favicon-32.png",
  });

  await Promise.all(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: {
              p256dh: sub.keys.p256dh,
              auth: sub.keys.auth,
            },
          },
          body,
          {
            TTL: payload.priority === "critical" ? 60 * 60 * 24 : 60 * 60,
            urgency:
              payload.priority === "critical" || payload.priority === "high"
                ? "high"
                : "normal",
          },
        );
        sent += 1;
        await PushSubscription.updateOne(
          { _id: sub._id },
          { $set: { lastSeenAt: new Date() } },
        );
      } catch (error: any) {
        failed += 1;
        const status = error?.statusCode || error?.status;
        if (status === 404 || status === 410) {
          stale.push(String(sub._id));
        } else {
          console.error("web-push send failed:", status || error?.message);
        }
      }
    }),
  );

  if (stale.length) {
    await PushSubscription.deleteMany({ _id: { $in: stale } });
  }

  return { sent, failed };
}
