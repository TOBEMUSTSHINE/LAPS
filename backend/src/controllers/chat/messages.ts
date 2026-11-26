import type { Request, Response } from "express";
import ChatThread, { CHAT_WINDOW_MS } from "../../models/chatThread";
import ChatMessage, { type ChatMessageKind } from "../../models/chatMessage";
import ChatBlock from "../../models/chatBlock";
import ChatReport from "../../models/chatReport";
import { notifyUser } from "../../lib/notify";
import { asObjectId, routeParam, userCollection } from "../../lib/userRef";
import {
  actor,
  assertCanChat,
  blockedEitherWay,
  previewForMessage,
  refreshExpiry,
} from "./helpers";

const ALLOWED_KINDS = new Set<ChatMessageKind>([
  "text",
  "image",
  "pdf",
  "audio",
]);

export const listMessages = async (req: Request, res: Response) => {
  try {
    const userId = actor(req);
    const thread = await ChatThread.findById(routeParam(req.params.id));
    if (!userId || !thread)
      return res.status(404).json({ message: "Thread not found" });
    if (!thread.participants.some((id) => String(id) === String(userId))) {
      return res.status(403).json({ message: "Forbidden" });
    }
    await refreshExpiry(thread);
    const messages = await ChatMessage.find({ thread: thread._id })
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(messages.reverse());
  } catch (error) {
    console.error("listMessages error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const sendMessage = async (req: Request, res: Response) => {
  try {
    const auth = await assertCanChat(req, res);
    if (!auth) return;
    const { userId } = auth;
    const thread = await ChatThread.findById(routeParam(req.params.id));
    if (!thread) return res.status(404).json({ message: "Thread not found" });
    if (!thread.participants.some((id) => String(id) === String(userId))) {
      return res.status(403).json({ message: "Forbidden" });
    }
    await refreshExpiry(thread);

    if (thread.status === "pending") {
      return res
        .status(403)
        .json({ message: "Wait until the classmate accepts your request" });
    }
    if (thread.status === "declined") {
      return res.status(403).json({ message: "This chat request was declined" });
    }
    if (thread.status === "expired") {
      return res
        .status(403)
        .json({ message: "This conversation has expired (20 minute limit)" });
    }
    if (thread.status !== "accepted") {
      return res.status(403).json({ message: "Conversation is not active" });
    }

    const others = thread.participants.filter(
      (id) => String(id) !== String(userId),
    );
    if (await blockedEitherWay(userId, others)) {
      return res.status(403).json({ message: "You cannot message this user" });
    }

    const kind = (req.body?.kind || "text") as ChatMessageKind;
    const mimeType =
      typeof req.body?.mimeType === "string" ? req.body.mimeType : undefined;
    const attachmentUrl =
      typeof req.body?.attachmentUrl === "string"
        ? req.body.attachmentUrl
        : undefined;
    const attachmentName =
      typeof req.body?.attachmentName === "string"
        ? req.body.attachmentName
        : undefined;
    const body =
      typeof req.body?.body === "string" ? req.body.body.trim() : "";

    if (!ALLOWED_KINDS.has(kind)) {
      return res.status(400).json({ message: "Unsupported message type" });
    }
    if (
      mimeType?.startsWith("video/") ||
      kind === ("video" as ChatMessageKind)
    ) {
      return res.status(400).json({ message: "Videos are not allowed" });
    }

    if (kind === "text") {
      if (!body) {
        return res.status(400).json({ message: "Message body is required" });
      }
    } else if (!attachmentUrl) {
      return res.status(400).json({ message: "Attachment is required" });
    }

    if (kind === "image" && mimeType && !mimeType.startsWith("image/")) {
      return res.status(400).json({ message: "Invalid image attachment" });
    }
    if (kind === "pdf" && mimeType && mimeType !== "application/pdf") {
      return res.status(400).json({ message: "Invalid PDF attachment" });
    }
    if (kind === "audio" && mimeType && !mimeType.startsWith("audio/")) {
      return res.status(400).json({ message: "Invalid audio attachment" });
    }

    // Start the 20-minute window on the requesting student's first message.
    if (!thread.expiresAt) {
      const isRequester =
        String(thread.requestedBy || thread.createdBy) === String(userId);
      if (isRequester || thread.type === "group") {
        thread.expiresAt = new Date(Date.now() + CHAT_WINDOW_MS);
      }
    }

    const message = await ChatMessage.create({
      thread: thread._id,
      sender: userId,
      kind,
      body: kind === "text" ? body : body || undefined,
      attachmentUrl,
      attachmentName,
      mimeType,
    });

    const preview = previewForMessage({ kind, body, attachmentName });
    thread.lastMessage = preview;
    thread.lastMessageAt = new Date();
    await thread.save();

    await Promise.all(
      others.map((id) =>
        notifyUser(
          String(id),
          "New chat message",
          preview.slice(0, 140),
          `/app/messages/${thread._id}`,
          "chat",
        ),
      ),
    );
    res.status(201).json(message);
  } catch (error) {
    console.error("sendMessage error:", error);
    if (!res.headersSent) res.status(500).json({ message: "Server error" });
  }
};

export const blockUser = async (req: Request, res: Response) => {
  try {
    const userId = actor(req);
    const blocked = asObjectId(req.body?.userId);
    if (!userId || !blocked)
      return res.status(400).json({ message: "userId is required" });
    if (String(userId) === String(blocked)) {
      return res.status(400).json({ message: "You cannot block yourself" });
    }
    const block = await ChatBlock.findOneAndUpdate(
      { blocker: userId, blocked },
      { blocker: userId, blocked },
      { upsert: true, returnDocument: "after" },
    );
    res.status(201).json(block);
  } catch (error) {
    console.error("blockUser error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const unblockUser = async (req: Request, res: Response) => {
  try {
    const userId = actor(req);
    const blocked = asObjectId(routeParam(req.params.userId));
    if (!userId || !blocked)
      return res.status(400).json({ message: "Invalid user" });
    await ChatBlock.deleteOne({ blocker: userId, blocked });
    res.json({ message: "User unblocked" });
  } catch (error) {
    console.error("unblockUser error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const listBlocks = async (req: Request, res: Response) => {
  try {
    const userId = actor(req);
    const blocks = await ChatBlock.find({ blocker: userId }).sort({
      createdAt: -1,
    });
    res.json(blocks);
  } catch (error) {
    console.error("listBlocks error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const reportChat = async (req: Request, res: Response) => {
  try {
    const userId = actor(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const reportedUser = asObjectId(req.body?.reportedUserId);
    const reason = req.body?.reason;
    if (!reportedUser || typeof reason !== "string" || !reason.trim()) {
      return res
        .status(400)
        .json({ message: "reportedUserId and reason are required" });
    }
    const report = await ChatReport.create({
      reporter: userId,
      reportedUser,
      thread: asObjectId(req.body?.threadId) ?? undefined,
      message: asObjectId(req.body?.messageId) ?? undefined,
      reason: reason.trim(),
    });
    res.status(201).json(report);
  } catch (error) {
    console.error("reportChat error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const listReports = async (req: Request, res: Response) => {
  try {
    const status =
      typeof req.query.status === "string" ? req.query.status : "open";
    const filter = status === "all" ? {} : { status };
    const reports = await ChatReport.find(filter)
      .sort({ createdAt: -1 })
      .limit(200);
    res.json(reports);
  } catch (error) {
    console.error("listReports error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const resolveReport = async (req: Request, res: Response) => {
  try {
    const moderator = actor(req);
    const report = await ChatReport.findById(routeParam(req.params.id));
    if (!moderator || !report)
      return res.status(404).json({ message: "Report not found" });
    const status = req.body?.status === "dismissed" ? "dismissed" : "resolved";
    report.status = status;
    report.resolvedBy = moderator;
    report.resolutionNote =
      typeof req.body?.note === "string" ? req.body.note : undefined;
    report.resolvedAt = new Date();
    await report.save();

    if (typeof req.body?.restrict === "boolean") {
      await userCollection().updateOne(
        { _id: report.reportedUser },
        { $set: { chatRestricted: req.body.restrict } },
      );
    }

    await notifyUser(
      String(report.reporter),
      "Chat report updated",
      status === "resolved"
        ? "A moderator reviewed your chat report."
        : "A moderator dismissed your chat report.",
      "/app/messages",
      "chat",
    );
    res.json(report);
  } catch (error) {
    console.error("resolveReport error:", error);
    res.status(500).json({ message: "Server error" });
  }
};