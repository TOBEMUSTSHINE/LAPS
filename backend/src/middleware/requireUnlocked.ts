import type { NextFunction, Request, Response } from "express";
import {
  isLocked,
  LOCK_MESSAGES,
  type LockKey,
} from "../lib/commandLock";
import { expandRoles } from "../lib/roles";

const STAFF = expandRoles(["admin", "superadmin"]);

/** Block student traffic when a Command Center lockdown toggle is on. */
export const requireUnlocked =
  (key: LockKey) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const role = String((req as any).user?.role || "");
      if (STAFF.has(role)) return next();
      if (await isLocked(key)) {
        return res.status(503).json({
          message: LOCK_MESSAGES[key],
          code: `LOCKDOWN_${key.toUpperCase()}`,
        });
      }
      return next();
    } catch (error) {
      console.error("requireUnlocked error:", error);
      return res.status(500).json({ message: "Server error" });
    }
  };
