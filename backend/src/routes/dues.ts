import { Router } from "express";
import { optionalAuth, requireAuth } from "../middleware/auth";
import { checkRole } from "../middleware/checkRole";
import { rateLimit } from "../middleware/rateLimit";
import {
  adminQueue,
  listQrScans,
  logQrScan,
  mySubmissions,
  rejectSubmission,
  submitReceipt,
  verifySubmission,
} from "../controllers/dues";

const duesRouter = Router();
const duesStaff = checkRole(["dues_admin", "admin", "superadmin"]);

duesRouter.post(
  "/qr-scan",
  rateLimit({ windowMs: 60_000, max: 30, keyPrefix: "dues-qr" }),
  optionalAuth,
  logQrScan,
);
duesRouter.get("/qr-scans", requireAuth, duesStaff, listQrScans);

duesRouter.post(
  "/",
  requireAuth,
  rateLimit({ windowMs: 60 * 60_000, max: 12, keyPrefix: "dues-submit" }),
  submitReceipt,
);
duesRouter.get("/mine", requireAuth, mySubmissions);
duesRouter.get("/", requireAuth, duesStaff, adminQueue);
duesRouter.post("/:id/verify", requireAuth, duesStaff, verifySubmission);
duesRouter.post("/:id/reject", requireAuth, duesStaff, rejectSubmission);

export default duesRouter;
