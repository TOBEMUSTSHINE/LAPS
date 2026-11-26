import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import {
  enforceSingleDevice,
  listSessions,
  revokeSession,
} from "../controllers/sessions";

const sessionsRouter = Router();

sessionsRouter.get("/", requireAuth, listSessions);
sessionsRouter.post("/enforce-single-device", requireAuth, enforceSingleDevice);
sessionsRouter.delete("/:id", requireAuth, revokeSession);

export default sessionsRouter;
