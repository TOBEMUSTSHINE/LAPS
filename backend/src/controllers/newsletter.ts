import type { Request, Response } from "express";
import NewsletterSubscriber from "../models/newsletterSubscriber";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const subscribeNewsletter = async (req: Request, res: Response) => {
  try {
    const email = String(req.body?.email ?? "")
      .trim()
      .toLowerCase();
    const source = String(req.body?.source ?? "footer").trim() || "footer";

    if (!email || !EMAIL_RE.test(email)) {
      return res.status(400).json({ message: "Enter a valid email address" });
    }

    const existing = await NewsletterSubscriber.findOne({ email });
    if (existing) {
      if (!existing.active) {
        existing.active = true;
        existing.source = source;
        await existing.save();
      }
      return res.json({
        message: "You are already on the LAPS newsletter list.",
        subscriber: existing,
      });
    }

    const subscriber = await NewsletterSubscriber.create({
      email,
      source,
      active: true,
    });

    return res.status(201).json({
      message: "Subscribed. Desk updates will reach this inbox.",
      subscriber,
    });
  } catch (error: any) {
    if (error?.code === 11000) {
      return res.json({
        message: "You are already on the LAPS newsletter list.",
      });
    }
    console.error("subscribeNewsletter error:", error);
    return res.status(500).json({ message: "Unable to subscribe right now" });
  }
};

export const listNewsletterSubscribers = async (
  _req: Request,
  res: Response,
) => {
  try {
    const subscribers = await NewsletterSubscriber.find({ active: true })
      .sort({ createdAt: -1 })
      .limit(500)
      .lean();
    return res.json(subscribers);
  } catch (error) {
    console.error("listNewsletterSubscribers error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
