import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { checkRole } from "../middleware/checkRole";
import { getPublicSettings, updateSettings } from "../controllers/settings";

const settingsRouter = Router();

settingsRouter.get("/", getPublicSettings);
settingsRouter.put(
  "/",
  requireAuth,
  checkRole(["admin", "superadmin"]),
  updateSettings,
);

export default settingsRouter;
