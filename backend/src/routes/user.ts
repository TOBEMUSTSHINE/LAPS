import express from "express";

const userRouter = express.Router();

import {
  fetchAllUsers,
  getUserById,
  getUserStats,
  updateUser,
  reviewMatric,
  setAiAccess,
} from "../controllers/user";
import {
  listLevelChanges,
  myLevelChange,
  requestLevelChange,
  reviewLevelChange,
} from "../controllers/levelChange";
import { requireAuth } from "../middleware/auth";
import { checkRole, type Role } from "../middleware/checkRole";

const memberStaff: Role[] = [
  "admin",
  "superadmin",
  "content_editor",
  "editor_in_chief",
  "election_admin",
  "electoral_commissioner",
  "dues_admin",
  "finance_secretary",
  "academic_admin",
  "academic_officer",
  "chat_moderator",
];

const academicStaff: Role[] = [
  "admin",
  "superadmin",
  "academic_admin",
  "academic_officer",
];

userRouter.get("/", requireAuth, checkRole(memberStaff), fetchAllUsers);
userRouter.get("/stats", requireAuth, checkRole(memberStaff), getUserStats);

userRouter.get("/me/level-change", requireAuth, myLevelChange);
userRouter.post("/me/level-change", requireAuth, requestLevelChange);
userRouter.get(
  "/level-changes",
  requireAuth,
  checkRole(academicStaff),
  listLevelChanges,
);
userRouter.post(
  "/level-changes/:id/review",
  requireAuth,
  checkRole(academicStaff),
  reviewLevelChange,
);

userRouter.put(
  "/update/:id",
  requireAuth,
  checkRole(memberStaff),
  updateUser,
);

userRouter.post(
  "/:id/matric/review",
  requireAuth,
  checkRole(academicStaff),
  reviewMatric,
);
userRouter.post(
  "/:id/ai-access",
  requireAuth,
  checkRole(academicStaff),
  setAiAccess,
);

// Students may only read their own profile; staff roles are allowed inside the handler.
userRouter.get("/profile/:id", requireAuth, getUserById);

export default userRouter;
