import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { checkRole } from "../middleware/checkRole";
import {
  createResource,
  deleteResource,
  getResource,
  listResources,
  toggleBookmark,
  updateResource,
} from "../controllers/resources";

const resourcesRouter = Router();
const academicStaff = checkRole(["academic_admin", "admin", "superadmin"]);

resourcesRouter.get("/", requireAuth, listResources);
resourcesRouter.post("/", requireAuth, academicStaff, createResource);
resourcesRouter.post("/:id/bookmark", requireAuth, toggleBookmark);
resourcesRouter.get("/:id", requireAuth, getResource);
resourcesRouter.put("/:id", requireAuth, academicStaff, updateResource);
resourcesRouter.delete("/:id", requireAuth, academicStaff, deleteResource);

export default resourcesRouter;
