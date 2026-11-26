import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { checkRole } from "../middleware/checkRole";
import { rateLimit } from "../middleware/rateLimit";
import {
  createEnquiry,
  listEnquiries,
  updateEnquiry,
} from "../controllers/sponsorship";

const sponsorshipRouter = Router();
const admins = checkRole(["admin", "superadmin"]);

sponsorshipRouter.post(
  "/",
  rateLimit({ windowMs: 60 * 60_000, max: 8, keyPrefix: "sponsorship" }),
  createEnquiry,
);
sponsorshipRouter.get("/", requireAuth, admins, listEnquiries);
sponsorshipRouter.put("/:id", requireAuth, admins, updateEnquiry);

export default sponsorshipRouter;
