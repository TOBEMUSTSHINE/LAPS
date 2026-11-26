import { Router } from "express";
import { optionalAuth, requireAuth } from "../middleware/auth";
import { checkRole } from "../middleware/checkRole";
import {
  createEvent,
  deleteEvent,
  getEvent,
  listEvents,
  updateEvent,
} from "../controllers/events";

const eventsRouter = Router();
const editors = checkRole(["content_editor", "admin", "superadmin"]);

eventsRouter.get("/", optionalAuth, listEvents);
eventsRouter.post("/", requireAuth, editors, createEvent);
eventsRouter.get("/:id", optionalAuth, getEvent);
eventsRouter.put("/:id", requireAuth, editors, updateEvent);
eventsRouter.delete("/:id", requireAuth, editors, deleteEvent);

export default eventsRouter;
