import type { Request, Response } from "express";
import mongoose from "mongoose";
import { logActivity } from "../lib/activity";
import { OFFICER_ROLES, ROLE_FAMILIES, roleLabel } from "../lib/roles";
import { asObjectId, routeParam, sessionCollection, userCollection } from "../lib/userRef";
import { getCommandState } from "../models/commandState";
import ActivityLog from "../models/activityLog";
import DuesSubmission from "../models/duesSubmission";
import Election from "../models/election";
import Event from "../models/event";
import AiStudyMaterial from "../models/aiStudyMaterial";
import AiProcessingJob from "../models/aiProcessingJob";
import StudyProgress from "../models/studyProgress";
import PushSubscription from "../models/pushSubscription";
import LevelChangeRequest from "../models/levelChangeRequest";
import Article from "../models/article";
import NewsletterSubscriber from "../models/newsletterSubscriber";

function isSuper(req: Request) {
  return String((req as any).user?.role || "") === "superadmin";
}

function actorId(req: Request) {
  return String((req as any).user?.id || "");
}

export const getPulse = async (req: Request, res: Response) => {
  try {
    const now = new Date();
    const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const users = userCollection();
    const [
      studentTotal,
      provisional,
      duesPaid,
      duesPending,
      duesUnpaid,
      aiActive,
      lockedAccounts,
      newLast7d,
      officerCounts,
      pendingReceipts,
      openElections,
      upcomingEvents,
      publishedPacks,
      failedJobs,
      activeSessions,
      pushSubs,
      pendingLevelChanges,
      recentActivity,
      command,
    ] = await Promise.all([
      users.countDocuments({
        role: { $in: ["student", "user"] },
      }),
      users.countDocuments({
        role: { $in: ["student", "user"] },
        $or: [{ isProvisional: true }, { matricStatus: "provisional" }],
      }),
      users.countDocuments({
        role: { $in: ["student", "user"] },
        duesStatus: "paid",
      }),
      users.countDocuments({
        role: { $in: ["student", "user"] },
        duesStatus: "pending",
      }),
      users.countDocuments({
        role: { $in: ["student", "user"] },
        $or: [
          { duesStatus: "unpaid" },
          { duesStatus: { $exists: false } },
          { duesStatus: null },
        ],
      }),
      users.countDocuments({ aiAccessActive: true }),
      users.countDocuments({
        lockUntil: { $gt: now },
      }),
      users.countDocuments({
        role: { $in: ["student", "user"] },
        createdAt: { $gte: weekAgo },
      }),
      users
        .aggregate<{ _id: string; count: number }>([
          { $match: { role: { $in: [...OFFICER_ROLES, "admin", "superadmin", "chat_moderator"] } } },
          { $group: { _id: "$role", count: { $sum: 1 } } },
        ])
        .toArray(),
      DuesSubmission.countDocuments({ status: "pending" }),
      Election.countDocuments({ status: { $in: ["open", "draft"] } }),
      Event.countDocuments({ startAt: { $gte: now } }),
      AiStudyMaterial.countDocuments({
        status: { $in: ["ready", "published"] },
      }),
      AiProcessingJob.countDocuments({ status: "failed" }),
      sessionCollection().countDocuments({
        expiresAt: { $gt: now },
      }),
      PushSubscription.countDocuments({}).catch(() => 0),
      LevelChangeRequest.countDocuments({ status: "pending" }).catch(() => 0),
      ActivityLog.find({ createdAt: { $gte: dayAgo } })
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
      getCommandState(),
    ]);

    const clearancePercent =
      studentTotal > 0 ? Math.round((duesPaid / studentTotal) * 100) : 0;

    // Real 7-day series for dashboard charts (no mock)
    const dayKeys: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      dayKeys.push(d.toISOString().slice(0, 10));
    }
    const firstKey = dayKeys[0] ?? new Date().toISOString().slice(0, 10);
    const weekStart = new Date(`${firstKey}T00:00:00.000Z`);

    const [signupDays, verifiedDays, activityDays, newPrev7d] =
      await Promise.all([
        users
          .aggregate<{ _id: string; count: number }>([
            {
              $match: {
                role: { $in: ["student", "user"] },
                createdAt: { $gte: weekStart },
              },
            },
            {
              $group: {
                _id: {
                  $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
                },
                count: { $sum: 1 },
              },
            },
          ])
          .toArray(),
        DuesSubmission.aggregate<{ _id: string; count: number }>([
          {
            $match: {
              status: "verified",
              $or: [
                { reviewedAt: { $gte: weekStart } },
                {
                  reviewedAt: { $exists: false },
                  updatedAt: { $gte: weekStart },
                },
              ],
            },
          },
          {
            $group: {
              _id: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: { $ifNull: ["$reviewedAt", "$updatedAt"] },
                },
              },
              count: { $sum: 1 },
            },
          },
        ]),
        ActivityLog.aggregate<{ _id: string; count: number }>([
          { $match: { createdAt: { $gte: weekStart } } },
          {
            $group: {
              _id: {
                $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
              },
              count: { $sum: 1 },
            },
          },
        ]),
        users.countDocuments({
          role: { $in: ["student", "user"] },
          createdAt: {
            $gte: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000),
            $lt: weekAgo,
          },
        }),
      ]);

    const mapCount = (rows: { _id: string; count: number }[]) => {
      const m = new Map(rows.map((r) => [r._id, r.count]));
      return dayKeys.map((key) => {
        const date = new Date(key + "T12:00:00");
        return {
          date: key,
          label: date.toLocaleDateString(undefined, { weekday: "short" }),
          count: m.get(key) ?? 0,
        };
      });
    };

    const signupSeries = mapCount(signupDays);
    const verifiedSeries = mapCount(verifiedDays);
    const activitySeries = mapCount(activityDays);
    const signupDelta = newLast7d - newPrev7d;

    const seats = [
      {
        key: "content",
        label: "Editor-in-Chief",
        roles: ROLE_FAMILIES.content,
      },
      {
        key: "academic",
        label: "Academic Officer",
        roles: ROLE_FAMILIES.academic,
      },
      {
        key: "election",
        label: "Electoral Commissioner",
        roles: ROLE_FAMILIES.election,
      },
      {
        key: "dues",
        label: "Finance Secretary",
        roles: ROLE_FAMILIES.dues,
      },
      {
        key: "chat",
        label: "Chat Moderator",
        roles: ROLE_FAMILIES.chat,
      },
      {
        key: "admin",
        label: "Admins",
        roles: ROLE_FAMILIES.admin,
      },
    ].map((seat) => {
      const count = officerCounts
        .filter((row) => (seat.roles as readonly string[]).includes(row._id))
        .reduce((sum, row) => sum + row.count, 0);
      return { ...seat, count, filled: count > 0 };
    });

    // Health score 0–100
    const engagement = Math.min(100, Math.round((aiActive / Math.max(studentTotal, 1)) * 100));
    const incidentPenalty = Math.min(
      40,
      lockedAccounts * 4 + failedJobs * 5 + pendingReceipts,
    );
    const health = Math.max(
      0,
      Math.min(
        100,
        Math.round(clearancePercent * 0.45 + engagement * 0.25 + 30 - incidentPenalty * 0.3),
      ),
    );

    const briefingParts: string[] = [];
    if (pendingReceipts)
      briefingParts.push(`${pendingReceipts} dues receipt${pendingReceipts === 1 ? "" : "s"} awaiting review`);
    if (lockedAccounts)
      briefingParts.push(`${lockedAccounts} locked account${lockedAccounts === 1 ? "" : "s"}`);
    if (pendingLevelChanges)
      briefingParts.push(`${pendingLevelChanges} level-change request${pendingLevelChanges === 1 ? "" : "s"}`);
    if (failedJobs)
      briefingParts.push(`${failedJobs} failed AI job${failedJobs === 1 ? "" : "s"}`);
    if (openElections)
      briefingParts.push(`${openElections} election${openElections === 1 ? "" : "s"} in flight`);
    const briefing =
      briefingParts.length > 0
        ? `Focus today: ${briefingParts.join("; ")}.`
        : "Association pulse is calm — no urgent queues.";

    res.json({
      generatedAt: now.toISOString(),
      kpis: {
        students: studentTotal,
        provisional,
        duesPaid,
        duesPending,
        duesUnpaid,
        clearancePercent,
        aiActive,
        lockedAccounts,
        newLast7d,
        pendingReceipts,
        openElections,
        upcomingEvents,
        publishedPacks,
        failedJobs,
        activeSessions,
        pushSubs,
        pendingLevelChanges,
        health,
      },
      seats,
      series: {
        window: "7d",
        signups: signupSeries,
        duesVerified: verifiedSeries,
        activity: activitySeries,
        signupDelta,
        newPrev7d,
      },
      mix: {
        duesPaid,
        duesPending,
        duesUnpaid,
        provisional,
        aiActive,
        aiInactive: Math.max(0, studentTotal - aiActive),
        filledSeats: seats.filter((s) => s.filled).length,
        totalSeats: seats.length,
      },
      briefing,
      lockdown: command.lockdown,
      banner: command.banner,
      flags: command.flags,
      notes: (command.notes || []).slice(-5).reverse(),
      recentActivity: recentActivity.map((row) => ({
        id: String(row._id),
        action: row.action,
        details: row.details,
        createdAt: row.createdAt,
        user: row.user,
      })),
      viewerIsSuperadmin: isSuper(req),
    });
  } catch (error) {
    console.error("getPulse error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getAttention = async (_req: Request, res: Response) => {
  try {
    const now = new Date();
    const items: Array<{
      id: string;
      severity: "danger" | "warning" | "info";
      title: string;
      detail: string;
      href: string;
      count?: number;
    }> = [];

    const [
      pendingReceipts,
      locked,
      pendingLevels,
      failedJobs,
      draftElections,
      draftArticles,
    ] = await Promise.all([
      DuesSubmission.countDocuments({ status: "pending" }),
      userCollection().countDocuments({ lockUntil: { $gt: now } }),
      LevelChangeRequest.countDocuments({ status: "pending" }).catch(() => 0),
      AiProcessingJob.countDocuments({ status: "failed" }),
      Election.countDocuments({ status: "draft" }),
      Article.countDocuments({ status: "draft" }),
    ]);

    if (pendingReceipts > 0) {
      items.push({
        id: "dues-pending",
        severity: pendingReceipts > 10 ? "danger" : "warning",
        title: "Dues receipts waiting",
        detail: `${pendingReceipts} submission${pendingReceipts === 1 ? "" : "s"} need verification.`,
        href: "/dues-verification",
        count: pendingReceipts,
      });
    }
    if (locked > 0) {
      items.push({
        id: "locked-accounts",
        severity: "danger",
        title: "Locked accounts",
        detail: `${locked} member${locked === 1 ? "" : "s"} currently locked out.`,
        href: "/laps-command?panel=security",
        count: locked,
      });
    }
    if (pendingLevels > 0) {
      items.push({
        id: "level-changes",
        severity: "warning",
        title: "Level change queue",
        detail: `${pendingLevels} request${pendingLevels === 1 ? "" : "s"} pending academic review.`,
        href: "/students",
        count: pendingLevels,
      });
    }
    if (failedJobs > 0) {
      items.push({
        id: "ai-jobs",
        severity: "warning",
        title: "AI processing failures",
        detail: `${failedJobs} job${failedJobs === 1 ? "" : "s"} failed — check AI Study ops.`,
        href: "/laps-ai-study",
        count: failedJobs,
      });
    }
    if (draftElections > 0) {
      items.push({
        id: "draft-elections",
        severity: "info",
        title: "Draft elections",
        detail: `${draftElections} election${draftElections === 1 ? "" : "s"} still in draft.`,
        href: "/laps-elections",
        count: draftElections,
      });
    }
    if (draftArticles > 0) {
      items.push({
        id: "draft-articles",
        severity: "info",
        title: "Unpublished articles",
        detail: `${draftArticles} draft${draftArticles === 1 ? "" : "s"} in the editorial queue.`,
        href: "/laps-articles",
        count: draftArticles,
      });
    }

    if (items.length === 0) {
      items.push({
        id: "all-clear",
        severity: "info",
        title: "All clear",
        detail: "No urgent queues. Keep monitoring the pulse.",
        href: "/laps-command",
      });
    }

    res.json({ items });
  } catch (error) {
    console.error("getAttention error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getHealth = async (_req: Request, res: Response) => {
  try {
    const mongoOk = mongoose.connection.readyState === 1;
    let mongoPingMs: number | null = null;
    if (mongoOk) {
      const started = Date.now();
      try {
        await mongoose.connection.db?.admin().ping();
        mongoPingMs = Date.now() - started;
      } catch {
        mongoPingMs = null;
      }
    }

    const deps = {
      mongo: mongoOk,
      betterAuth: Boolean(process.env.BETTER_AUTH_SECRET || process.env.BETTER_AUTH_URL),
      uploadthing: Boolean(
        process.env.UPLOADTHING_TOKEN || process.env.UPLOADTHING_SECRET,
      ),
      webPush: Boolean(
        process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY,
      ),
      groq: Boolean(process.env.GROQ_API_KEY),
      frontendUrl: Boolean(process.env.FRONTEND_URL),
    };

    const newsletter = await NewsletterSubscriber.countDocuments({}).catch(
      () => 0,
    );

    res.json({
      checkedAt: new Date().toISOString(),
      mongoOk,
      mongoPingMs,
      deps,
      newsletterSubscribers: newsletter,
    });
  } catch (error) {
    console.error("getHealth error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateLockdown = async (req: Request, res: Response) => {
  try {
    if (!isSuper(req)) {
      return res.status(403).json({ message: "Superadmin only" });
    }
    const confirm = String(req.body?.confirm || "");
    if (confirm !== "LOCKDOWN") {
      return res
        .status(400)
        .json({ message: 'Type LOCKDOWN to confirm emergency toggles' });
    }
    const next = req.body?.lockdown ?? {};
    const state = await getCommandState();
    state.lockdown = {
      registration: Boolean(next.registration),
      chat: Boolean(next.chat),
      ai: Boolean(next.ai),
      voting: Boolean(next.voting),
    };
    await state.save();
    await logActivity(
      actorId(req),
      "Command lockdown updated",
      JSON.stringify(state.lockdown),
    );
    res.json({ lockdown: state.lockdown });
  } catch (error) {
    console.error("updateLockdown error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateFlags = async (req: Request, res: Response) => {
  try {
    if (!isSuper(req) && String((req as any).user?.role) !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }
    const next = req.body?.flags ?? {};
    const state = await getCommandState();
    state.flags = {
      duesAmnesty: Boolean(next.duesAmnesty ?? state.flags?.duesAmnesty),
      maintenanceMode: Boolean(
        next.maintenanceMode ?? state.flags?.maintenanceMode,
      ),
      quietHours: Boolean(next.quietHours ?? state.flags?.quietHours),
    };
    await state.save();
    await logActivity(
      actorId(req),
      "Command flags updated",
      JSON.stringify(state.flags),
    );
    res.json({ flags: state.flags });
  } catch (error) {
    console.error("updateFlags error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateBanner = async (req: Request, res: Response) => {
  try {
    const { message, severity, active, expiresAt } = req.body ?? {};
    const state = await getCommandState();
    state.banner = {
      message: String(message ?? state.banner?.message ?? "").slice(0, 280),
      severity: ["info", "warning", "danger"].includes(severity)
        ? severity
        : state.banner?.severity || "info",
      active: Boolean(active),
      expiresAt: expiresAt ? new Date(expiresAt) : null,
    };
    await state.save();
    await logActivity(
      actorId(req),
      "Student banner updated",
      state.banner.message || "(cleared)",
    );
    res.json({ banner: state.banner });
  } catch (error) {
    console.error("updateBanner error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const upsertNote = async (req: Request, res: Response) => {
  try {
    const body = String(req.body?.body || "").trim();
    if (!body) return res.status(400).json({ message: "Note required" });
    const state = await getCommandState();
    state.notes.push({
      body: body.slice(0, 2000),
      updatedBy: actorId(req),
      updatedAt: new Date(),
    });
    // keep last 20
    if (state.notes.length > 20) {
      state.notes = state.notes.slice(-20);
    }
    await state.save();
    res.json({ notes: state.notes.slice(-5).reverse() });
  } catch (error) {
    console.error("upsertNote error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const listLockedUsers = async (_req: Request, res: Response) => {
  try {
    const now = new Date();
    const rows = await userCollection()
      .find(
        { lockUntil: { $gt: now } },
        {
          projection: {
            name: 1,
            email: 1,
            phone: 1,
            lockUntil: 1,
            lockTier: 1,
            loginAttempts: 1,
            academicLevel: 1,
            role: 1,
          },
        },
      )
      .limit(100)
      .toArray();
    res.json(
      rows.map((u) => ({
        id: String(u._id),
        name: u.name,
        email: u.email,
        phone: u.phone,
        lockUntil: u.lockUntil,
        lockTier: u.lockTier,
        loginAttempts: u.loginAttempts,
        academicLevel: u.academicLevel,
        role: u.role,
      })),
    );
  } catch (error) {
    console.error("listLockedUsers error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const unlockUser = async (req: Request, res: Response) => {
  try {
    const id = routeParam(req.params.id);
    const oid = asObjectId(id);
    if (!oid) return res.status(400).json({ message: "Invalid user id" });
    const reason = String(req.body?.reason || "Unlocked from Command Center");
    await userCollection().updateOne(
      { _id: oid },
      {
        $set: { loginAttempts: 0, lockTier: 0 },
        $unset: { lockUntil: "" },
      },
    );
    await logActivity(actorId(req), "Unlocked member account", reason);
    res.json({ message: "Account unlocked" });
  } catch (error) {
    console.error("unlockUser error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const setAiAccess = async (req: Request, res: Response) => {
  try {
    const id = routeParam(req.params.id);
    const oid = asObjectId(id);
    if (!oid) return res.status(400).json({ message: "Invalid user id" });
    const active = Boolean(req.body?.active);
    const reason = String(req.body?.reason || "").trim() || "Command Center";
    await userCollection().updateOne(
      { _id: oid },
      {
        $set: {
          aiAccessActive: active,
          aiAccessSource: "staff",
          ...(active
            ? { aiAccessGrantedAt: new Date() }
            : { aiAccessRevokedAt: new Date() }),
        },
      },
    );
    await logActivity(
      actorId(req),
      active ? "Granted AI Study access" : "Revoked AI Study access",
      `${id} · ${reason}`,
    );
    res.json({ message: active ? "AI access granted" : "AI access revoked" });
  } catch (error) {
    console.error("setAiAccess error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getPublicBanner = async (_req: Request, res: Response) => {
  try {
    const state = await getCommandState();
    const banner = state.banner;
    const expired =
      banner?.expiresAt && new Date(banner.expiresAt).getTime() < Date.now();
    if (!banner?.active || expired || !banner.message) {
      return res.json({ active: false, message: "", severity: "info" });
    }
    res.json({
      active: true,
      message: banner.message,
      severity: banner.severity,
      expiresAt: banner.expiresAt,
    });
  } catch (error) {
    console.error("getPublicBanner error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const revokeAllSessionsForUser = async (req: Request, res: Response) => {
  try {
    if (!isSuper(req)) {
      return res.status(403).json({ message: "Superadmin only" });
    }
    const id = routeParam(req.params.id);
    if (!id) return res.status(400).json({ message: "Invalid user id" });
    const result = await sessionCollection().deleteMany({ userId: id });
    await logActivity(
      actorId(req),
      "Revoked all sessions for member",
      `${id} · ${result.deletedCount} session(s)`,
    );
    res.json({ message: `Revoked ${result.deletedCount} session(s)` });
  } catch (error) {
    console.error("revokeAllSessionsForUser error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const roleCoverage = async (_req: Request, res: Response) => {
  try {
    const rows = await userCollection()
      .aggregate<{ _id: string; count: number }>([
        {
          $match: {
            role: {
              $in: [
                ...OFFICER_ROLES,
                "admin",
                "superadmin",
                "chat_moderator",
                "student",
              ],
            },
          },
        },
        { $group: { _id: "$role", count: { $sum: 1 } } },
      ])
      .toArray();
    res.json({
      roles: rows.map((r) => ({
        role: r._id,
        label: roleLabel(r._id),
        count: r.count,
      })),
    });
  } catch (error) {
    console.error("roleCoverage error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/** Lightweight study progress snapshot for command overview. */
export const academicPulse = async (_req: Request, res: Response) => {
  try {
    const [progressCount, materials] = await Promise.all([
      StudyProgress.countDocuments({}).catch(() => 0),
      AiStudyMaterial.countDocuments({}).catch(() => 0),
    ]);
    res.json({ progressRecords: progressCount, materials });
  } catch (error) {
    console.error("academicPulse error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
