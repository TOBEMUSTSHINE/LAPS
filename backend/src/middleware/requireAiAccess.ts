import type { NextFunction, Request, Response } from "express";
import { grantAiAccessFromDues } from "../lib/aiAccess";
import { isLocked, LOCK_MESSAGES } from "../lib/commandLock";
import { expandRoles, isOfficerRole } from "../lib/roles";
import { asObjectId, userCollection } from "../lib/userRef";

const BYPASS = expandRoles([
  "admin",
  "superadmin",
  "academic_admin",
  "academic_officer",
]);

export const requireAiAccess = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const sessionUser = (req as any).user;
    if (!sessionUser?.id) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    if (BYPASS.has(sessionUser.role) || isOfficerRole(sessionUser.role)) {
      return next();
    }
    if (await isLocked("ai")) {
      return res.status(503).json({
        message: LOCK_MESSAGES.ai,
        code: "LOCKDOWN_AI",
      });
    }

    const oid = asObjectId(sessionUser.id);
    let user = oid ? await userCollection().findOne({ _id: oid }) : null;

    // Legacy: dues were verified before AI was auto-granted.
    // Heal paid students unless staff explicitly manages their entitlement.
    const duesStatus = user?.duesStatus ?? sessionUser.duesStatus;
    const source = user?.aiAccessSource ?? sessionUser.aiAccessSource;
    let active = user?.aiAccessActive ?? sessionUser.aiAccessActive;
    if (
      oid &&
      duesStatus === "paid" &&
      active !== true &&
      source !== "staff"
    ) {
      await grantAiAccessFromDues(oid);
      user = await userCollection().findOne({ _id: oid });
      active = user?.aiAccessActive ?? true;
    }

    const rawExpiry = user?.aiAccessExpiresAt ?? sessionUser.aiAccessExpiresAt;
    const expiresAt = rawExpiry ? new Date(rawExpiry as string | Date) : null;
    const expired =
      expiresAt !== null &&
      !Number.isNaN(expiresAt.getTime()) &&
      expiresAt.getTime() <= Date.now();

    if (active !== true || expired) {
      return res.status(403).json({
        message: expired
          ? "AI study access has expired"
          : "AI study access is not active — verify association dues to unlock",
      });
    }
    next();
  } catch (error) {
    console.error("requireAiAccess error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
