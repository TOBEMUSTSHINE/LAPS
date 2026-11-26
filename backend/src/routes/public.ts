import { Router } from "express";
import { findUserByPhone } from "../lib/phoneUser";
import { normalizeNigerianPhone } from "../lib/nigerianPhone";
import {
  getPhysioPulse,
  readPhysioPulseItem,
} from "../controllers/physioPulse";
import {
  listNewsletterSubscribers,
  subscribeNewsletter,
} from "../controllers/newsletter";
import { requireAuth } from "../middleware/auth";
import { checkRole } from "../middleware/checkRole";
import { rateLimit } from "../middleware/rateLimit";

const publicRouter = Router();

const pulseLimiter = rateLimit({
  windowMs: 60_000,
  max: 60,
  keyPrefix: "physio-pulse",
});
const newsletterLimiter = rateLimit({
  windowMs: 60_000,
  max: 8,
  keyPrefix: "newsletter",
});
const phoneCheckLimiter = rateLimit({
  windowMs: 15 * 60_000,
  max: 30,
  keyPrefix: "check-phone",
});

publicRouter.get("/physio-pulse", pulseLimiter, getPhysioPulse);
publicRouter.get("/physio-pulse/read", pulseLimiter, readPhysioPulseItem);
publicRouter.post("/newsletter", newsletterLimiter, subscribeNewsletter);
publicRouter.get(
  "/newsletter",
  requireAuth,
  checkRole(["admin", "superadmin"]),
  listNewsletterSubscribers,
);

/** Check whether a Nigerian phone is free to register. */
publicRouter.post("/check-phone", phoneCheckLimiter, async (req, res) => {
  try {
    const raw = typeof req.body?.phone === "string" ? req.body.phone : "";
    const phone = normalizeNigerianPhone(raw);
    if (!phone) {
      return res.status(400).json({
        available: false,
        message: "Enter a valid Nigerian phone number (e.g. 0803 123 4567)",
      });
    }
    const existing = await findUserByPhone(raw);
    // Keep `available` for signup UX, but use a generic message to reduce
    // helpfulness for casual phone enumeration scrapers.
    if (existing) {
      return res.json({
        available: false,
        message: "Unable to use this phone number. Try another.",
      });
    }
    return res.json({ available: true, phone });
  } catch (error) {
    console.error("check-phone error:", error);
    return res.status(500).json({
      available: false,
      message: "Unable to verify phone number. Try again.",
    });
  }
});

export default publicRouter;
