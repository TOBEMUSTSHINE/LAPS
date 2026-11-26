import type { Request, Response } from "express";
import QuizCompetition from "../../models/quizCompetition";
import QuizQuestion from "../../models/quizQuestion";
import QuizAttemptV2 from "../../models/quizAttemptV2";
import QuizParticipant from "../../models/quizParticipant";
import { stageWindowOpen } from "../../lib/quizEligibility";
import {
  computeTotals,
  meetsQualification,
  optionKeysFromQuestion,
  publicQuestion,
  scoreResponse,
  shuffledCopy,
} from "../../lib/quizScoring";
import { asObjectId } from "../../lib/userRef";
import { findStage, isQuizStaff, paramId, requireUserId } from "./helpers";

const SEVERE_VIOLATIONS = new Set([
  "tab_leave",
  "window_blur",
  "screenshot_attempt",
  "no_face",
  "multiple_faces",
  "face_away",
  "webcam_lost",
  "suspicious_movement",
  "devtools",
  "fullscreen_exit",
]);

async function finalizeAttempt(
  attempt: InstanceType<typeof QuizAttemptV2>,
  status: "submitted" | "auto_submitted" | "disqualified" | "expired",
  reason?: string,
) {
  if (!["in_progress"].includes(attempt.status)) return attempt;

  const questions = await QuizQuestion.find({
    _id: { $in: attempt.questionOrder },
  });
  const byId = new Map(questions.map((q) => [String(q._id), q]));

  const competition = await QuizCompetition.findById(attempt.competition);
  const stage = competition
    ? findStage(competition, String(attempt.stageId))
    : null;
  const negativeMarking = Boolean(stage?.negativeMarking);

  const responses = attempt.questionOrder.map((questionId) => {
    const existing = attempt.responses.find(
      (row) => String(row.questionId) === String(questionId),
    );
    const question = byId.get(String(questionId));
    if (!question) {
      return {
        questionId,
        selectedKey: existing?.selectedKey ?? null,
        answeredAt: existing?.answeredAt ?? null,
        isCorrect: null,
        marksAwarded: 0,
      };
    }
    const scored = scoreResponse({
      question,
      selectedKey: existing?.selectedKey,
      negativeMarking,
    });
    return {
      questionId,
      selectedKey: existing?.selectedKey ?? null,
      answeredAt: existing?.answeredAt ?? null,
      isCorrect: scored.isCorrect,
      marksAwarded: scored.marksAwarded,
    };
  });

  const totals = computeTotals(responses, questions);
  attempt.responses = responses as any;
  attempt.score = totals.score;
  attempt.totalPossible = totals.totalPossible;
  attempt.percent = totals.percent;
  attempt.status = status;
  attempt.submittedAt = new Date();
  if (reason) attempt.disqualifiedReason = reason;
  await attempt.save();

  if (!attempt.isPractice && competition && stage) {
    const participant = await QuizParticipant.findOne({
      competition: competition._id,
      user: attempt.user,
    });
    if (participant) {
      const existingResult = participant.stageResults.find(
        (row) => String(row.stageId) === String(stage._id),
      );
      const qualified =
        status !== "disqualified" &&
        meetsQualification(
          stage.qualification,
          attempt.score,
          attempt.percent,
        );
      if (!existingResult) {
        participant.stageResults.push({
          stageId: stage._id,
          bestAttemptId: attempt._id,
          score: attempt.score,
          percent: attempt.percent,
          qualified,
          attempts: 1,
        });
      } else {
        existingResult.attempts += 1;
        if (
          status !== "disqualified" &&
          attempt.score >= existingResult.score
        ) {
          existingResult.score = attempt.score;
          existingResult.percent = attempt.percent;
          existingResult.bestAttemptId = attempt._id;
          existingResult.qualified = qualified;
        }
        if (status === "disqualified") {
          existingResult.qualified = false;
        }
      }
      if (status === "disqualified") {
        participant.status = "disqualified";
      } else if (qualified && participant.status === "registered") {
        participant.status = "qualified";
      }
      await participant.save();
    }
  }

  return attempt;
}

export async function expireIfNeeded(
  attempt: InstanceType<typeof QuizAttemptV2>,
) {
  if (attempt.status !== "in_progress") return attempt;
  if (new Date(attempt.endsAt).getTime() > Date.now()) return attempt;
  return finalizeAttempt(attempt, "auto_submitted", "Time expired");
}

function stripAttemptForClient(
  attempt: InstanceType<typeof QuizAttemptV2>,
  questions: Array<any>,
  stage: any,
  includeAnswerKey: boolean,
) {
  const optionOrders: Record<string, string[]> = {};
  if (attempt.optionOrders instanceof Map) {
    for (const [key, value] of attempt.optionOrders.entries()) {
      optionOrders[key] = value;
    }
  } else if (attempt.optionOrders) {
    Object.assign(optionOrders, attempt.optionOrders as any);
  }

  const showResults =
    includeAnswerKey ||
    (attempt.status !== "in_progress" &&
      stage?.showResults === "immediate" &&
      attempt.status !== "disqualified");

  const questionPayload = attempt.questionOrder.map((id) => {
    const question = questions.find((q) => String(q._id) === String(id));
    if (!question) return null;
    const base = publicQuestion(question, optionOrders[String(id)]);
    if (!showResults) return base;
    return {
      ...base,
      correctOptionKey: question.correctOptionKey,
      explanation: question.explanation,
    };
  });

  const serverNow = Date.now();
  const remainingMs = Math.max(0, new Date(attempt.endsAt).getTime() - serverNow);

  return {
    _id: attempt._id,
    competition: attempt.competition,
    stageId: attempt.stageId,
    status: attempt.status,
    attemptNumber: attempt.attemptNumber,
    isPractice: attempt.isPractice,
    startedAt: attempt.startedAt,
    endsAt: attempt.endsAt,
    submittedAt: attempt.submittedAt,
    serverNow: new Date(serverNow).toISOString(),
    remainingMs,
    responses: attempt.responses.map((row) => ({
      questionId: row.questionId,
      selectedKey: row.selectedKey,
      answeredAt: row.answeredAt,
      ...(showResults
        ? { isCorrect: row.isCorrect, marksAwarded: row.marksAwarded }
        : {}),
    })),
    questions: questionPayload.filter(Boolean),
    score: showResults || attempt.status !== "in_progress" ? attempt.score : undefined,
    totalPossible:
      showResults || attempt.status !== "in_progress"
        ? attempt.totalPossible
        : undefined,
    percent:
      showResults || attempt.status !== "in_progress"
        ? attempt.percent
        : undefined,
    resultPending:
      attempt.status !== "in_progress" &&
      stage?.showResults === "pending" &&
      !includeAnswerKey,
    violations: attempt.violations,
    disqualifiedReason: attempt.disqualifiedReason,
    proctoring: stage?.proctoring,
  };
}

export const startAttempt = async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const competition = await QuizCompetition.findById(paramId(req));
    if (!competition) {
      return res.status(404).json({ message: "Competition not found" });
    }
    const stageId = String(req.body?.stageId || req.query.stageId || "");
    const stage = findStage(competition, stageId);
    if (!stage) return res.status(404).json({ message: "Stage not found" });
    if (!["qualifier", "practice"].includes(stage.type)) {
      return res.status(400).json({
        message: "This stage is not an online qualifier / practice stage",
      });
    }

    const isPractice =
      Boolean(req.body?.practice) || stage.type === "practice";

    if (!isPractice) {
      if (!["active", "registration"].includes(competition.status)) {
        return res.status(400).json({ message: "Competition is not open" });
      }
      if (stage.status !== "open" && stage.status !== "scheduled") {
        return res.status(400).json({ message: "Stage is not open for attempts" });
      }
      if (!stageWindowOpen(stage)) {
        return res.status(400).json({ message: "Stage window is closed" });
      }
    }

    const participant = await QuizParticipant.findOne({
      competition: competition._id,
      user: userId,
    });
    if (!isPractice && !participant) {
      return res.status(403).json({
        message: "Register for this competition before starting",
      });
    }
    if (participant?.status === "disqualified" && !isPractice) {
      return res.status(403).json({ message: "You have been disqualified" });
    }

    const existingOpen = await QuizAttemptV2.findOne({
      competition: competition._id,
      stageId: stage._id,
      user: userId,
      status: "in_progress",
      isPractice,
    });
    if (existingOpen) {
      const expired = await expireIfNeeded(existingOpen);
      if (expired.status === "in_progress") {
        const questions = await QuizQuestion.find({
          _id: { $in: expired.questionOrder },
        });
        return res.json(
          stripAttemptForClient(expired, questions, stage, false),
        );
      }
    }

    const priorCount = await QuizAttemptV2.countDocuments({
      competition: competition._id,
      stageId: stage._id,
      user: userId,
      isPractice,
      status: { $ne: "in_progress" },
    });
    if (!isPractice && priorCount >= stage.maxAttempts) {
      return res.status(400).json({
        message: `Maximum attempts reached (${stage.maxAttempts})`,
      });
    }

    if (!stage.questionIds?.length) {
      return res.status(400).json({ message: "Stage has no questions yet" });
    }

    const bank = await QuizQuestion.find({
      _id: { $in: stage.questionIds },
      archived: { $ne: true },
    });
    if (!bank.length) {
      return res.status(400).json({ message: "No usable questions in stage" });
    }

    const ordered = stage.randomizeQuestions ? shuffledCopy(bank) : bank;
    const optionOrders = new Map<string, string[]>();
    for (const question of ordered) {
      const keys = optionKeysFromQuestion(question);
      optionOrders.set(
        String(question._id),
        stage.randomizeOptions ? shuffledCopy(keys) : keys,
      );
    }

    const startedAt = new Date();
    const endsAt = new Date(
      startedAt.getTime() + stage.durationMinutes * 60_000,
    );

    const attempt = await QuizAttemptV2.create({
      competition: competition._id,
      stageId: stage._id,
      user: userId,
      status: "in_progress",
      questionOrder: ordered.map((q) => q._id),
      optionOrders,
      responses: ordered.map((q) => ({
        questionId: q._id,
        selectedKey: null,
        answeredAt: null,
      })),
      attemptNumber: priorCount + 1,
      isPractice,
      startedAt,
      endsAt,
      totalPossible: ordered.reduce((sum, q) => sum + (q.marks || 0), 0),
    });

    res.status(201).json(stripAttemptForClient(attempt, ordered, stage, false));
  } catch (error) {
    console.error("startAttempt error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getAttempt = async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    const attempt = await QuizAttemptV2.findById(paramId(req, "attemptId"));
    if (!attempt) return res.status(404).json({ message: "Attempt not found" });
    const staff = isQuizStaff(req);
    if (!staff && String(attempt.user) !== String(userId)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const live = await expireIfNeeded(attempt);
    const competition = await QuizCompetition.findById(live.competition);
    const stage = competition
      ? findStage(competition, String(live.stageId))
      : null;
    const questions = await QuizQuestion.find({
      _id: { $in: live.questionOrder },
    });
    res.json(stripAttemptForClient(live, questions, stage, staff));
  } catch (error) {
    console.error("getAttempt error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const saveAnswer = async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    const attempt = await QuizAttemptV2.findById(paramId(req, "attemptId"));
    if (!attempt) return res.status(404).json({ message: "Attempt not found" });
    if (String(attempt.user) !== String(userId)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const live = await expireIfNeeded(attempt);
    if (live.status !== "in_progress") {
      return res.status(400).json({
        message: "Attempt is closed",
        status: live.status,
        remainingMs: 0,
      });
    }

    const questionId = String(req.body?.questionId || "");
    const selectedKey =
      req.body?.selectedKey == null ? null : String(req.body.selectedKey);
    if (
      !questionId ||
      !live.questionOrder.some((id) => String(id) === questionId)
    ) {
      return res.status(400).json({ message: "Invalid question" });
    }

    if (selectedKey) {
      const allowed =
        (live.optionOrders instanceof Map
          ? live.optionOrders.get(questionId)
          : (live.optionOrders as any)?.[questionId]) || [];
      if (!allowed.includes(selectedKey)) {
        return res.status(400).json({ message: "Invalid option" });
      }
    }

    const idx = live.responses.findIndex(
      (row) => String(row.questionId) === questionId,
    );
    if (idx >= 0) {
      const row = live.responses[idx]!;
      row.selectedKey = selectedKey;
      row.answeredAt = new Date();
    } else {
      live.responses.push({
        questionId: asObjectId(questionId)!,
        selectedKey,
        answeredAt: new Date(),
      });
    }
    await live.save();

    const remainingMs = Math.max(
      0,
      new Date(live.endsAt).getTime() - Date.now(),
    );
    res.json({
      ok: true,
      remainingMs,
      endsAt: live.endsAt,
      serverNow: new Date().toISOString(),
      saved: { questionId, selectedKey },
    });
  } catch (error) {
    console.error("saveAnswer error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const submitAttempt = async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    const attempt = await QuizAttemptV2.findById(paramId(req, "attemptId"));
    if (!attempt) return res.status(404).json({ message: "Attempt not found" });
    if (String(attempt.user) !== String(userId)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const live = await expireIfNeeded(attempt);
    if (live.status !== "in_progress") {
      const competition = await QuizCompetition.findById(live.competition);
      const stage = competition
        ? findStage(competition, String(live.stageId))
        : null;
      const questions = await QuizQuestion.find({
        _id: { $in: live.questionOrder },
      });
      return res.json(stripAttemptForClient(live, questions, stage, false));
    }

    const finalized = await finalizeAttempt(live, "submitted");
    const competition = await QuizCompetition.findById(finalized.competition);
    const stage = competition
      ? findStage(competition, String(finalized.stageId))
      : null;
    const questions = await QuizQuestion.find({
      _id: { $in: finalized.questionOrder },
    });
    res.json(stripAttemptForClient(finalized, questions, stage, false));
  } catch (error) {
    console.error("submitAttempt error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const reportViolation = async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    const attempt = await QuizAttemptV2.findById(paramId(req, "attemptId"));
    if (!attempt) return res.status(404).json({ message: "Attempt not found" });
    if (String(attempt.user) !== String(userId)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    let live = await expireIfNeeded(attempt);
    if (live.status !== "in_progress") {
      return res.json({
        status: live.status,
        disqualified: live.status === "disqualified",
        remainingMs: 0,
      });
    }

    const type = String(req.body?.type || "other") as any;
    const detail = req.body?.detail ? String(req.body.detail).slice(0, 300) : undefined;
    live.violations.push({ type, at: new Date(), detail });
    await live.save();

    const competition = await QuizCompetition.findById(live.competition);
    const stage = competition
      ? findStage(competition, String(live.stageId))
      : null;
    const proctoring = stage?.proctoring;
    const maxViolations = proctoring?.maxViolations ?? 1;
    const severe = SEVERE_VIOLATIONS.has(type);
    const leaveHit =
      (type === "tab_leave" || type === "window_blur") &&
      proctoring?.disqualifyOnLeave !== false;
    const overLimit = live.violations.length > maxViolations;

    if (proctoring?.enabled !== false && (leaveHit || severe || overLimit)) {
      live = await finalizeAttempt(
        live,
        "disqualified",
        detail || `Proctoring violation: ${type}`,
      );
      return res.json({
        status: live.status,
        disqualified: true,
        reason: live.disqualifiedReason,
        remainingMs: 0,
        violations: live.violations.length,
      });
    }

    const remainingMs = Math.max(
      0,
      new Date(live.endsAt).getTime() - Date.now(),
    );
    res.json({
      status: live.status,
      disqualified: false,
      remainingMs,
      violations: live.violations.length,
      warning:
        severe || live.violations.length >= maxViolations
          ? "Further violations will disqualify you"
          : undefined,
    });
  } catch (error) {
    console.error("reportViolation error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const listStageAttempts = async (req: Request, res: Response) => {
  try {
    if (!isQuizStaff(req)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const filter: Record<string, unknown> = {
      competition: paramId(req),
    };
    if (req.query.stageId) filter.stageId = asObjectId(String(req.query.stageId));
    if (req.query.userId) filter.user = asObjectId(String(req.query.userId));
    const attempts = await QuizAttemptV2.find(filter)
      .sort({ createdAt: -1 })
      .limit(500);
    res.json(attempts);
  } catch (error) {
    console.error("listStageAttempts error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const syncTimer = async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    const attempt = await QuizAttemptV2.findById(paramId(req, "attemptId"));
    if (!attempt) return res.status(404).json({ message: "Attempt not found" });
    if (String(attempt.user) !== String(userId)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const live = await expireIfNeeded(attempt);
    res.json({
      status: live.status,
      endsAt: live.endsAt,
      serverNow: new Date().toISOString(),
      remainingMs: Math.max(0, new Date(live.endsAt).getTime() - Date.now()),
      disqualifiedReason: live.disqualifiedReason,
    });
  } catch (error) {
    console.error("syncTimer error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
