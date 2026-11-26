import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { checkRole } from "../middleware/checkRole";
import {
  academicPulse,
  getAttention,
  getHealth,
  getPublicBanner,
  getPulse,
  listLockedUsers,
  revokeAllSessionsForUser,
  roleCoverage,
  setAiAccess,
  unlockUser,
  updateBanner,
  updateFlags,
  updateLockdown,
  upsertNote,
} from "../controllers/superadmin";

const superadminRouter = Router();
const executives = checkRole(["admin", "superadmin"]);

superadminRouter.get("/banner", getPublicBanner);

superadminRouter.get("/pulse", requireAuth, executives, getPulse);
superadminRouter.get("/attention", requireAuth, executives, getAttention);
superadminRouter.get("/health", requireAuth, executives, getHealth);
superadminRouter.get("/roles", requireAuth, executives, roleCoverage);
superadminRouter.get("/academic-pulse", requireAuth, executives, academicPulse);
superadminRouter.get("/locked-users", requireAuth, executives, listLockedUsers);

superadminRouter.post("/lockdown", requireAuth, executives, updateLockdown);
superadminRouter.put("/flags", requireAuth, executives, updateFlags);
superadminRouter.put("/banner", requireAuth, executives, updateBanner);
superadminRouter.post("/notes", requireAuth, executives, upsertNote);

superadminRouter.post(
  "/users/:id/unlock",
  requireAuth,
  executives,
  unlockUser,
);
superadminRouter.post(
  "/users/:id/ai-access",
  requireAuth,
  executives,
  setAiAccess,
);
superadminRouter.post(
  "/users/:id/revoke-sessions",
  requireAuth,
  executives,
  revokeAllSessionsForUser,
);

export default superadminRouter;
