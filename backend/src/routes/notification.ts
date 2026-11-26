import { Router } from "express";
import mongoose from "mongoose";
import Notification from "../models/notification";
import PushSubscription from "../models/pushSubscription";
import { requireAuth, optionalAuth } from "../middleware/auth";
import { checkRole } from "../middleware/checkRole";
import { notifyMany, notifyStudentsByLevel } from "../lib/notify";
import {
  DEFAULT_NOTIFICATION_PREFS,
  mergePrefs,
} from "../lib/notificationPrefs";
import { getVapidPublicKey, isWebPushConfigured } from "../lib/webPush";
import { asObjectId, userCollection } from "../lib/userRef";
import { logActivity } from "../lib/activity";

const notificationRouter = Router();

notificationRouter.get("/vapid-public-key", (_req, res) => {
  if (!isWebPushConfigured()) {
    return res.status(503).json({
      message: "Web Push is not configured on this server",
      configured: false,
    });
  }
  res.json({ publicKey: getVapidPublicKey(), configured: true });
});

notificationRouter.get("/", requireAuth, async (req, res) => {
  try {
    const currentUserId = (req as any).user.id;
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 40));
    const notifications = await Notification.find({ user: currentUserId })
      .sort({ createdAt: -1 })
      .limit(limit);

    const unreadCount = await Notification.countDocuments({
      user: currentUserId,
      isRead: false,
    });
    res.json({ notifications, unreadCount });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

notificationRouter.get("/preferences", requireAuth, async (req, res) => {
  try {
    const oid = asObjectId((req as any).user.id);
    const user = oid
      ? await userCollection().findOne(
          { _id: oid },
          { projection: { notificationPrefs: 1 } },
        )
      : null;
    res.json({
      prefs: mergePrefs(user?.notificationPrefs),
      pushConfigured: isWebPushConfigured(),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

notificationRouter.put("/preferences", requireAuth, async (req, res) => {
  try {
    const oid = asObjectId((req as any).user.id);
    if (!oid) return res.status(400).json({ message: "Invalid user" });
    const next = mergePrefs({
      ...DEFAULT_NOTIFICATION_PREFS,
      ...(req.body ?? {}),
    });
    await userCollection().updateOne(
      { _id: oid },
      { $set: { notificationPrefs: next } },
    );
    res.json({ prefs: next });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

notificationRouter.post("/push/subscribe", requireAuth, async (req, res) => {
  try {
    const userId = asObjectId((req as any).user.id);
    if (!userId) return res.status(400).json({ message: "Invalid user" });
    const { endpoint, keys } = req.body ?? {};
    if (
      !endpoint ||
      typeof endpoint !== "string" ||
      !keys?.p256dh ||
      !keys?.auth
    ) {
      return res.status(400).json({ message: "Invalid push subscription" });
    }
    await PushSubscription.findOneAndUpdate(
      { endpoint },
      {
        $set: {
          user: userId,
          endpoint,
          keys: { p256dh: String(keys.p256dh), auth: String(keys.auth) },
          userAgent:
            typeof req.headers["user-agent"] === "string"
              ? req.headers["user-agent"].slice(0, 400)
              : "",
          lastSeenAt: new Date(),
        },
      },
      { upsert: true, new: true },
    );
    res.status(201).json({ ok: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

notificationRouter.delete("/push/subscribe", optionalAuth, async (req, res) => {
  try {
    const endpoint =
      typeof req.body?.endpoint === "string" ? req.body.endpoint : "";
    if (!endpoint) {
      return res.status(400).json({ message: "endpoint required" });
    }
    const filter: Record<string, unknown> = { endpoint };
    const userId = asObjectId((req as any).user?.id);
    if (userId) filter.user = userId;
    await PushSubscription.deleteOne(filter);
    res.json({ ok: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

notificationRouter.post(
  "/broadcast",
  requireAuth,
  checkRole(["admin", "superadmin"]),
  async (req, res) => {
    try {
      const { title, message, link, roles, academicLevel } = req.body ?? {};
      if (!title || !message) {
        return res
          .status(400)
          .json({ message: "Title and message are required" });
      }

      let sent = 0;
      if (typeof academicLevel === "string") {
        sent = await notifyStudentsByLevel(
          academicLevel || "all",
          String(title).slice(0, 120),
          String(message).slice(0, 2000),
          typeof link === "string" ? link : "/app/notifications",
        );
      } else if (Array.isArray(roles) && roles.length) {
        const people = await mongoose.connection
          .collection("user")
          .find({ role: { $in: roles } }, { projection: { _id: 1 } })
          .limit(10_000)
          .toArray();
        sent = await notifyMany(
          people.map((person) => String(person._id)),
          String(title).slice(0, 120),
          String(message).slice(0, 2000),
          typeof link === "string" ? link : "/app/notifications",
          "broadcast",
          {
            type: "broadcast",
            priority: "critical",
            audienceLabel: roles.join(", "),
            force: true,
          },
        );
      } else {
        sent = await notifyStudentsByLevel(
          "all",
          String(title).slice(0, 120),
          String(message).slice(0, 2000),
          typeof link === "string" ? link : "/app/notifications",
        );
      }

      await logActivity(
        (req as any).user.id,
        "Broadcast notification",
        `Sent “${String(title).slice(0, 80)}” to ${sent} recipient(s)${
          academicLevel ? ` (${academicLevel})` : ""
        }.`,
      );

      res.json({ sent });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  },
);

notificationRouter.post("/read-all", requireAuth, async (req, res) => {
  try {
    const currentUserId = (req as any).user.id;
    const result = await Notification.updateMany(
      { user: currentUserId, isRead: false },
      { $set: { isRead: true } },
    );
    res.json({ updated: result.modifiedCount });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

notificationRouter.post("/:id/read", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = (req as any).user.id;
    await Notification.findOneAndUpdate(
      { _id: id, user: currentUserId },
      { isRead: true },
    );
    res.json({ message: "Notification marked as read" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

notificationRouter.delete("/:id", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = (req as any).user.id;
    await Notification.deleteOne({ _id: id, user: currentUserId });
    res.json({ ok: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

export default notificationRouter;
