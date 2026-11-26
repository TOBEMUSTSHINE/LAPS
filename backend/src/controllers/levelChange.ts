import type { Request, Response } from "express";
import LevelChangeRequest from "../models/levelChangeRequest";
import { logActivity } from "../lib/activity";
import {
  ACADEMIC_LEVELS,
  isValidAcademicLevel,
} from "../lib/membership";
import { notifyUser } from "../lib/notify";
import { asObjectId, routeParam, userCollection } from "../lib/userRef";

const actor = (req: Request) => asObjectId((req as any).user?.id);

const isStaff = (req: Request) => {
  const role = (req as any).user?.role as string | undefined;
  return (
    role === "admin" ||
    role === "superadmin" ||
    role === "academic_admin" ||
    role === "academic_officer"
  );
};

export const requestLevelChange = async (req: Request, res: Response) => {
  try {
    const userId = actor(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const toLevel = String(req.body?.toLevel || "").trim();
    const note =
      typeof req.body?.note === "string" ? req.body.note.trim().slice(0, 500) : "";

    if (!isValidAcademicLevel(toLevel)) {
      return res.status(400).json({
        message: `Choose a valid level (${ACADEMIC_LEVELS.join(", ")})`,
      });
    }

    const user = await userCollection().findOne({ _id: userId });
    if (!user) return res.status(404).json({ message: "User not found" });

    const fromLevel = String(user.academicLevel || "").trim();
    if (!fromLevel) {
      return res.status(400).json({
        message: "Your profile has no academic level yet. Contact an admin.",
      });
    }
    if (fromLevel === toLevel) {
      return res.status(400).json({ message: "You are already on that level" });
    }

    const existing = await LevelChangeRequest.findOne({
      user: userId,
      status: "pending",
    });
    if (existing) {
      return res.status(409).json({
        message: "You already have a pending level change request",
        request: existing,
      });
    }

    const created = await LevelChangeRequest.create({
      user: userId,
      fromLevel,
      toLevel,
      note,
      status: "pending",
    });

    await logActivity(
      String(userId),
      "Requested level change",
      `Requested academic level change from ${fromLevel} to ${toLevel}.`,
    );

    res.status(201).json(created);
  } catch (error) {
    console.error("requestLevelChange error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const myLevelChange = async (req: Request, res: Response) => {
  try {
    const userId = actor(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const pending = await LevelChangeRequest.findOne({
      user: userId,
      status: "pending",
    }).sort({ createdAt: -1 });
    const recent = await LevelChangeRequest.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(5);
    res.json({ pending, recent });
  } catch (error) {
    console.error("myLevelChange error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const listLevelChanges = async (req: Request, res: Response) => {
  try {
    if (!isStaff(req)) return res.status(403).json({ message: "Forbidden" });
    const status =
      typeof req.query.status === "string" ? req.query.status : "pending";
    const filter = status === "all" ? {} : { status };
    const rows = await LevelChangeRequest.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const ids = rows.map((row) => row.user);
    const people = await userCollection()
      .find(
        { _id: { $in: ids } },
        {
          projection: {
            name: 1,
            email: 1,
            matricNumber: 1,
            academicLevel: 1,
            department: 1,
          },
        },
      )
      .toArray();
    const byId = new Map(people.map((person) => [String(person._id), person]));

    res.json(
      rows.map((row) => ({
        ...row,
        student: byId.get(String(row.user)) ?? null,
      })),
    );
  } catch (error) {
    console.error("listLevelChanges error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const reviewLevelChange = async (req: Request, res: Response) => {
  try {
    if (!isStaff(req)) return res.status(403).json({ message: "Forbidden" });
    const reviewerId = actor(req);
    if (!reviewerId) return res.status(401).json({ message: "Unauthorized" });

    const id = routeParam(req.params.id);
    const decision = req.body?.decision === "approve" ? "approve" : "reject";
    const reviewNote =
      typeof req.body?.note === "string" ? req.body.note.trim().slice(0, 500) : "";

    if (decision === "reject" && !reviewNote) {
      return res.status(400).json({ message: "A rejection note is required" });
    }

    const request = await LevelChangeRequest.findById(id);
    if (!request) return res.status(404).json({ message: "Request not found" });
    if (request.status !== "pending") {
      return res.status(409).json({ message: "Request already reviewed" });
    }

    request.status = decision === "approve" ? "approved" : "rejected";
    request.reviewedBy = reviewerId;
    request.reviewNote = reviewNote || undefined;
    request.reviewedAt = new Date();
    await request.save();

    if (decision === "approve") {
      await userCollection().updateOne(
        { _id: request.user },
        {
          $set: {
            academicLevel: request.toLevel,
            previousAcademicLevel: request.fromLevel,
            academicLevelChangedAt: new Date(),
            academicLevelChangedBy: reviewerId,
          },
        },
      );
    }

    const student = await userCollection().findOne(
      { _id: request.user },
      { projection: { name: 1 } },
    );
    const studentName =
      typeof student?.name === "string" && student.name.trim()
        ? student.name.trim()
        : "a student";

    await notifyUser(
      String(request.user),
      decision === "approve" ? "Level change approved" : "Level change rejected",
      decision === "approve"
        ? `Your academic level is now ${request.toLevel}. AI Study packs will match this level.`
        : `Your request to move to ${request.toLevel} was rejected. ${reviewNote}`,
      "/app/profile",
      "system",
    );

    await logActivity(
      String(reviewerId),
      decision === "approve" ? "Approved level change" : "Rejected level change",
      decision === "approve"
        ? `Moved ${studentName} from ${request.fromLevel} to ${request.toLevel}.`
        : `Rejected level change for ${studentName}.`,
    );

    res.json(request);
  } catch (error) {
    console.error("reviewLevelChange error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
