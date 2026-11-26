import { Router } from "express";
import { optionalAuth, requireAuth } from "../middleware/auth";
import { checkRole } from "../middleware/checkRole";
import { requireDues } from "../middleware/requireDues";
import { requireUnlocked } from "../middleware/requireUnlocked";
import { rateLimit } from "../middleware/rateLimit";
import {
  addCandidate,
  castVote,
  createElection,
  deleteCandidate,
  deleteElection,
  deleteFeedPost,
  electionResults,
  getElection,
  listElections,
  listFeed,
  postFeed,
  registerCandidate,
  updateCandidate,
  updateElection,
} from "../controllers/elections";

const electionsRouter = Router();
const electionStaff = checkRole(["election_admin", "admin", "superadmin"]);
const resultsLimiter = rateLimit({
  windowMs: 60_000,
  max: 90,
  keyPrefix: "election-results",
});
const voteLimiter = rateLimit({
  windowMs: 60_000,
  max: 20,
  keyPrefix: "election-vote",
});
const feedPostLimiter = rateLimit({
  windowMs: 60_000,
  max: 12,
  keyPrefix: "election-feed",
});

// Public can browse open/closed elections and live tallies; drafts stay staff-only.
electionsRouter.get("/", optionalAuth, listElections);
electionsRouter.post("/", requireAuth, electionStaff, createElection);
electionsRouter.get(
  "/:id/results",
  resultsLimiter,
  optionalAuth,
  electionResults,
);
electionsRouter.post(
  "/:id/vote",
  voteLimiter,
  requireAuth,
  requireUnlocked("voting"),
  requireDues,
  castVote,
);
electionsRouter.post("/:id/register", requireAuth, registerCandidate);
electionsRouter.get("/:id/feed", requireAuth, listFeed);
electionsRouter.post(
  "/:id/feed",
  feedPostLimiter,
  requireAuth,
  postFeed,
);
electionsRouter.delete("/:id/feed/:postId", requireAuth, electionStaff, deleteFeedPost);
electionsRouter.post("/:id/candidates", requireAuth, electionStaff, addCandidate);
electionsRouter.put(
  "/:id/candidates/:candidateId",
  requireAuth,
  electionStaff,
  updateCandidate,
);
electionsRouter.delete(
  "/:id/candidates/:candidateId",
  requireAuth,
  electionStaff,
  deleteCandidate,
);
electionsRouter.get("/:id", requireAuth, getElection);
electionsRouter.put("/:id", requireAuth, electionStaff, updateElection);
electionsRouter.delete("/:id", requireAuth, electionStaff, deleteElection);

export default electionsRouter;
