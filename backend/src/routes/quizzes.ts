import { Router } from "express";
import { requireAuth, optionalAuth } from "../middleware/auth";
import { checkRole } from "../middleware/checkRole";
import {
  attemptQuiz,
  createQuiz,
  deleteQuiz,
  getQuiz,
  listQuizzes,
  myAttempts,
  updateQuiz,
} from "../controllers/quizzes";
import {
  closeAnswering,
  competitionLeaderboard,
  createCompetition,
  createOrGetLiveSession,
  createQuestion,
  deleteCompetition,
  deleteQuestion,
  endLive,
  exportResults,
  getAttempt,
  getCompetition,
  getDisplaySession,
  getLiveSession,
  getQuestion,
  importQuestions,
  joinLiveLobby,
  listCompetitions,
  listParticipants,
  listQuestions,
  listStageAttempts,
  liveCurrentQuestion,
  myCompetitionHistory,
  openAnswering,
  overviewStats,
  pauseLive,
  publishNextQuestion,
  appealDisqualification,
  registerForCompetition,
  reportViolation,
  reviewAppeal,
  revealAnswer,
  saveAnswer,
  startAttempt,
  startLiveCompetition,
  submitAttempt,
  submitLiveAnswer,
  syncTimer,
  updateCompetition,
  updateQuestion,
} from "../controllers/quiz";

const quizzesRouter = Router();
const academicStaff = checkRole(["academic_admin", "admin", "superadmin"]);

/* ── Competition system ─────────────────────────────────────────── */
quizzesRouter.get("/competitions/overview", requireAuth, academicStaff, overviewStats);
quizzesRouter.get("/competitions/history/me", requireAuth, myCompetitionHistory);
quizzesRouter.get("/competitions", requireAuth, listCompetitions);
quizzesRouter.post("/competitions", requireAuth, academicStaff, createCompetition);
quizzesRouter.get("/competitions/:id", requireAuth, getCompetition);
quizzesRouter.put("/competitions/:id", requireAuth, academicStaff, updateCompetition);
quizzesRouter.delete("/competitions/:id", requireAuth, academicStaff, deleteCompetition);
quizzesRouter.post("/competitions/:id/register", requireAuth, registerForCompetition);
quizzesRouter.post("/competitions/:id/appeal", requireAuth, appealDisqualification);
quizzesRouter.post(
  "/competitions/:id/participants/:participantId/appeal-review",
  requireAuth,
  academicStaff,
  reviewAppeal,
);
quizzesRouter.get("/competitions/:id/participants", requireAuth, academicStaff, listParticipants);
quizzesRouter.get("/competitions/:id/leaderboard", requireAuth, competitionLeaderboard);
quizzesRouter.get("/competitions/:id/export", requireAuth, academicStaff, exportResults);
quizzesRouter.get("/competitions/:id/attempts", requireAuth, academicStaff, listStageAttempts);

quizzesRouter.post("/competitions/:id/attempts/start", requireAuth, startAttempt);
quizzesRouter.get("/attempts/:attemptId", requireAuth, getAttempt);
quizzesRouter.post("/attempts/:attemptId/answer", requireAuth, saveAnswer);
quizzesRouter.post("/attempts/:attemptId/submit", requireAuth, submitAttempt);
quizzesRouter.post("/attempts/:attemptId/violation", requireAuth, reportViolation);
quizzesRouter.get("/attempts/:attemptId/timer", requireAuth, syncTimer);

quizzesRouter.get("/questions", requireAuth, academicStaff, listQuestions);
quizzesRouter.post("/questions", requireAuth, academicStaff, createQuestion);
quizzesRouter.post("/questions/import", requireAuth, academicStaff, importQuestions);
quizzesRouter.get("/questions/:id", requireAuth, academicStaff, getQuestion);
quizzesRouter.put("/questions/:id", requireAuth, academicStaff, updateQuestion);
quizzesRouter.delete("/questions/:id", requireAuth, academicStaff, deleteQuestion);

quizzesRouter.post(
  "/competitions/:id/live/session",
  requireAuth,
  academicStaff,
  createOrGetLiveSession,
);
quizzesRouter.get("/competitions/:id/live/session", requireAuth, getLiveSession);
quizzesRouter.post("/competitions/:id/live/join", requireAuth, joinLiveLobby);
quizzesRouter.get("/live/display/:code", optionalAuth, getDisplaySession);

quizzesRouter.post(
  "/live/sessions/:sessionId/start",
  requireAuth,
  academicStaff,
  startLiveCompetition,
);
quizzesRouter.post(
  "/live/sessions/:sessionId/publish",
  requireAuth,
  academicStaff,
  publishNextQuestion,
);
quizzesRouter.post(
  "/live/sessions/:sessionId/open-answering",
  requireAuth,
  academicStaff,
  openAnswering,
);
quizzesRouter.post(
  "/live/sessions/:sessionId/close-answering",
  requireAuth,
  academicStaff,
  closeAnswering,
);
quizzesRouter.post(
  "/live/sessions/:sessionId/reveal",
  requireAuth,
  academicStaff,
  revealAnswer,
);
quizzesRouter.post(
  "/live/sessions/:sessionId/pause",
  requireAuth,
  academicStaff,
  pauseLive,
);
quizzesRouter.post(
  "/live/sessions/:sessionId/end",
  requireAuth,
  academicStaff,
  endLive,
);
quizzesRouter.post("/live/sessions/:sessionId/answer", requireAuth, submitLiveAnswer);
quizzesRouter.get("/live/sessions/:sessionId/current", requireAuth, liveCurrentQuestion);

/* ── Legacy simple quizzes (kept for compatibility) ─────────────── */
quizzesRouter.get("/legacy", requireAuth, listQuizzes);
quizzesRouter.post("/legacy", requireAuth, academicStaff, createQuiz);
quizzesRouter.get("/legacy/:id/attempts", requireAuth, myAttempts);
quizzesRouter.post("/legacy/:id/attempt", requireAuth, attemptQuiz);
quizzesRouter.get("/legacy/:id", requireAuth, getQuiz);
quizzesRouter.put("/legacy/:id", requireAuth, academicStaff, updateQuiz);
quizzesRouter.delete("/legacy/:id", requireAuth, academicStaff, deleteQuiz);

/* Prefer competition list at GET / — also expose legacy at /legacy */
quizzesRouter.get("/", requireAuth, listCompetitions);

export default quizzesRouter;
