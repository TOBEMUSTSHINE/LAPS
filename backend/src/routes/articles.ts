import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { checkRole } from "../middleware/checkRole";
import {
  createArticle,
  deleteArticle,
  getBySlug,
  listManage,
  listPublished,
  publishArticle,
  updateArticle,
} from "../controllers/articles";

const articlesRouter = Router();
const editors = checkRole(["content_editor", "admin", "superadmin"]);

articlesRouter.get("/", listPublished);
articlesRouter.get("/manage", requireAuth, editors, listManage);
articlesRouter.get("/slug/:slug", getBySlug);
articlesRouter.post("/", requireAuth, editors, createArticle);
articlesRouter.put("/:id", requireAuth, editors, updateArticle);
articlesRouter.post("/:id/publish", requireAuth, editors, publishArticle);
articlesRouter.delete("/:id", requireAuth, editors, deleteArticle);

export default articlesRouter;
