import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { checkRole } from "../middleware/checkRole";
import { rateLimit } from "../middleware/rateLimit";
import {
  createComplaint,
  listComplaints,
  listMyComplaints,
  updateComplaint,
} from "../controllers/complaints";

const complaintsRouter = Router();
const admins = checkRole(["admin", "superadmin"]);

complaintsRouter.post(
  "/",
  requireAuth,
  rateLimit({ windowMs: 60 * 60_000, max: 8, keyPrefix: "complaint" }),
  createComplaint,
);
complaintsRouter.get("/mine", requireAuth, listMyComplaints);
complaintsRouter.get("/", requireAuth, admins, listComplaints);
complaintsRouter.put("/:id", requireAuth, admins, updateComplaint);

export default complaintsRouter;
