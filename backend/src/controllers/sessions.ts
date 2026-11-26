import type { Request, Response } from "express";
import { asObjectId, idVariants, routeParam, sessionCollection } from "../lib/userRef";

const currentSession = (req: Request) => (req as any).session?.session as
  | { id?: string; token?: string }
  | undefined;

export const listSessions = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id as string | undefined;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const active = currentSession(req);
    const docs = await sessionCollection()
      .find({ userId: { $in: idVariants(userId) } })
      .sort({ createdAt: -1 })
      .toArray();

    res.json(
      docs.map((doc) => ({
        id: String(doc._id),
        ipAddress: doc.ipAddress ?? null,
        userAgent: doc.userAgent ?? null,
        createdAt: doc.createdAt ?? null,
        updatedAt: doc.updatedAt ?? null,
        expiresAt: doc.expiresAt ?? null,
        current: active?.token ? doc.token === active.token : String(doc._id) === active?.id,
      })),
    );
  } catch (error) {
    console.error("listSessions error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const revokeSession = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id as string | undefined;
    const id = routeParam(req.params.id);
    if (!userId || !id) return res.status(400).json({ message: "Invalid session" });
    const oid = asObjectId(id);
    if (!oid) return res.status(400).json({ message: "Invalid session" });
    const result = await sessionCollection().deleteOne({
      _id: oid,
      userId: { $in: idVariants(userId) },
    });
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "Session not found" });
    }
    res.json({ message: "Session revoked" });
  } catch (error) {
    console.error("revokeSession error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const enforceSingleDevice = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id as string | undefined;
    const active = currentSession(req);
    if (!userId || !active?.token) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const result = await sessionCollection().deleteMany({
      userId: { $in: idVariants(userId) },
      token: { $ne: active.token },
    });
    res.json({ revoked: result.deletedCount, message: "Other devices signed out" });
  } catch (error) {
    console.error("enforceSingleDevice error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
