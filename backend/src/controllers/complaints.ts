import type { Request, Response } from "express";
import Complaint, {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
  type ComplaintCategory,
  type ComplaintStatus,
} from "../models/complaint";
import { asObjectId, routeParam } from "../lib/userRef";
import { notifyAllAdmins } from "../lib/notify";

/** Fields safe for admin inbox — never includes submittedBy. */
const ADMIN_SAFE_FIELDS =
  "_id category subject message status adminNote createdAt updatedAt";

/** Student history — no internal staff notes. */
const STUDENT_SAFE_FIELDS =
  "_id category subject message status createdAt updatedAt";

function categoryLabel(category: string) {
  return category.charAt(0).toUpperCase() + category.slice(1);
}

export const createComplaint = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user as { id?: string; _id?: string } | undefined;
    const userId = user?.id || user?._id;
    const submitterId = asObjectId(userId);
    if (!submitterId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const categoryRaw = String(req.body?.category ?? "").trim().toLowerCase();
    const message = String(req.body?.message ?? "").trim();
    const subjectRaw = String(req.body?.subject ?? "").trim();

    if (!COMPLAINT_CATEGORIES.includes(categoryRaw as ComplaintCategory)) {
      return res.status(400).json({ message: "Invalid category" });
    }
    const category = categoryRaw as ComplaintCategory;
    if (!message || message.length < 10) {
      return res
        .status(400)
        .json({ message: "Please describe your concern in at least 10 characters" });
    }
    if (message.length > 4000) {
      return res.status(400).json({ message: "Message is too long" });
    }
    if (subjectRaw.length > 120) {
      return res.status(400).json({ message: "Subject is too long" });
    }

    const dayAgo = new Date(Date.now() - 24 * 60 * 60_000);
    const recentCount = await Complaint.countDocuments({
      submittedBy: submitterId,
      createdAt: { $gte: dayAgo },
    });
    if (recentCount >= 5) {
      return res.status(429).json({
        message: "You can submit up to 5 complaints per day. Please try again later.",
      });
    }

    const complaint = await Complaint.create({
      submittedBy: submitterId,
      category,
      subject: subjectRaw || undefined,
      message,
    });

    const preview =
      message.length > 120 ? `${message.slice(0, 117)}…` : message;
    try {
      await notifyAllAdmins(
        "New anonymous complaint",
        `${categoryLabel(category)}${subjectRaw ? ` · ${subjectRaw}` : ""}: ${preview}`,
        "/laps-complaints",
        "alert",
      );
    } catch (notifyError) {
      console.error("complaint notifyAdmins error:", notifyError);
    }

    // Never echo submitter identity back — even to the student payload shape
    // is fine without submittedBy.
    res.status(201).json({
      _id: complaint._id,
      category: complaint.category,
      subject: complaint.subject,
      message: complaint.message,
      status: complaint.status,
      createdAt: complaint.createdAt,
      updatedAt: complaint.updatedAt,
      anonymous: true,
    });
  } catch (error) {
    console.error("createComplaint error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/** Student: only their own submissions (private history). */
export const listMyComplaints = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user as { id?: string; _id?: string } | undefined;
    const userId = user?.id || user?._id;
    const submitterId = asObjectId(userId);
    if (!submitterId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const complaints = await Complaint.find({ submittedBy: submitterId })
      .select(STUDENT_SAFE_FIELDS)
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(complaints);
  } catch (error) {
    console.error("listMyComplaints error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/** Admin / superadmin: anonymous inbox — identity fields never selected. */
export const listComplaints = async (req: Request, res: Response) => {
  try {
    const filter: Record<string, unknown> = {};
    if (typeof req.query.status === "string" && req.query.status !== "all") {
      if (!COMPLAINT_STATUSES.includes(req.query.status as ComplaintStatus)) {
        return res.status(400).json({ message: "Invalid status filter" });
      }
      filter.status = req.query.status;
    }
    if (typeof req.query.category === "string" && req.query.category !== "all") {
      if (!COMPLAINT_CATEGORIES.includes(req.query.category as ComplaintCategory)) {
        return res.status(400).json({ message: "Invalid category filter" });
      }
      filter.category = req.query.category;
    }

    const complaints = await Complaint.find(filter)
      .select(ADMIN_SAFE_FIELDS)
      .sort({ createdAt: -1 })
      .limit(200);

    res.json(
      complaints.map((item) => ({
        ...item.toObject(),
        anonymous: true,
      })),
    );
  } catch (error) {
    console.error("listComplaints error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateComplaint = async (req: Request, res: Response) => {
  try {
    const patch: Record<string, unknown> = {};
    if (req.body?.status !== undefined) {
      if (!COMPLAINT_STATUSES.includes(req.body.status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      patch.status = req.body.status;
    }
    if (typeof req.body?.adminNote === "string") {
      const note = req.body.adminNote.trim();
      if (note.length > 2000) {
        return res.status(400).json({ message: "Admin note is too long" });
      }
      patch.adminNote = note;
    }

    if (Object.keys(patch).length === 0) {
      return res.status(400).json({ message: "Nothing to update" });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      routeParam(req.params.id),
      patch,
      { returnDocument: "after" },
    ).select(ADMIN_SAFE_FIELDS);

    if (!complaint) return res.status(404).json({ message: "Complaint not found" });

    res.json({
      ...complaint.toObject(),
      anonymous: true,
    });
  } catch (error) {
    console.error("updateComplaint error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
