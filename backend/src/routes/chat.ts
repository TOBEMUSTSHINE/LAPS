import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { checkRole } from "../middleware/checkRole";
import { requireUnlocked } from "../middleware/requireUnlocked";
import {
  acceptChat,
  blockUser,
  createThread,
  declineChat,
  getThread,
  listBlocks,
  listClassmates,
  listMessages,
  listReports,
  listThreads,
  reportChat,
  requestChat,
  resolveReport,
  sendMessage,
  unblockUser,
} from "../controllers/chat";

const chatRouter = Router();
const moderators = checkRole(["chat_moderator", "admin", "superadmin"]);
const chatOpen = requireUnlocked("chat");

chatRouter.get("/classmates", requireAuth, listClassmates);
chatRouter.get("/threads", requireAuth, listThreads);
chatRouter.post("/threads", requireAuth, chatOpen, createThread);
chatRouter.post("/requests", requireAuth, chatOpen, requestChat);
chatRouter.get("/threads/:id", requireAuth, getThread);
chatRouter.post("/threads/:id/accept", requireAuth, chatOpen, acceptChat);
chatRouter.post("/threads/:id/decline", requireAuth, chatOpen, declineChat);
chatRouter.get("/threads/:id/messages", requireAuth, listMessages);
chatRouter.post("/threads/:id/messages", requireAuth, chatOpen, sendMessage);
chatRouter.get("/blocks", requireAuth, listBlocks);
chatRouter.post("/blocks", requireAuth, blockUser);
chatRouter.delete("/blocks/:userId", requireAuth, unblockUser);
chatRouter.post("/reports", requireAuth, reportChat);
chatRouter.get("/reports", requireAuth, moderators, listReports);
chatRouter.post("/reports/:id/resolve", requireAuth, moderators, resolveReport);

export default chatRouter;
