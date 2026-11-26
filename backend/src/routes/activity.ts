import express from "express";

const activityLogRouter = express.Router();

import { requireAuth } from "../middleware/auth";
import { addActivityLog, getActivityLogs } from "../controllers/activity";
import { checkRole } from "../middleware/checkRole";

// only admins can fetch logs
activityLogRouter.get(
  "/",
  requireAuth,
  checkRole(["admin", "superadmin"]),
  getActivityLogs,
);
/** Client-facing create is admin-only; app code should use logActivity() server-side. */
activityLogRouter.post(
  "/create",
  requireAuth,
  checkRole(["admin", "superadmin"]),
  addActivityLog,
);

export default activityLogRouter;
