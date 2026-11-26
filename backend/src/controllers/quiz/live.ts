import type { Request, Response } from "express";
import QuizCompetition from "../../models/quizCompetition";
import QuizQuestion from "../../models/quizQuestion";
import QuizParticipant from "../../models/quizParticipant";
import QuizSession from "../../models/quizSession";
import { getIO } from "../../lib/socket";
import { logQuizAction } from "../../lib/quizAudit";
import { publicQuestion, scoreResponse } from "../../lib/quizScoring";
import { asObjectId, userCollection } from "../../lib/userRef";
import {
  findStage,
  isQuizStaff,
  makeDisplayCode,
  paramId,
  requireUserId,
} from "./helpers";

function room(competitionId: string) {
  return `quiz_competition_${competitionId}`;
}

function displayRoom(code: string) {
  return `quiz_display_${code}`;
}

async function emitCompetition(
  competitionId: string,
  event: string,
  payload: unknown,
  displayCode?: string,
) {
  try {
    const io = getIO();
    io.to(room(competitionId)).emit(event, payload);
    if (displayCode) {
      io.to(displayRoom(displayCode)).emit(event, payload);
    }
  } catch (error) {
    console.error("quiz emit failed:", error);
  }
}

async function leaderboardPayload(competitionId: string) {
  const rows = await QuizParticipant.find({
    competition: competitionId,
    status: { $in: ["competitor", "qualified", "registered"] },
  })
    .sort({ liveScore: -1, liveCorrect: -1, updatedAt: 1 })
    .limit(50);
  return rows.map((row, index) => ({
    rank: index + 1,
    userId: String(row.user),
    displayName: row.displayName,
    academicLevel: row.academicLevel,
    score: row.liveScore,
    correct: row.liveCorrect,
    wrong: row.liveWrong,
  }));
}

function publicSession(session: InstanceType<typeof QuizSession>, staff = false) {
  const current =
    session.currentIndex >= 0 ? session.questions[session.currentIndex] : null;
  return {
    _id: session._id,
    competition: session.competition,
    stageId: session.stageId,
    status: session.status,
    currentIndex: session.currentIndex,
    questionCount: session.questionIds.length,
    answeringOpen: session.answeringOpen,
    answeringDurationSec: session.answeringDurationSec,
    answeringEndsAt: session.answeringEndsAt,
    displayCode: session.displayCode,
    startedAt: session.startedAt,
    endedAt: session.endedAt,
    serverNow: new Date().toISOString(),
    remainingMs: session.answeringEndsAt
      ? Math.max(0, new Date(session.answeringEndsAt).getTime() - Date.now())
      : 0,
    currentQuestionId: current ? String(current.questionId) : null,
    revealed: current?.revealed ?? false,
    answerCount: current?.answers?.length ?? 0,
    ...(staff
      ? {
          questions: session.questions,
          questionIds: session.questionIds,
        }
      : {}),
  };
}

export const createOrGetLiveSession = async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    if (!userId || !isQuizStaff(req)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const competition = await QuizCompetition.findById(paramId(req));
    if (!competition) {
      return res.status(404).json({ message: "Competition not found" });
    }
    const stageId = String(req.body?.stageId || "");
    const stage = findStage(competition, stageId);
    if (!stage || stage.type !== "live") {
      return res.status(400).json({ message: "Provide a live stage id" });
    }
    if (!stage.questionIds?.length) {
      return res.status(400).json({ message: "Live stage has no questions" });
    }

    let session = await QuizSession.findOne({
      competition: competition._id,
      stageId: stage._id,
    });
    if (!session) {
      session = await QuizSession.create({
        competition: competition._id,
        stageId: stage._id,
        status: "lobby",
        questionIds: stage.questionIds,
        currentIndex: -1,
        questions: stage.questionIds.map((questionId, order) => ({
          questionId,
          order,
          revealed: false,
          answers: [],
        })),
        answeringDurationSec: stage.answeringDurationSec || 30,
        moderatorId: userId,
        displayCode: makeDisplayCode(),
      });
    }

    await logQuizAction({
      actor: userId,
      action: "live.session_ready",
      competition: competition._id,
      meta: { sessionId: String(session._id), displayCode: session.displayCode },
    });

    res.json(publicSession(session, true));
  } catch (error) {
    console.error("createOrGetLiveSession error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getLiveSession = async (req: Request, res: Response) => {
  try {
    const competitionId = paramId(req);
    const stageId = req.query.stageId ? String(req.query.stageId) : undefined;
    const filter: Record<string, unknown> = { competition: competitionId };
    if (stageId) filter.stageId = asObjectId(stageId);
    const session = await QuizSession.findOne(filter).sort({ updatedAt: -1 });
    if (!session) return res.status(404).json({ message: "No live session" });
    res.json(publicSession(session, isQuizStaff(req)));
  } catch (error) {
    console.error("getLiveSession error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getDisplaySession = async (req: Request, res: Response) => {
  try {
    const code = String(paramId(req, "code") || "").toUpperCase();
    const session = await QuizSession.findOne({ displayCode: code });
    if (!session) return res.status(404).json({ message: "Display not found" });

    const competition = await QuizCompetition.findById(session.competition);
    const current =
      session.currentIndex >= 0 ? session.questions[session.currentIndex] : null;
    let question = null;
    let correctOptionKey: string | undefined;
    if (current) {
      const doc = await QuizQuestion.findById(current.questionId);
      if (doc) {
        question = publicQuestion(doc);
        if (current.revealed) {
          correctOptionKey = doc.correctOptionKey;
        }
      }
    }

    const leaderboard = await leaderboardPayload(String(session.competition));

    res.json({
      session: publicSession(session),
      competition: competition
        ? {
            _id: competition._id,
            title: competition.title,
            description: competition.description,
          }
        : null,
      question,
      correctOptionKey,
      leaderboard,
    });
  } catch (error) {
    console.error("getDisplaySession error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const joinLiveLobby = async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const competition = await QuizCompetition.findById(paramId(req));
    if (!competition) {
      return res.status(404).json({ message: "Competition not found" });
    }

    let participant = await QuizParticipant.findOne({
      competition: competition._id,
      user: userId,
    });
    if (!participant) {
      const userDoc = await userCollection().findOne({ _id: userId });
      participant = await QuizParticipant.create({
        competition: competition._id,
        user: userId,
        status: "competitor",
        displayName: String(userDoc?.name || "Participant"),
        academicLevel: userDoc?.academicLevel,
        department: userDoc?.department,
        joinedLiveAt: new Date(),
      });
    } else if (participant.status !== "disqualified") {
      participant.status = "competitor";
      participant.joinedLiveAt = new Date();
      await participant.save();
    }

    const session = await QuizSession.findOne({
      competition: competition._id,
      status: { $ne: "ended" },
    }).sort({ updatedAt: -1 });

    await emitCompetition(
      String(competition._id),
      "competition:joined",
      {
        userId: String(userId),
        displayName: participant.displayName,
        academicLevel: participant.academicLevel,
      },
      session?.displayCode,
    );

    res.json({
      participant,
      session: session ? publicSession(session) : null,
    });
  } catch (error) {
    console.error("joinLiveLobby error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

async function loadStaffSession(req: Request) {
  const userId = requireUserId(req);
  if (!userId || !isQuizStaff(req)) return { error: "Forbidden" as const };
  const session = await QuizSession.findById(paramId(req, "sessionId"));
  if (!session) return { error: "Session not found" as const };
  return { userId, session };
}

export const startLiveCompetition = async (req: Request, res: Response) => {
  try {
    const loaded = await loadStaffSession(req);
    if ("error" in loaded) {
      return res
        .status(loaded.error === "Forbidden" ? 403 : 404)
        .json({ message: loaded.error });
    }
    const { userId, session } = loaded;
    if (session.status === "ended") {
      return res.status(400).json({ message: "Session already ended" });
    }
    session.status = "running";
    session.startedAt = session.startedAt || new Date();
    await session.save();

    const competition = await QuizCompetition.findById(session.competition);
    if (competition) {
      const stage = findStage(competition, String(session.stageId));
      if (stage) stage.status = "live";
      if (competition.status !== "active") competition.status = "active";
      await competition.save();
    }

    const payload = {
      session: publicSession(session, true),
      leaderboard: await leaderboardPayload(String(session.competition)),
    };
    await emitCompetition(
      String(session.competition),
      "competition:started",
      payload,
      session.displayCode,
    );
    await logQuizAction({
      actor: userId,
      action: "live.start",
      competition: session.competition,
    });
    res.json(payload);
  } catch (error) {
    console.error("startLiveCompetition error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const publishNextQuestion = async (req: Request, res: Response) => {
  try {
    const loaded = await loadStaffSession(req);
    if ("error" in loaded) {
      return res
        .status(loaded.error === "Forbidden" ? 403 : 404)
        .json({ message: loaded.error });
    }
    const { userId, session } = loaded;
    if (session.status === "ended") {
      return res.status(400).json({ message: "Session ended" });
    }

    const nextIndex =
      req.body?.index != null
        ? Number(req.body.index)
        : session.currentIndex + 1;
    if (nextIndex < 0 || nextIndex >= session.questionIds.length) {
      return res.status(400).json({ message: "No more questions" });
    }

    session.currentIndex = nextIndex;
    session.answeringOpen = false;
    session.answeringEndsAt = null;
    session.status = "running";
    const state = session.questions[nextIndex];
    if (!state) {
      return res.status(400).json({ message: "Question state missing" });
    }
    state.publishedAt = new Date();
    state.closedAt = null;
    state.answeringEndsAt = null;
    state.revealed = false;
    await session.save();

    const question = await QuizQuestion.findById(state.questionId);
    const payload = {
      session: publicSession(session, true),
      question: question ? publicQuestion(question) : null,
      index: nextIndex,
    };
    await emitCompetition(
      String(session.competition),
      "question:published",
      payload,
      session.displayCode,
    );
    await logQuizAction({
      actor: userId,
      action: "live.publish_question",
      competition: session.competition,
      meta: { index: nextIndex },
    });
    res.json(payload);
  } catch (error) {
    console.error("publishNextQuestion error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const openAnswering = async (req: Request, res: Response) => {
  try {
    const loaded = await loadStaffSession(req);
    if ("error" in loaded) {
      return res
        .status(loaded.error === "Forbidden" ? 403 : 404)
        .json({ message: loaded.error });
    }
    const { userId, session } = loaded;
    if (session.currentIndex < 0) {
      return res.status(400).json({ message: "Publish a question first" });
    }
    const duration =
      Number(req.body?.durationSec ?? session.answeringDurationSec) || 30;
    const endsAt = new Date(Date.now() + duration * 1000);
    session.answeringDurationSec = duration;
    session.answeringOpen = true;
    session.answeringEndsAt = endsAt;
    session.status = "question_open";
    const openState = session.questions[session.currentIndex];
    if (openState) openState.answeringEndsAt = endsAt;
    await session.save();

    // Server-side auto-close
    const sessionId = String(session._id);
    const expectedEnds = endsAt.getTime();
    setTimeout(async () => {
      try {
        const fresh = await QuizSession.findById(sessionId);
        if (
          !fresh ||
          !fresh.answeringOpen ||
          !fresh.answeringEndsAt ||
          new Date(fresh.answeringEndsAt).getTime() !== expectedEnds
        ) {
          return;
        }
        await closeAnsweringInternal(fresh);
      } catch (error) {
        console.error("auto-close answering failed:", error);
      }
    }, duration * 1000 + 50);

    const payload = {
      session: publicSession(session, true),
      answeringEndsAt: endsAt,
      durationSec: duration,
    };
    await emitCompetition(
      String(session.competition),
      "question:answering_open",
      payload,
      session.displayCode,
    );
    await logQuizAction({
      actor: userId,
      action: "live.open_answering",
      competition: session.competition,
      meta: { duration },
    });
    res.json(payload);
  } catch (error) {
    console.error("openAnswering error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

async function closeAnsweringInternal(
  session: InstanceType<typeof QuizSession>,
) {
  if (!session.answeringOpen && session.status === "question_closed") {
    return session;
  }
  session.answeringOpen = false;
  session.status = "question_closed";
  session.answeringEndsAt = new Date();
  if (session.currentIndex >= 0) {
    const closedState = session.questions[session.currentIndex];
    if (closedState) closedState.closedAt = new Date();
  }
  await session.save();

  const payload = {
    session: publicSession(session, true),
    leaderboard: await leaderboardPayload(String(session.competition)),
  };
  await emitCompetition(
    String(session.competition),
    "question:closed",
    payload,
    session.displayCode,
  );
  return session;
}

export const closeAnswering = async (req: Request, res: Response) => {
  try {
    const loaded = await loadStaffSession(req);
    if ("error" in loaded) {
      return res
        .status(loaded.error === "Forbidden" ? 403 : 404)
        .json({ message: loaded.error });
    }
    const { userId, session } = loaded;
    const closed = await closeAnsweringInternal(session);
    await logQuizAction({
      actor: userId,
      action: "live.close_answering",
      competition: session.competition,
    });
    res.json({
      session: publicSession(closed, true),
      leaderboard: await leaderboardPayload(String(closed.competition)),
    });
  } catch (error) {
    console.error("closeAnswering error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const submitLiveAnswer = async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const session = await QuizSession.findById(paramId(req, "sessionId"));
    if (!session) return res.status(404).json({ message: "Session not found" });

    if (!session.answeringOpen) {
      return res.status(400).json({ message: "Answering is closed" });
    }
    if (
      session.answeringEndsAt &&
      new Date(session.answeringEndsAt).getTime() < Date.now()
    ) {
      await closeAnsweringInternal(session);
      return res.status(400).json({ message: "Answering time expired" });
    }

    const participant = await QuizParticipant.findOne({
      competition: session.competition,
      user: userId,
    });
    if (!participant || participant.status === "disqualified") {
      return res.status(403).json({ message: "Not an active competitor" });
    }

    const current = session.questions[session.currentIndex];
    if (!current) {
      return res.status(400).json({ message: "No active question" });
    }

    const selectedKey =
      req.body?.selectedKey == null ? null : String(req.body.selectedKey);
    if (!selectedKey) {
      return res.status(400).json({ message: "Select an answer" });
    }

    const already = current.answers.find(
      (row) => String(row.user) === String(userId),
    );
    if (already) {
      return res.status(400).json({ message: "Answer already submitted" });
    }

    const question = await QuizQuestion.findById(current.questionId);
    if (!question) {
      return res.status(400).json({ message: "Question missing" });
    }
    if (!question.options.some((option) => option.key === selectedKey)) {
      return res.status(400).json({ message: "Invalid option" });
    }

    const competition = await QuizCompetition.findById(session.competition);
    const stage = competition
      ? findStage(competition, String(session.stageId))
      : null;
    const scored = scoreResponse({
      question,
      selectedKey,
      negativeMarking: Boolean(stage?.negativeMarking),
    });

    const responseMs = current.publishedAt
      ? Date.now() - new Date(current.publishedAt).getTime()
      : null;

    current.answers.push({
      user: userId,
      selectedKey,
      submittedAt: new Date(),
      isCorrect: scored.isCorrect,
      marksAwarded: scored.marksAwarded,
      responseMs,
    });
    await session.save();

    participant.liveScore += scored.marksAwarded;
    if (scored.isCorrect) participant.liveCorrect += 1;
    else participant.liveWrong += 1;
    await participant.save();

    await emitCompetition(
      String(session.competition),
      "answer:submitted",
      {
        userId: String(userId),
        displayName: participant.displayName,
        answerCount: current.answers.length,
      },
      session.displayCode,
    );

    const leaderboard = await leaderboardPayload(String(session.competition));
    await emitCompetition(
      String(session.competition),
      "leaderboard:updated",
      { leaderboard },
      session.displayCode,
    );

    res.json({
      ok: true,
      accepted: true,
      // Do not reveal correctness until moderator reveals
      remainingMs: session.answeringEndsAt
        ? Math.max(0, new Date(session.answeringEndsAt).getTime() - Date.now())
        : 0,
    });
  } catch (error) {
    console.error("submitLiveAnswer error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const revealAnswer = async (req: Request, res: Response) => {
  try {
    const loaded = await loadStaffSession(req);
    if ("error" in loaded) {
      return res
        .status(loaded.error === "Forbidden" ? 403 : 404)
        .json({ message: loaded.error });
    }
    const { userId, session } = loaded;
    if (session.currentIndex < 0) {
      return res.status(400).json({ message: "No active question" });
    }
    if (session.answeringOpen) {
      await closeAnsweringInternal(session);
    }
    const state = session.questions[session.currentIndex];
    if (!state) {
      return res.status(400).json({ message: "Question state missing" });
    }
    state.revealed = true;
    session.status = "revealing";
    await session.save();

    const question = await QuizQuestion.findById(state.questionId);
    const payload = {
      session: publicSession(session, true),
      question: question ? publicQuestion(question) : null,
      correctOptionKey: question?.correctOptionKey,
      explanation: question?.explanation,
      leaderboard: await leaderboardPayload(String(session.competition)),
    };
    await emitCompetition(
      String(session.competition),
      "answer:revealed",
      payload,
      session.displayCode,
    );
    await emitCompetition(
      String(session.competition),
      "leaderboard:updated",
      { leaderboard: payload.leaderboard },
      session.displayCode,
    );
    await logQuizAction({
      actor: userId,
      action: "live.reveal",
      competition: session.competition,
    });
    res.json(payload);
  } catch (error) {
    console.error("revealAnswer error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const pauseLive = async (req: Request, res: Response) => {
  try {
    const loaded = await loadStaffSession(req);
    if ("error" in loaded) {
      return res
        .status(loaded.error === "Forbidden" ? 403 : 404)
        .json({ message: loaded.error });
    }
    const { userId, session } = loaded;
    session.status = "paused";
    session.answeringOpen = false;
    await session.save();
    const payload = { session: publicSession(session, true) };
    await emitCompetition(
      String(session.competition),
      "competition:paused",
      payload,
      session.displayCode,
    );
    await logQuizAction({
      actor: userId,
      action: "live.pause",
      competition: session.competition,
    });
    res.json(payload);
  } catch (error) {
    console.error("pauseLive error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const endLive = async (req: Request, res: Response) => {
  try {
    const loaded = await loadStaffSession(req);
    if ("error" in loaded) {
      return res
        .status(loaded.error === "Forbidden" ? 403 : 404)
        .json({ message: loaded.error });
    }
    const { userId, session } = loaded;
    session.status = "ended";
    session.answeringOpen = false;
    session.endedAt = new Date();
    await session.save();

    const competition = await QuizCompetition.findById(session.competition);
    if (competition) {
      const stage = findStage(competition, String(session.stageId));
      if (stage) stage.status = "ended";
      await competition.save();
    }

    const leaderboard = await leaderboardPayload(String(session.competition));
    const payload = {
      session: publicSession(session, true),
      leaderboard,
    };
    await emitCompetition(
      String(session.competition),
      "competition:ended",
      payload,
      session.displayCode,
    );
    await logQuizAction({
      actor: userId,
      action: "live.end",
      competition: session.competition,
    });
    res.json(payload);
  } catch (error) {
    console.error("endLive error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const liveCurrentQuestion = async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    const session = await QuizSession.findById(paramId(req, "sessionId"));
    if (!session) return res.status(404).json({ message: "Session not found" });
    if (session.currentIndex < 0) {
      return res.json({
        session: publicSession(session),
        question: null,
        myAnswer: null,
      });
    }
    const state = session.questions[session.currentIndex];
    if (!state) {
      return res.json({
        session: publicSession(session),
        question: null,
        myAnswer: null,
      });
    }
    const question = await QuizQuestion.findById(state.questionId);
    const myAnswer = userId
      ? state.answers.find((row) => String(row.user) === String(userId))
      : null;

    res.json({
      session: publicSession(session),
      question: question
        ? {
            ...publicQuestion(question),
            ...(state.revealed
              ? {
                  correctOptionKey: question.correctOptionKey,
                  explanation: question.explanation,
                }
              : {}),
          }
        : null,
      myAnswer: myAnswer
        ? {
            selectedKey: myAnswer.selectedKey,
            submittedAt: myAnswer.submittedAt,
            ...(state.revealed
              ? {
                  isCorrect: myAnswer.isCorrect,
                  marksAwarded: myAnswer.marksAwarded,
                }
              : {}),
          }
        : null,
    });
  } catch (error) {
    console.error("liveCurrentQuestion error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
