import type { Request, Response } from "express";
import ChatThread from "../../models/chatThread";
import ChatBlock from "../../models/chatBlock";
import { notifyUser } from "../../lib/notify";
import { asObjectId, routeParam, userCollection } from "../../lib/userRef";
import {
  actor,
  assertCanChat,
  blockedEitherWay,
  enrichThreads,
  mapUser,
  PUBLIC_USER_FIELDS,
  refreshExpiry,
} from "./helpers";

export const listClassmates = async (req: Request, res: Response) => {
  try {
    const auth = await assertCanChat(req, res);
    if (!auth) return;
    const { userId, user } = auth;
    const level =
      typeof user?.academicLevel === "string" ? user.academicLevel.trim() : "";
    if (!level) {
      return res.json([]);
    }

    const blocks = await ChatBlock.find({
      $or: [{ blocker: userId }, { blocked: userId }],
    });
    const blockedIds = new Set(
      blocks.flatMap((block) => [
        String(block.blocker),
        String(block.blocked),
      ]),
    );
    blockedIds.add(String(userId));

    const excludeIds = [...blockedIds]
      .map((id) => asObjectId(id))
      .filter((id): id is NonNullable<typeof id> => Boolean(id));

    const classmates = await userCollection()
      .find(
        {
          role: "student",
          academicLevel: level,
          banned: { $ne: true },
          ...(excludeIds.length ? { _id: { $nin: excludeIds } } : {}),
        },
        { projection: PUBLIC_USER_FIELDS },
      )
      .sort({ name: 1 })
      .limit(200)
      .toArray();

    const threads = await ChatThread.find({
      type: "direct",
      participants: userId,
      status: { $in: ["pending", "accepted", "expired"] },
    });

    const threadByPeer = new Map<string, InstanceType<typeof ChatThread>>();
    for (const thread of threads) {
      const peer = thread.participants.find(
        (id) => String(id) !== String(userId),
      );
      if (peer) threadByPeer.set(String(peer), thread);
    }

    res.json(
      classmates
        .filter((mate) => !blockedIds.has(String(mate._id)))
        .map((mate) => {
          const thread = threadByPeer.get(String(mate._id));
          return {
            ...mapUser(mate),
            threadId: thread ? String(thread._id) : null,
            threadStatus: thread?.status || null,
            isRequester: thread
              ? String(thread.requestedBy || thread.createdBy) === String(userId)
              : false,
          };
        }),
    );
  } catch (error) {
    console.error("listClassmates error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const listThreads = async (req: Request, res: Response) => {
  try {
    const userId = actor(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const threads = await ChatThread.find({ participants: userId }).sort({
      lastMessageAt: -1,
      updatedAt: -1,
    });
    for (const thread of threads) {
      await refreshExpiry(thread);
    }
    res.json(await enrichThreads(threads, userId));
  } catch (error) {
    console.error("listThreads error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getThread = async (req: Request, res: Response) => {
  try {
    const userId = actor(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const thread = await ChatThread.findById(routeParam(req.params.id));
    if (!thread) return res.status(404).json({ message: "Thread not found" });
    if (!thread.participants.some((id) => String(id) === String(userId))) {
      return res.status(403).json({ message: "Forbidden" });
    }
    await refreshExpiry(thread);
    const [enriched] = await enrichThreads([thread], userId);
    res.json(enriched);
  } catch (error) {
    console.error("getThread error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const requestChat = async (req: Request, res: Response) => {
  try {
    const auth = await assertCanChat(req, res);
    if (!auth) return;
    const { userId, user } = auth;
    const peerId = asObjectId(
      req.body?.userId ||
        (Array.isArray(req.body?.participantIds)
          ? req.body.participantIds[0]
          : undefined),
    );
    if (!peerId) return res.status(400).json({ message: "userId is required" });
    if (String(peerId) === String(userId)) {
      return res.status(400).json({ message: "You cannot message yourself" });
    }

    const peer = await userCollection().findOne({ _id: peerId });
    if (!peer || peer.role !== "student") {
      return res.status(404).json({ message: "Classmate not found" });
    }
    if (
      !user?.academicLevel ||
      peer.academicLevel !== user.academicLevel
    ) {
      return res
        .status(403)
        .json({ message: "You can only chat with classmates in your level" });
    }
    if (await blockedEitherWay(userId, [peerId])) {
      return res.status(403).json({ message: "You cannot message this user" });
    }

    const existing = await ChatThread.findOne({
      type: "direct",
      participants: { $all: [userId, peerId], $size: 2 },
    });
    if (existing) {
      await refreshExpiry(existing);
      if (existing.status === "declined") {
        existing.status = "pending";
        existing.requestedBy = userId;
        existing.createdBy = userId;
        existing.acceptedAt = undefined;
        existing.expiresAt = undefined;
        existing.lastMessage = undefined;
        existing.lastMessageAt = undefined;
        await existing.save();
        await notifyUser(
          String(peerId),
          "Chat request",
          `${user?.name || "A classmate"} wants to chat with you`,
          `/app/messages/${existing._id}`,
          "chat",
        );
      } else if (existing.status === "expired") {
        // Reopen an ended chat so classmates can talk again.
        // Timer starts when the requesting student sends their next first message.
        existing.status = "accepted";
        existing.requestedBy = userId;
        existing.createdBy = userId;
        existing.acceptedAt = new Date();
        existing.expiresAt = undefined;
        await existing.save();
        await notifyUser(
          String(peerId),
          "Chat reopened",
          `${user?.name || "A classmate"} opened the chat again`,
          `/app/messages/${existing._id}`,
          "chat",
        );
      }
      const [enriched] = await enrichThreads([existing], userId);
      return res.json(enriched);
    }

    const thread = await ChatThread.create({
      type: "direct",
      participants: [userId, peerId],
      createdBy: userId,
      requestedBy: userId,
      status: "pending",
    });

    await notifyUser(
      String(peerId),
      "Chat request",
      `${user?.name || "A classmate"} wants to chat with you`,
      `/app/messages/${thread._id}`,
      "chat",
    );

    const [enriched] = await enrichThreads([thread], userId);
    res.status(201).json(enriched);
  } catch (error) {
    console.error("requestChat error:", error);
    if (!res.headersSent) res.status(500).json({ message: "Server error" });
  }
};

/** @deprecated Prefer requestChat for student DMs; kept for group/admin use */
export const createThread = async (req: Request, res: Response) => {
  try {
    if (req.body?.type !== "group") {
      return requestChat(req, res);
    }
    const auth = await assertCanChat(req, res);
    if (!auth) return;
    const { userId } = auth;
    const rawIds: string[] = Array.isArray(req.body?.participantIds)
      ? req.body.participantIds
      : [];
    const others = rawIds
      .map((id) => asObjectId(id))
      .filter((id): id is NonNullable<typeof id> => Boolean(id))
      .filter((id) => String(id) !== String(userId));

    if (others.length < 1 || !req.body?.title) {
      return res
        .status(400)
        .json({ message: "A group thread needs a title and members" });
    }
    if (await blockedEitherWay(userId, others)) {
      return res.status(403).json({ message: "You cannot message this user" });
    }

    const thread = await ChatThread.create({
      type: "group",
      title: req.body.title,
      participants: [userId, ...others],
      createdBy: userId,
      requestedBy: userId,
      status: "accepted",
      acceptedAt: new Date(),
      // Timer starts when the first message is sent.
      expiresAt: undefined,
    });
    res.status(201).json(thread);
  } catch (error) {
    console.error("createThread error:", error);
    if (!res.headersSent) res.status(500).json({ message: "Server error" });
  }
};

export const acceptChat = async (req: Request, res: Response) => {
  try {
    const auth = await assertCanChat(req, res);
    if (!auth) return;
    const { userId } = auth;
    const thread = await ChatThread.findById(routeParam(req.params.id));
    if (!thread) return res.status(404).json({ message: "Thread not found" });
    if (!thread.participants.some((id) => String(id) === String(userId))) {
      return res.status(403).json({ message: "Forbidden" });
    }
    if (String(thread.requestedBy || thread.createdBy) === String(userId)) {
      return res
        .status(400)
        .json({ message: "Only the recipient can accept this request" });
    }
    if (thread.status !== "pending") {
      return res.status(400).json({ message: "This request is not pending" });
    }

    const now = new Date();
    thread.status = "accepted";
    thread.acceptedAt = now;
    // 20-minute countdown starts when the requesting student sends their first message.
    thread.expiresAt = undefined;
    await thread.save();

    const requester = thread.requestedBy || thread.createdBy;
    await notifyUser(
      String(requester),
      "Chat accepted",
      "Your chat request was accepted. The 20-minute timer starts when you send your first message.",
      `/app/messages/${thread._id}`,
      "chat",
    );

    const [enriched] = await enrichThreads([thread], userId);
    res.json(enriched);
  } catch (error) {
    console.error("acceptChat error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const declineChat = async (req: Request, res: Response) => {
  try {
    const userId = actor(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const thread = await ChatThread.findById(routeParam(req.params.id));
    if (!thread) return res.status(404).json({ message: "Thread not found" });
    if (!thread.participants.some((id) => String(id) === String(userId))) {
      return res.status(403).json({ message: "Forbidden" });
    }
    if (String(thread.requestedBy || thread.createdBy) === String(userId)) {
      return res
        .status(400)
        .json({ message: "Only the recipient can decline this request" });
    }
    if (thread.status !== "pending") {
      return res.status(400).json({ message: "This request is not pending" });
    }

    thread.status = "declined";
    await thread.save();

    const requester = thread.requestedBy || thread.createdBy;
    await notifyUser(
      String(requester),
      "Chat declined",
      "Your chat request was declined.",
      "/app/messages",
      "chat",
    );

    const [enriched] = await enrichThreads([thread], userId);
    res.json(enriched);
  } catch (error) {
    console.error("declineChat error:", error);
    res.status(500).json({ message: "Server error" });
  }
};