import type { Request, Response } from "express";
import DuesSubmission from "../models/duesSubmission";
import DuesQrScan from "../models/duesQrScan";
import PlatformSettings from "../models/platformSettings";
import { logActivity } from "../lib/activity";
import {
  grantAiAccessFromDues,
  revokeAiAccessAfterDuesLoss,
} from "../lib/aiAccess";
import { notifyUser } from "../lib/notify";
import { getIO } from "../lib/socket";
import { asObjectId, routeParam, userCollection } from "../lib/userRef";

const reviewer = (req: Request) => asObjectId((req as any).user?.id);

function clientIp(req: Request) {
  const xf = req.headers["x-forwarded-for"];
  const forwarded = typeof xf === "string" ? xf.split(",")[0]?.trim() : "";
  const raw =
    forwarded ||
    (typeof req.headers["x-real-ip"] === "string"
      ? req.headers["x-real-ip"]
      : "") ||
    req.ip ||
    req.socket.remoteAddress ||
    "unknown";
  // Normalize IPv6-mapped IPv4 (::ffff:1.2.3.4)
  return String(raw).replace(/^::ffff:/i, "");
}

export const submitReceipt = async (req: Request, res: Response) => {
  try {
    const userId = reviewer(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { receiptUrl, amount, reference, bankName, academicSession, currency } =
      req.body ?? {};
    if (!receiptUrl || typeof receiptUrl !== "string") {
      return res.status(400).json({ message: "Receipt URL is required" });
    }

    const settings = await PlatformSettings.findOne().lean();
    const resolvedAmount =
      typeof amount === "number" ? amount : Number(amount ?? settings?.duesAmount);
    if (!Number.isFinite(resolvedAmount) || resolvedAmount < 0) {
      return res.status(400).json({ message: "A valid amount is required" });
    }

    const submission = await DuesSubmission.create({
      user: userId,
      amount: resolvedAmount,
      currency: currency || settings?.duesCurrency || "NGN",
      receiptUrl,
      bankName: bankName || settings?.bankName,
      reference,
      academicSession: academicSession || settings?.duesSession,
      status: "pending",
    });

    // Mark membership as under review until a dues officer verifies the receipt
    await userCollection().updateOne(
      { _id: userId },
      { $set: { duesStatus: "pending" } },
    );

    res.status(201).json(submission);
  } catch (error) {
    console.error("submitReceipt error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const mySubmissions = async (req: Request, res: Response) => {
  try {
    const userId = reviewer(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const submissions = await DuesSubmission.find({ user: userId }).sort({
      createdAt: -1,
    });
    res.json(submissions);
  } catch (error) {
    console.error("mySubmissions error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const adminQueue = async (req: Request, res: Response) => {
  try {
    const status =
      typeof req.query.status === "string" ? req.query.status : "pending";
    const filter =
      status === "all" ? {} : { status };
    const submissions = await DuesSubmission.find(filter)
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    const ids = submissions.map((item) => item.user);
    const people = await userCollection()
      .find(
        { _id: { $in: ids } },
        { projection: { name: 1, email: 1, matricNumber: 1, duesStatus: 1 } },
      )
      .toArray();
    const byId = new Map(people.map((person) => [String(person._id), person]));

    res.json(
      submissions.map((item) => ({
        ...item,
        student: byId.get(String(item.user)) ?? null,
      })),
    );
  } catch (error) {
    console.error("adminQueue error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const review = async (
  req: Request,
  res: Response,
  status: "verified" | "rejected",
) => {
  const id = routeParam(req.params.id);
  const oid = asObjectId(id);
  const actor = reviewer(req);
  if (!oid || !actor) {
    return res.status(400).json({ message: "Invalid submission" });
  }
  const { note } = req.body ?? {};
  if (status === "rejected" && (!note || typeof note !== "string")) {
    return res.status(400).json({ message: "A rejection note is required" });
  }

  const submission = await DuesSubmission.findById(oid);
  if (!submission) return res.status(404).json({ message: "Submission not found" });
  if (submission.status !== "pending") {
    return res.status(409).json({ message: "Submission has already been reviewed" });
  }

  submission.status = status;
  submission.reviewedBy = actor;
  submission.reviewNote = typeof note === "string" ? note : undefined;
  submission.reviewedAt = new Date();
  await submission.save();

  const studentId = submission.user;
  if (status === "verified") {
    await grantAiAccessFromDues(studentId);
  } else {
    const stillVerified = await DuesSubmission.exists({
      user: studentId,
      status: "verified",
    });
    if (!stillVerified) {
      await revokeAiAccessAfterDuesLoss(studentId);
    }
  }

  try {
    getIO().emit("notify_user_updated");
  } catch {
    // Socket may be unavailable during tests / cold start
  }

  const approved = status === "verified";
  const student = await userCollection().findOne(
    { _id: studentId },
    { projection: { name: 1 } },
  );
  const studentName =
    typeof student?.name === "string" && student.name.trim()
      ? student.name.trim()
      : "a student";

  await notifyUser(
    String(studentId),
    approved ? "Dues verified" : "Dues receipt rejected",
    approved
      ? "Your association dues are verified. AI Study is now unlocked for your academic level."
      : `Your dues receipt was rejected. ${note}`,
    approved ? "/app/ai-study" : "/app/dues",
    "dues",
  );
  await logActivity(
    String(actor),
    approved ? "Verified dues" : "Rejected dues",
    approved
      ? `Verified dues for ${studentName}, marked paid, and granted AI Study access.`
      : `Rejected the dues receipt for ${studentName}.`,
  );

  res.json(submission);
};

export const verifySubmission = async (req: Request, res: Response) => {
  try {
    await review(req, res, "verified");
  } catch (error) {
    console.error("verifySubmission error:", error);
    if (!res.headersSent) res.status(500).json({ message: "Server error" });
  }
};

export const rejectSubmission = async (req: Request, res: Response) => {
  try {
    await review(req, res, "rejected");
  } catch (error) {
    console.error("rejectSubmission error:", error);
    if (!res.headersSent) res.status(500).json({ message: "Server error" });
  }
};

/** Public: log a dues QR /pay page open (optional session for person details). */
export const logQrScan = async (req: Request, res: Response) => {
  try {
    const ip = clientIp(req);
    const userAgent =
      typeof req.headers["user-agent"] === "string"
        ? req.headers["user-agent"].slice(0, 500)
        : "";
    const referrer =
      typeof req.body?.referrer === "string"
        ? req.body.referrer.slice(0, 500)
        : typeof req.headers.referer === "string"
          ? req.headers.referer.slice(0, 500)
          : "";
    const path =
      typeof req.body?.path === "string" && req.body.path.startsWith("/")
        ? req.body.path.slice(0, 120)
        : "/pay";
    const userId = asObjectId((req as any).user?.id);

    const scan = await DuesQrScan.create({
      ip,
      userAgent,
      user: userId || null,
      path,
      referrer,
    });

    res.status(201).json({
      _id: scan._id,
      ip: scan.ip,
      createdAt: scan.createdAt,
    });
  } catch (error) {
    console.error("logQrScan error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const listQrScans = async (req: Request, res: Response) => {
  try {
    const limit = Math.min(
      200,
      Math.max(1, Number(req.query.limit) || 50),
    );
    const [total, uniqueIps, identified, recent] = await Promise.all([
      DuesQrScan.countDocuments(),
      DuesQrScan.distinct("ip"),
      DuesQrScan.countDocuments({ user: { $ne: null } }),
      DuesQrScan.find().sort({ createdAt: -1 }).limit(limit).lean(),
    ]);

    const userIds = recent
      .map((row) => row.user)
      .filter(Boolean) as import("mongoose").Types.ObjectId[];
    const people =
      userIds.length > 0
        ? await userCollection()
            .find(
              { _id: { $in: userIds } },
              {
                projection: {
                  name: 1,
                  email: 1,
                  phone: 1,
                  matricNumber: 1,
                  academicLevel: 1,
                  department: 1,
                  duesStatus: 1,
                },
              },
            )
            .toArray()
        : [];
    const byId = new Map(people.map((person) => [String(person._id), person]));

    res.json({
      totals: {
        scans: total,
        uniqueIps: uniqueIps.length,
        identified,
        anonymous: Math.max(0, total - identified),
      },
      scans: recent.map((row) => ({
        ...row,
        person: row.user ? byId.get(String(row.user)) ?? null : null,
      })),
    });
  } catch (error) {
    console.error("listQrScans error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
