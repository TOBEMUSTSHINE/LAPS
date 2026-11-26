import type { Request, Response } from "express";
import { logActivity } from "../lib/activity";
import {
  ASSIGNABLE_ROLES,
  isOfficerRole,
  isStaffRole,
  roleLabel,
} from "../lib/roles";
import { pickAllowed, stripDangerousKeys } from "../lib/safeMongo";
import { asObjectId, routeParam, userCollection } from "../lib/userRef";

const isStaff = (role: unknown) => isStaffRole(role);

/** Profile fields any member-staff officer may edit. */
const STAFF_PROFILE_FIELDS = [
  "name",
  "email",
  "gender",
  "birthday",
  "phone",
] as const;

/** Privileged fields — admin / superadmin only (or dedicated routes). */
const ADMIN_ONLY_FIELDS = [
  "status",
  "duesStatus",
  "aiAccessActive",
  "aiAccessExpiresAt",
  "aiAccessSource",
  "chatRestricted",
  "matricNumber",
  "matricStatus",
  "isProvisional",
  "pendingMatricNumber",
  "academicLevel",
  "department",
  "loginAttempts",
  "lockUntil",
  "lockTier",
  "image",
  "imageUpdatedAt",
] as const;

export const getUserById = async (req: Request, res: Response) => {
  try {
    const id = routeParam(req.params.id);
    const currentUser = (req as any).user;

    // Students may only read their own profile. Association staff may read any member.
    if (currentUser.id !== id && !isStaff(currentUser.role)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const queryId = asObjectId(id);
    if (!queryId) {
      return res.status(400).json({ message: "Invalid user id" });
    }

    const user = await userCollection().findOne(
      { _id: queryId },
      {
        projection: {
          password: 0,
          phoneKey: 0,
          loginAttempts: 0,
          lockUntil: 0,
          lockTier: 0,
        },
      },
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateUser = async (req: Request, res: Response) => {
  try {
    const id = routeParam(req.params.id);
    const queryId = asObjectId(id);
    if (!queryId) {
      return res.status(400).json({ message: "Invalid user id" });
    }

    const body = stripDangerousKeys(
      (req.body && typeof req.body === "object"
        ? req.body
        : {}) as Record<string, unknown>,
    );
    const { role, password: _password, ...rest } = body;
    void _password;

    const collection = userCollection();
    const actor = (req as any).user;
    const actorRole = String(actor?.role || "");
    const isAdminActor = actorRole === "admin" || actorRole === "superadmin";

    const existingUser = await collection.findOne({ _id: queryId });
    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const allowedKeys = isAdminActor
      ? [...STAFF_PROFILE_FIELDS, ...ADMIN_ONLY_FIELDS]
      : [...STAFF_PROFILE_FIELDS];
    const updatePayload = pickAllowed(rest as Record<string, unknown>, allowedKeys);

    const ALLOWED_STATUSES = new Set([
      "active",
      "graduated",
      "on_leave",
      "suspended",
      "withdrawn",
      "resigned",
    ]);
    if (
      updatePayload.status != null &&
      !ALLOWED_STATUSES.has(String(updatePayload.status))
    ) {
      return res.status(400).json({ message: "Invalid account status" });
    }

    const previousRole = String(existingUser.role || "student");
    let nextRole: string | undefined;
    if (role !== undefined && role !== null) {
      const candidate = String(role);
      if (!(ASSIGNABLE_ROLES as readonly string[]).includes(candidate)) {
        return res.status(400).json({ message: "Invalid role" });
      }
      if (candidate !== previousRole) {
        if (actorRole !== "admin" && actorRole !== "superadmin") {
          return res
            .status(403)
            .json({ message: "Only admins can assign roles" });
        }
        nextRole = candidate;
        updatePayload.role = candidate;
        // Officers get AI Study learner access so they can dogfood /app.
        if (isOfficerRole(candidate)) {
          updatePayload.aiAccessActive = true;
          updatePayload.aiAccessSource = "staff";
          if (!existingUser.aiAccessGrantedAt) {
            updatePayload.aiAccessGrantedAt = new Date();
          }
        }
      }
    }

    Object.keys(updatePayload).forEach((key) => {
      if (updatePayload[key] === undefined || updatePayload[key] === null) {
        delete updatePayload[key];
      }
    });

    const result = await collection.updateOne(
      { _id: queryId },
      { $set: updatePayload },
    );
    if (result.matchedCount === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const io = req.app.get("io");
    if (io && result.modifiedCount > 0) {
      io.emit("notify_user_updated");
    }

    const memberName =
      (typeof updatePayload.name === "string" &&
        updatePayload.name.trim()) ||
      (typeof existingUser.name === "string" && existingUser.name.trim()) ||
      "a member";
    if (nextRole) {
      await logActivity(
        actor.id,
        "Changed Role",
        `Changed ${memberName}'s role from ${roleLabel(previousRole)} to ${roleLabel(nextRole)}.`,
      );
    } else {
      await logActivity(
        actor.id,
        "Updated User",
        `Updated account details for ${memberName}.`,
      );
    }
    res.json({
      message: "User updated successfully",
      updatedUser: result,
    });
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const fetchAllUsers = async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, parseInt(req.query.limit as string) || 10);
    const skip = (page - 1) * limit;
    const filter: Record<string, unknown> = {};
    const role = req.query.role as string;
    const academicLevel =
      typeof req.query.academicLevel === "string"
        ? req.query.academicLevel.trim()
        : "";

    if (role === "staff" || role === "officers") {
      filter.role = {
        $in: [
          "admin",
          "superadmin",
          "editor_in_chief",
          "content_editor",
          "academic_officer",
          "academic_admin",
          "electoral_commissioner",
          "election_admin",
          "finance_secretary",
          "dues_admin",
          "chat_moderator",
        ],
      };
    } else if (role && role !== "all" && role !== "") {
      // Match legacy + new aliases for a family when listing.
      const aliasGroups: Record<string, string[]> = {
        content_editor: ["content_editor", "editor_in_chief"],
        editor_in_chief: ["content_editor", "editor_in_chief"],
        academic_admin: ["academic_admin", "academic_officer"],
        academic_officer: ["academic_admin", "academic_officer"],
        election_admin: ["election_admin", "electoral_commissioner"],
        electoral_commissioner: ["election_admin", "electoral_commissioner"],
        dues_admin: ["dues_admin", "finance_secretary"],
        finance_secretary: ["dues_admin", "finance_secretary"],
      };
      filter.role = aliasGroups[role] ? { $in: aliasGroups[role] } : role;
    }
    if (academicLevel && academicLevel !== "all") {
      filter.academicLevel = academicLevel;
    }

    const collection = userCollection();
    const totalUsers = await collection.countDocuments(filter);
    // Students: level then name for stable member browsing.
    const sort =
      role === "student"
        ? ({ academicLevel: 1, name: 1 } as const)
        : ({ createdAt: -1 } as const);
    const users = await collection
      .find(filter, {
        projection: {
          password: 0,
          headers: 0,
          emailVerified: 0,
        },
      })
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .toArray();
    res.json({
      res: users,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalUsers / limit),
        totalData: totalUsers,
        limit,
      },
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/** Membership aggregates for dashboards — never derive KPIs from a paginated page slice. */
export const getUserStats = async (req: Request, res: Response) => {
  try {
    const role = typeof req.query.role === "string" ? req.query.role : "";
    const match: Record<string, unknown> = {};
    if (role === "staff" || role === "officers") {
      match.role = {
        $in: [
          "admin",
          "superadmin",
          "editor_in_chief",
          "content_editor",
          "academic_officer",
          "academic_admin",
          "electoral_commissioner",
          "election_admin",
          "finance_secretary",
          "dues_admin",
          "chat_moderator",
        ],
      };
    } else if (role && role !== "all") {
      match.role = role;
    }

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    const [row] = await userCollection()
      .aggregate<{
        total: number;
        active: number;
        banned: number;
        provisional: number;
        duesPaid: number;
        duesPending: number;
        duesUnpaid: number;
        newLast30Days: number;
        newPrev30Days: number;
      }>([
        { $match: match },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            active: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $ne: ["$banned", true] },
                      {
                        $eq: [
                          { $ifNull: ["$status", "active"] },
                          "active",
                        ],
                      },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
            banned: {
              $sum: { $cond: [{ $eq: ["$banned", true] }, 1, 0] },
            },
            provisional: {
              $sum: {
                $cond: [
                  {
                    $or: [
                      { $eq: ["$isProvisional", true] },
                      { $eq: ["$matricStatus", "provisional"] },
                      {
                        $and: [
                          {
                            $eq: [
                              {
                                $strLenCP: {
                                  $ifNull: ["$matricNumber", ""],
                                },
                              },
                              0,
                            ],
                          },
                          {
                            $gt: [
                              {
                                $strLenCP: {
                                  $ifNull: ["$pendingMatricNumber", ""],
                                },
                              },
                              0,
                            ],
                          },
                        ],
                      },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
            duesPaid: {
              $sum: { $cond: [{ $eq: ["$duesStatus", "paid"] }, 1, 0] },
            },
            duesPending: {
              $sum: { $cond: [{ $eq: ["$duesStatus", "pending"] }, 1, 0] },
            },
            duesUnpaid: {
              $sum: {
                $cond: [
                  {
                    $in: [
                      { $ifNull: ["$duesStatus", "unpaid"] },
                      ["unpaid", ""],
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
            newLast30Days: {
              $sum: {
                $cond: [{ $gte: ["$createdAt", thirtyDaysAgo] }, 1, 0],
              },
            },
            newPrev30Days: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $gte: ["$createdAt", sixtyDaysAgo] },
                      { $lt: ["$createdAt", thirtyDaysAgo] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ])
      .toArray();

    res.json({
      role: role || "all",
      total: row?.total ?? 0,
      active: row?.active ?? 0,
      banned: row?.banned ?? 0,
      provisional: row?.provisional ?? 0,
      duesPaid: row?.duesPaid ?? 0,
      duesPending: row?.duesPending ?? 0,
      duesUnpaid: row?.duesUnpaid ?? 0,
      newLast30Days: row?.newLast30Days ?? 0,
      newPrev30Days: row?.newPrev30Days ?? 0,
      clearancePercent:
        row && row.total > 0
          ? Math.round((row.duesPaid / row.total) * 100)
          : 0,
    });
  } catch (error) {
    console.error("Error fetching user stats:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const reviewMatric = async (req: Request, res: Response) => {
  try {
    const id = routeParam(req.params.id);
    const queryId = asObjectId(id);
    if (!queryId) {
      return res.status(400).json({ message: "Invalid user id" });
    }

    const decision = req.body?.decision;
    if (decision !== "approve" && decision !== "reject") {
      return res
        .status(400)
        .json({ message: "decision must be approve or reject" });
    }

    const collection = userCollection();
    const user = await collection.findOne({ _id: queryId });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const pending =
      typeof user.pendingMatricNumber === "string"
        ? user.pendingMatricNumber.trim()
        : "";
    const currentMatric =
      typeof user.matricNumber === "string" ? user.matricNumber.trim() : "";

    if (decision === "approve" && !pending && !currentMatric) {
      return res.status(400).json({ message: "No matric number to confirm" });
    }

    const update =
      decision === "approve"
        ? {
            matricNumber: pending || currentMatric,
            matricStatus: "confirmed",
            isProvisional: false,
            pendingMatricNumber: "",
          }
        : {
            matricStatus: "needs_correction",
            isProvisional: true,
          };

    await collection.updateOne({ _id: queryId }, { $set: update });

    const io = req.app.get("io");
    io?.emit("notify_user_updated");

    const memberName =
      typeof user.name === "string" && user.name.trim()
        ? user.name.trim()
        : "a student";
    const matricShown =
      decision === "approve" ? pending || currentMatric : "";
    await logActivity(
      (req as any).user.id,
      decision === "approve" ? "Confirmed Matric" : "Flagged Matric",
      decision === "approve"
        ? matricShown
          ? `Confirmed matric number ${matricShown} for ${memberName}.`
          : `Confirmed the matric number for ${memberName}.`
        : `Asked ${memberName} to correct their matric number.`,
    );

    res.json({
      message:
        decision === "approve"
          ? "Matric number confirmed"
          : "Matric number needs correction",
      ...update,
    });
  } catch (error) {
    console.error("Error reviewing matric:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const setAiAccess = async (req: Request, res: Response) => {
  try {
    const id = routeParam(req.params.id);
    const queryId = asObjectId(id);
    if (!queryId) {
      return res.status(400).json({ message: "Invalid user id" });
    }

    const { active, expiresAt } = req.body ?? {};
    if (typeof active !== "boolean") {
      return res.status(400).json({ message: "active must be a boolean" });
    }

    // Keep source "staff" even when revoking so dues auto-heal won't re-open it.
    const update: Record<string, unknown> = {
      aiAccessActive: active,
      aiAccessSource: "staff",
    };
    if (!active) {
      update.aiAccessExpiresAt = null;
    } else if (expiresAt !== undefined && expiresAt !== null && expiresAt !== "") {
      const date = new Date(expiresAt);
      if (Number.isNaN(date.getTime())) {
        return res.status(400).json({ message: "Invalid expiresAt" });
      }
      update.aiAccessExpiresAt = date;
    } else if (!expiresAt) {
      // Staff grant without explicit expiry — clear stale expiry so access stays open.
      update.aiAccessExpiresAt = null;
    }

    const result = await userCollection().updateOne(
      { _id: queryId },
      { $set: update },
    );
    if (result.matchedCount === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const io = req.app.get("io");
    if (io && result.modifiedCount > 0) {
      io.emit("notify_user_updated");
    }

    const target = await userCollection().findOne(
      { _id: queryId },
      { projection: { name: 1 } },
    );
    const memberName =
      typeof target?.name === "string" && target.name.trim()
        ? target.name.trim()
        : "a student";
    await logActivity(
      (req as any).user.id,
      active ? "Granted AI Access" : "Revoked AI Access",
      active
        ? `Turned on AI study access for ${memberName}.`
        : `Turned off AI study access for ${memberName}.`,
    );

    res.json({
      message: active ? "AI access granted" : "AI access revoked",
      aiAccessActive: active,
      aiAccessExpiresAt: update.aiAccessExpiresAt ?? null,
    });
  } catch (error) {
    console.error("Error updating AI access:", error);
    res.status(500).json({ message: "Server error" });
  }
};
