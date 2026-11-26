import type { Request, Response } from "express";
import ChatThread, { CHAT_WINDOW_MS } from "../../models/chatThread";
import ChatBlock from "../../models/chatBlock";
import type { ChatMessageKind } from "../../models/chatMessage";
import { asObjectId, userCollection } from "../../lib/userRef";

export const actor = (req: Request) => asObjectId((req as any).user?.id);

export const PUBLIC_USER_FIELDS = {
  _id: 1,
  name: 1,
  image: 1,
  academicLevel: 1,
  matricNumber: 1,
  pendingMatricNumber: 1,
  duesStatus: 1,
  role: 1,
} as const;

export const assertCanChat = async (req: Request, res: Response) => {
  const userId = actor(req);
  if (!userId) {
    res.status(401).json({ message: "Unauthorized" });
    return null;
  }
  const user = await userCollection().findOne({ _id: userId });
  if (
    user?.chatRestricted === true ||
    (req as any).user?.chatRestricted === true
  ) {
    res.status(403).json({ message: "Chat access is restricted" });
    return null;
  }
  return { userId, user };
};

export const blockedEitherWay = async (
  userId: ReturnType<typeof asObjectId>,
  others: Array<ReturnType<typeof asObjectId> | undefined>,
) => {
  const ids = others.filter(Boolean);
  if (!userId || !ids.length) return false;
  const block = await ChatBlock.findOne({
    $or: [
      { blocker: userId, blocked: { $in: ids } },
      { blocker: { $in: ids }, blocked: userId },
    ],
  });
  return Boolean(block);
};

export const refreshExpiry = async (thread: InstanceType<typeof ChatThread>) => {
  // Legacy threads predate request/accept + timed windows.
  if (!thread.status) {
    thread.status = "expired";
    await thread.save();
    return thread;
  }
  if (
    thread.status === "accepted" &&
    thread.expiresAt &&
    thread.expiresAt.getTime() <= Date.now()
  ) {
    thread.status = "expired";
    await thread.save();
  }
  return thread;
};

export const mapUser = (doc: Record<string, any> | null | undefined) => {
  if (!doc) return null;
  return {
    _id: String(doc._id),
    name: doc.name || "Student",
    image: doc.image || null,
    academicLevel: doc.academicLevel || null,
    matricNumber: doc.matricNumber || doc.pendingMatricNumber || null,
    duesStatus: doc.duesStatus || "unpaid",
    role: doc.role || "student",
  };
};

export const enrichThreads = async (
  threads: InstanceType<typeof ChatThread>[],
  viewerId: NonNullable<ReturnType<typeof asObjectId>>,
) => {
  const peerIds = threads
    .flatMap((thread) =>
      thread.participants.filter((id) => String(id) !== String(viewerId)),
    )
    .map((id) => id);
  const unique = [...new Map(peerIds.map((id) => [String(id), id])).values()];
  const users = unique.length
    ? await userCollection()
        .find({ _id: { $in: unique } }, { projection: PUBLIC_USER_FIELDS })
        .toArray()
    : [];
  const byId = new Map(users.map((user) => [String(user._id), user]));

  return threads.map((thread) => {
    const peerId = thread.participants.find(
      (id) => String(id) !== String(viewerId),
    );
    const timerStarted = Boolean(thread.expiresAt);
    const remainingMs =
      thread.status === "accepted" && thread.expiresAt
        ? Math.max(0, thread.expiresAt.getTime() - Date.now())
        : thread.status === "accepted"
          ? CHAT_WINDOW_MS
          : 0;
    return {
      ...thread.toObject(),
      peer: mapUser(peerId ? byId.get(String(peerId)) : null),
      remainingSeconds: Math.ceil(remainingMs / 1000),
      timerStarted,
      isRequester: String(thread.requestedBy || thread.createdBy) === String(viewerId),
    };
  });
};

export const previewForMessage = (payload: {
  kind: ChatMessageKind;
  body?: string;
  attachmentName?: string;
}) => {
  if (payload.kind === "text") return (payload.body || "").slice(0, 240);
  if (payload.kind === "image") return "📷 Photo";
  if (payload.kind === "pdf")
    return `📄 ${payload.attachmentName || "PDF document"}`;
  return "🎙️ Voice note";
};