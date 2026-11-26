import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { checkRole } from "../middleware/checkRole";
import { requireAiAccess } from "../middleware/requireAiAccess";
import {
  adminQueue,
  deleteMaterial,
  getMaterial,
  getMaterialPages,
  getProgress,
  getTopicLesson,
  listMaterials,
  listTopicLessons,
  publishMaterial,
  reprocessMaterial,
  saveProgress,
  unpublishMaterial,
  updateMaterial,
  uploadMaterial,
} from "../controllers/aiStudy";

const aiStudyRouter = Router();
const academicStaff = checkRole(["academic_admin", "admin", "superadmin"]);

aiStudyRouter.post("/", requireAuth, academicStaff, uploadMaterial);
aiStudyRouter.get("/admin/queue", requireAuth, academicStaff, adminQueue);
aiStudyRouter.get("/", requireAuth, requireAiAccess, listMaterials);
aiStudyRouter.get("/:id/pages", requireAuth, requireAiAccess, getMaterialPages);
aiStudyRouter.get("/:id/lessons", requireAuth, requireAiAccess, listTopicLessons);
aiStudyRouter.get(
  "/:id/topics/:topicId",
  requireAuth,
  requireAiAccess,
  getTopicLesson,
);
aiStudyRouter.get("/:id/progress", requireAuth, requireAiAccess, getProgress);
aiStudyRouter.post("/:id/progress", requireAuth, requireAiAccess, saveProgress);
aiStudyRouter.patch("/:id", requireAuth, academicStaff, updateMaterial);
aiStudyRouter.post("/:id/publish", requireAuth, academicStaff, publishMaterial);
aiStudyRouter.post(
  "/:id/unpublish",
  requireAuth,
  academicStaff,
  unpublishMaterial,
);
aiStudyRouter.post(
  "/:id/reprocess",
  requireAuth,
  academicStaff,
  reprocessMaterial,
);
aiStudyRouter.delete("/:id", requireAuth, academicStaff, deleteMaterial);
aiStudyRouter.get("/:id", requireAuth, requireAiAccess, getMaterial);

export default aiStudyRouter;
