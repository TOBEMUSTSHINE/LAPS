import type { Request, Response } from "express";
import SponsorshipEnquiry from "../models/sponsorshipEnquiry";
import { routeParam } from "../lib/userRef";
import { notifyAllAdmins } from "../lib/notify";

export const createEnquiry = async (req: Request, res: Response) => {
  try {
    const { name, email, organization, phone, packageInterest, message } = req.body ?? {};
    if (!name || !email || !message) {
      return res.status(400).json({ message: "Name, email, and message are required" });
    }
    const enquiry = await SponsorshipEnquiry.create({
      name,
      email,
      organization,
      phone,
      packageInterest,
      message,
    });

    const lane = typeof packageInterest === "string" && packageInterest.trim()
      ? packageInterest.trim()
      : "General support";
    const org =
      typeof organization === "string" && organization.trim()
        ? ` · ${organization.trim()}`
        : "";
    try {
      await notifyAllAdmins(
        "New sponsorship enquiry",
        `${name}${org} enquired about ${lane}.`,
        "/laps-sponsorship",
        "alert",
      );
    } catch (notifyError) {
      console.error("sponsorship notifyAdmins error:", notifyError);
    }

    res.status(201).json(enquiry);
  } catch (error) {
    console.error("createEnquiry error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const listEnquiries = async (req: Request, res: Response) => {
  try {
    const filter: Record<string, unknown> = {};
    if (typeof req.query.status === "string" && req.query.status !== "all") {
      filter.status = req.query.status;
    }
    const enquiries = await SponsorshipEnquiry.find(filter).sort({ createdAt: -1 }).limit(200);
    res.json(enquiries);
  } catch (error) {
    console.error("listEnquiries error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateEnquiry = async (req: Request, res: Response) => {
  try {
    const allowedStatus = ["new", "reviewing", "accepted", "declined"];
    const patch: Record<string, unknown> = {};
    if (req.body?.status !== undefined) {
      if (!allowedStatus.includes(req.body.status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      patch.status = req.body.status;
    }
    if (typeof req.body?.adminNote === "string") patch.adminNote = req.body.adminNote;
    const enquiry = await SponsorshipEnquiry.findByIdAndUpdate(
      routeParam(req.params.id),
      patch,
      { returnDocument: "after" },
    );
    if (!enquiry) return res.status(404).json({ message: "Enquiry not found" });
    res.json(enquiry);
  } catch (error) {
    console.error("updateEnquiry error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
