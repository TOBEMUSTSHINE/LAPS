import type { NextFunction, Request, Response } from "express";
import { expandRoles, isOfficerRole } from "../lib/roles";
import { asObjectId, userCollection } from "../lib/userRef";

const BYPASS = expandRoles([
  "admin",
  "superadmin",
  "dues_admin",
  "finance_secretary",
  "election_admin",
  "electoral_commissioner",
]);

export const requireDues = async (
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

    const oid = asObjectId(sessionUser.id);
    const user = oid
      ? await userCollection().findOne({ _id: oid })
      : null;
    const duesStatus = user?.duesStatus ?? sessionUser.duesStatus;
    if (duesStatus !== "paid") {
      return res.status(403).json({
        message: "Association dues must be verified before you can continue",
      });
    }
    next();
  } catch (error) {
    console.error("requireDues error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
