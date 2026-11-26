import type { Request, Response } from "express";
import QuizCompetition from "../../models/quizCompetition";
import QuizParticipant from "../../models/quizParticipant";
import QuizAttemptV2 from "../../models/quizAttemptV2";
import QuizSession from "../../models/quizSession";
import { evaluateQuizEligibility } from "../../lib/quizEligibility";
import { logQuizAction } from "../../lib/quizAudit";
import { asObjectId, userCollection } from "../../lib/userRef";
import {
  defaultProctoring,
  findStage,
  isQuizStaff,
  paramId,
  requireUserId,
} from "./helpers";

const publicCompetition = (
  competition: InstanceType<typeof QuizCompetition>,
  extras: Record<string, unknown> = {},
) => {
  const plain = competition.toObject();
  return {
    ...plain,
    stages: (plain.stages || []).map((stage: any) => ({
      ...stage,
      questionCount: Array.isArray(stage.questionIds)
        ? stage.questionIds.length
        : 0,
      questionIds: undefined,
    })),
    ...extras,
  };
};

export const overviewStats = async (_req: Request, res: Response) => {
  try {
    const [
      competitions,
      active,
      questions,
      participants,
      attemptsInProgress,
      liveSessions,
    ] = await Promise.all([
      QuizCompetition.countDocuments({ status: { $ne: "archived" } }),
      QuizCompetition.countDocuments({ status: { $in: ["active", "registration"] } }),
      (await import("../../models/quizQuestion")).default.countDocuments({
        archived: { $ne: true },
      }),
      QuizParticipant.countDocuments(),
      QuizAttemptV2.countDocuments({ status: "in_progress" }),
      QuizSession.countDocuments({ status: { $nin: ["ended"] } }),
    ]);

    const recent = await QuizCompetition.find({ status: { $ne: "archived" } })
      .sort({ updatedAt: -1 })
      .limit(5)
      .select("title status mode updatedAt stages");

    const recentParticipantDocs = await QuizParticipant.find({})
      .sort({ registeredAt: -1 })
      .limit(12)
      .select(
        "displayName academicLevel department status liveScore registeredAt competition user",
      );

    const competitionIds = [
      ...new Set(
        recentParticipantDocs.map((row) => String(row.competition)),
      ),
    ];
    const userIds = recentParticipantDocs
      .map((row) => asObjectId(String(row.user)))
      .filter(Boolean);

    const [competitionDocs, userDocs] = await Promise.all([
      competitionIds.length
        ? QuizCompetition.find({ _id: { $in: competitionIds } }).select(
            "title",
          )
        : Promise.resolve([]),
      userIds.length
        ? userCollection()
            .find({ _id: { $in: userIds as any } })
            .project({ name: 1, image: 1, email: 1 })
            .toArray()
        : Promise.resolve([]),
    ]);

    const competitionTitle = new Map(
      competitionDocs.map((row) => [String(row._id), row.title]),
    );
    const userById = new Map(
      userDocs.map((row: any) => [String(row._id), row]),
    );

    const recentParticipants = recentParticipantDocs.map((row) => {
      const user = userById.get(String(row.user));
      return {
        _id: String(row._id),
        userId: String(row.user),
        displayName: row.displayName || user?.name || "Participant",
        image: user?.image || null,
        email: user?.email || null,
        academicLevel: row.academicLevel || null,
        department: row.department || null,
        status: row.status,
        liveScore: row.liveScore,
        registeredAt: row.registeredAt,
        competitionId: String(row.competition),
        competitionTitle:
          competitionTitle.get(String(row.competition)) || "Competition",
      };
    });

    res.json({
      competitions,
      active,
      questions,
      participants,
      attemptsInProgress,
      liveSessions,
      recent,
      recentParticipants,
    });
  } catch (error) {
    console.error("overviewStats error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const listCompetitions = async (req: Request, res: Response) => {
  try {
    const staff = isQuizStaff(req);
    const filter: Record<string, unknown> = {};
    if (!staff) {
      filter.status = { $in: ["registration", "active", "completed"] };
    } else if (req.query.status) {
      filter.status = String(req.query.status);
    } else {
      filter.status = { $ne: "archived" };
    }
    if (req.query.mode) filter.mode = String(req.query.mode);

    const competitions = await QuizCompetition.find(filter).sort({
      updatedAt: -1,
    });

    if (staff) {
      return res.json(competitions);
    }

    const userId = requireUserId(req);
    const userDoc = userId
      ? await userCollection().findOne({ _id: userId })
      : null;
    const participantMap = new Map<string, any>();
    if (userId) {
      const mine = await QuizParticipant.find({ user: userId });
      for (const row of mine) {
        participantMap.set(String(row.competition), row);
      }
    }

    res.json(
      competitions.map((competition) => {
        const eligibility = evaluateQuizEligibility(competition, {
          name: userDoc?.name,
          academicLevel: userDoc?.academicLevel,
          department: userDoc?.department,
          duesStatus: userDoc?.duesStatus,
          banned: userDoc?.banned,
        });
        return publicCompetition(competition, {
          eligibilityCheck: eligibility,
          participation: participantMap.get(String(competition._id)) || null,
        });
      }),
    );
  } catch (error) {
    console.error("listCompetitions error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getCompetition = async (req: Request, res: Response) => {
  try {
    const competition = await QuizCompetition.findById(paramId(req));
    if (!competition) {
      return res.status(404).json({ message: "Competition not found" });
    }
    const staff = isQuizStaff(req);
    if (!staff && ["draft", "archived"].includes(competition.status)) {
      return res.status(404).json({ message: "Competition not found" });
    }

    if (staff) return res.json(competition);

    const userId = requireUserId(req);
    const userDoc = userId
      ? await userCollection().findOne({ _id: userId })
      : null;
    const participation = userId
      ? await QuizParticipant.findOne({
          competition: competition._id,
          user: userId,
        })
      : null;
    const eligibility = evaluateQuizEligibility(competition, {
      name: userDoc?.name,
      academicLevel: userDoc?.academicLevel,
      department: userDoc?.department,
      duesStatus: userDoc?.duesStatus,
      banned: userDoc?.banned,
    });

    res.json(
      publicCompetition(competition, {
        eligibilityCheck: eligibility,
        participation,
      }),
    );
  } catch (error) {
    console.error("getCompetition error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const createCompetition = async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const title = String(req.body?.title ?? "").trim();
    if (!title) return res.status(400).json({ message: "Title is required" });

    const stagesInput = Array.isArray(req.body?.stages) ? req.body.stages : [];
    const stages =
      stagesInput.length > 0
        ? stagesInput.map((stage: any, index: number) => ({
            name: String(stage.name || `Stage ${index + 1}`),
            type: stage.type || "qualifier",
            order: Number(stage.order ?? index),
            status: stage.status || "draft",
            instructions: stage.instructions,
            windowStart: stage.windowStart || null,
            windowEnd: stage.windowEnd || null,
            durationMinutes: Number(stage.durationMinutes ?? 45) || 45,
            maxAttempts: Number(stage.maxAttempts ?? 1) || 1,
            questionIds: Array.isArray(stage.questionIds)
              ? stage.questionIds.map((id: string) => asObjectId(id)).filter(Boolean)
              : [],
            randomizeQuestions: stage.randomizeQuestions !== false,
            randomizeOptions: stage.randomizeOptions !== false,
            showResults: stage.showResults || "immediate",
            qualification: stage.qualification || {},
            negativeMarking: Boolean(stage.negativeMarking),
            proctoring: { ...defaultProctoring(), ...(stage.proctoring || {}) },
            answeringDurationSec: Number(stage.answeringDurationSec ?? 30) || 30,
          }))
        : [
            {
              name: "Online Qualifier",
              type: "qualifier",
              order: 0,
              status: "draft",
              durationMinutes: 45,
              maxAttempts: 1,
              questionIds: [],
              randomizeQuestions: true,
              randomizeOptions: true,
              showResults: "immediate",
              qualification: { minPercent: 60 },
              negativeMarking: false,
              proctoring: defaultProctoring(),
              answeringDurationSec: 30,
            },
          ];

    const competition = await QuizCompetition.create({
      title,
      description: req.body?.description,
      bannerUrl: req.body?.bannerUrl,
      status: req.body?.status || "draft",
      mode: req.body?.mode || "qualifier",
      instructions: req.body?.instructions,
      rules: req.body?.rules,
      eligibility: {
        levels: Array.isArray(req.body?.eligibility?.levels)
          ? req.body.eligibility.levels
          : [],
        departments: Array.isArray(req.body?.eligibility?.departments)
          ? req.body.eligibility.departments
          : [],
        requireDues: Boolean(req.body?.eligibility?.requireDues),
      },
      stages,
      registrationOpen: Boolean(req.body?.registrationOpen),
      registrationStartAt: req.body?.registrationStartAt || null,
      registrationEndAt: req.body?.registrationEndAt || null,
      createdBy: userId,
      publishedAt:
        req.body?.status && req.body.status !== "draft" ? new Date() : null,
    });

    await logQuizAction({
      actor: userId,
      action: "competition.create",
      competition: competition._id,
      detail: competition.title,
    });

    res.status(201).json(competition);
  } catch (error) {
    console.error("createCompetition error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateCompetition = async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    const competition = await QuizCompetition.findById(paramId(req));
    if (!competition) {
      return res.status(404).json({ message: "Competition not found" });
    }

    const fields = [
      "title",
      "description",
      "bannerUrl",
      "mode",
      "instructions",
      "rules",
    ] as const;
    for (const field of fields) {
      if (typeof req.body?.[field] === "string") {
        (competition as any)[field] = req.body[field];
      }
    }
    if (typeof req.body?.registrationOpen === "boolean") {
      competition.registrationOpen = req.body.registrationOpen;
    }
    if (req.body?.registrationStartAt !== undefined) {
      competition.registrationStartAt = req.body.registrationStartAt || null;
    }
    if (req.body?.registrationEndAt !== undefined) {
      competition.registrationEndAt = req.body.registrationEndAt || null;
    }
    if (req.body?.eligibility) {
      competition.eligibility = {
        levels: Array.isArray(req.body.eligibility.levels)
          ? req.body.eligibility.levels
          : competition.eligibility.levels,
        departments: Array.isArray(req.body.eligibility.departments)
          ? req.body.eligibility.departments
          : competition.eligibility.departments,
        requireDues:
          typeof req.body.eligibility.requireDues === "boolean"
            ? req.body.eligibility.requireDues
            : competition.eligibility.requireDues,
      };
    }
    if (typeof req.body?.status === "string") {
      if (competition.status === "draft" && req.body.status !== "draft") {
        competition.publishedAt = new Date();
      }
      competition.status = req.body.status;
    }
    if (Array.isArray(req.body?.stages)) {
      competition.stages = req.body.stages.map((stage: any, index: number) => ({
        _id: stage._id || undefined,
        name: String(stage.name || `Stage ${index + 1}`),
        type: stage.type || "qualifier",
        order: Number(stage.order ?? index),
        status: stage.status || "draft",
        instructions: stage.instructions,
        windowStart: stage.windowStart || null,
        windowEnd: stage.windowEnd || null,
        durationMinutes: Number(stage.durationMinutes ?? 45) || 45,
        maxAttempts: Number(stage.maxAttempts ?? 1) || 1,
        questionIds: Array.isArray(stage.questionIds)
          ? stage.questionIds
          : [],
        randomizeQuestions: stage.randomizeQuestions !== false,
        randomizeOptions: stage.randomizeOptions !== false,
        showResults: stage.showResults || "immediate",
        qualification: stage.qualification || {},
        negativeMarking: Boolean(stage.negativeMarking),
        proctoring: { ...defaultProctoring(), ...(stage.proctoring || {}) },
        answeringDurationSec: Number(stage.answeringDurationSec ?? 30) || 30,
      })) as any;
    }

    await competition.save();
    if (userId) {
      await logQuizAction({
        actor: userId,
        action: "competition.update",
        competition: competition._id,
      });
    }
    res.json(competition);
  } catch (error) {
    console.error("updateCompetition error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteCompetition = async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    const competition = await QuizCompetition.findById(paramId(req));
    if (!competition) {
      return res.status(404).json({ message: "Competition not found" });
    }
    competition.status = "archived";
    await competition.save();
    if (userId) {
      await logQuizAction({
        actor: userId,
        action: "competition.archive",
        competition: competition._id,
      });
    }
    res.json({ message: "Competition archived" });
  } catch (error) {
    console.error("deleteCompetition error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const registerForCompetition = async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const competition = await QuizCompetition.findById(paramId(req));
    if (!competition) {
      return res.status(404).json({ message: "Competition not found" });
    }

    const userDoc = await userCollection().findOne({ _id: userId });
    const eligibility = evaluateQuizEligibility(competition, {
      name: userDoc?.name,
      academicLevel: userDoc?.academicLevel,
      department: userDoc?.department,
      duesStatus: userDoc?.duesStatus,
      banned: userDoc?.banned,
    });
    if (!eligibility.canRegister) {
      return res.status(403).json({
        message: eligibility.reasons[0] || "Not eligible to register",
        eligibility,
      });
    }

    const existing = await QuizParticipant.findOne({
      competition: competition._id,
      user: userId,
    });
    if (existing) return res.json(existing);

    const participant = await QuizParticipant.create({
      competition: competition._id,
      user: userId,
      status: "registered",
      displayName: String(userDoc?.name || "Participant"),
      academicLevel: userDoc?.academicLevel,
      department: userDoc?.department,
      registeredAt: new Date(),
    });

    res.status(201).json(participant);
  } catch (error: any) {
    if (error?.code === 11000) {
      const existing = await QuizParticipant.findOne({
        competition: paramId(req),
        user: requireUserId(req),
      });
      return res.json(existing);
    }
    console.error("registerForCompetition error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const listParticipants = async (req: Request, res: Response) => {
  try {
    const participants = await QuizParticipant.find({
      competition: paramId(req),
    }).sort({ liveScore: -1, registeredAt: 1 });
    res.json(participants);
  } catch (error) {
    console.error("listParticipants error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const appealDisqualification = async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const competition = await QuizCompetition.findById(paramId(req));
    if (!competition) {
      return res.status(404).json({ message: "Competition not found" });
    }

    const participant = await QuizParticipant.findOne({
      competition: competition._id,
      user: userId,
    });
    if (!participant) {
      return res.status(404).json({ message: "Participation not found" });
    }
    if (participant.status !== "disqualified") {
      return res.status(400).json({
        message: "Appeals are only available after disqualification",
      });
    }
    if (participant.appeal?.status === "pending") {
      return res.status(400).json({ message: "An appeal is already pending" });
    }
    if (participant.appeal?.status === "accepted") {
      return res.status(400).json({ message: "Appeal already accepted" });
    }

    const message = String(req.body?.message ?? "").trim();
    if (message.length < 12) {
      return res.status(400).json({
        message: "Please explain your appeal in at least a short paragraph",
      });
    }

    participant.appeal = {
      message: message.slice(0, 1200),
      status: "pending",
      submittedAt: new Date(),
      reviewedAt: null,
      adminNote: "",
    };
    await participant.save();

    const { notifyAllAdmins } = await import("../../lib/notify");
    await notifyAllAdmins(
      "Quiz disqualification appeal",
      `${participant.displayName} appealed disqualification on “${competition.title}”.`,
      `/laps-quizzes?tab=participants&competition=${String(competition._id)}`,
      "quiz",
    ).catch(() => undefined);

    if (userId) {
      await logQuizAction({
        actor: userId,
        action: "competition.appeal",
        competition: competition._id,
        meta: { participantId: String(participant._id) },
      });
    }

    res.json(participant);
  } catch (error) {
    console.error("appealDisqualification error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const reviewAppeal = async (req: Request, res: Response) => {
  try {
    if (!isQuizStaff(req)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const competitionId = paramId(req);
    const participantId = String(req.params.participantId || "");
    const decision = String(req.body?.decision || "");
    if (!["accepted", "rejected"].includes(decision)) {
      return res.status(400).json({ message: "decision must be accepted or rejected" });
    }

    const participant = await QuizParticipant.findOne({
      _id: participantId,
      competition: competitionId,
    });
    if (!participant) {
      return res.status(404).json({ message: "Participant not found" });
    }
    if (participant.appeal?.status !== "pending") {
      return res.status(400).json({ message: "No pending appeal to review" });
    }

    const adminNote = String(req.body?.adminNote ?? "").trim().slice(0, 500);
    participant.appeal = {
      message: participant.appeal?.message || "",
      status: decision as "accepted" | "rejected",
      submittedAt: participant.appeal?.submittedAt || null,
      reviewedAt: new Date(),
      adminNote,
    };
    if (decision === "accepted") {
      participant.status = "registered";
    }
    await participant.save();

    const { notifyUser } = await import("../../lib/notify");
    await notifyUser(
      String(participant.user),
      decision === "accepted"
        ? "Disqualification appeal accepted"
        : "Disqualification appeal rejected",
      decision === "accepted"
        ? "Your arena appeal was accepted. You may register/compete again where allowed."
        : `Your arena appeal was rejected.${adminNote ? ` Note: ${adminNote}` : ""}`,
      `/app/quizzes/${competitionId}`,
      "quiz",
    ).catch(() => undefined);

    res.json(participant);
  } catch (error) {
    console.error("reviewAppeal error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

async function attachLeaderboardImages<T extends { userId: string }>(
  entries: T[],
) {
  const ids = entries
    .map((row) => asObjectId(row.userId))
    .filter(Boolean);
  if (!ids.length) return entries.map((row) => ({ ...row, image: null }));

  const users = await userCollection()
    .find({ _id: { $in: ids as any } })
    .project({ image: 1, name: 1, email: 1, department: 1 })
    .toArray();
  const byId = new Map(users.map((row: any) => [String(row._id), row]));

  return entries.map((row) => {
    const user = byId.get(row.userId);
    const existing = row as T & { department?: string | null };
    return {
      ...row,
      image: user?.image || null,
      email: user?.email || null,
      department: existing.department || user?.department || null,
    };
  });
}

export const competitionLeaderboard = async (req: Request, res: Response) => {
  try {
    const competition = await QuizCompetition.findById(paramId(req));
    if (!competition) {
      return res.status(404).json({ message: "Competition not found" });
    }
    const stageId = req.query.stageId ? String(req.query.stageId) : null;
    const stage = stageId ? findStage(competition, stageId) : null;

    if (stage?.type === "live") {
      const rows = await QuizParticipant.find({
        competition: competition._id,
        status: { $in: ["competitor", "qualified", "registered"] },
      })
        .sort({ liveScore: -1, liveCorrect: -1, updatedAt: 1 })
        .limit(100);
      const entries = await attachLeaderboardImages(
        rows.map((row, index) => ({
          rank: index + 1,
          userId: String(row.user),
          displayName: row.displayName,
          academicLevel: row.academicLevel,
          department: row.department || null,
          score: row.liveScore,
          correct: row.liveCorrect,
          wrong: row.liveWrong,
          status: row.status,
        })),
      );
      return res.json({ mode: "live", entries });
    }

    const match: Record<string, unknown> = {
      competition: competition._id,
      status: { $in: ["submitted", "auto_submitted"] },
      isPractice: false,
    };
    if (stageId) match.stageId = asObjectId(stageId);

    const attempts = await QuizAttemptV2.aggregate([
      { $match: match },
      { $sort: { score: -1, submittedAt: 1 } },
      {
        $group: {
          _id: "$user",
          score: { $max: "$score" },
          percent: { $max: "$percent" },
          attemptId: { $first: "$_id" },
          submittedAt: { $min: "$submittedAt" },
        },
      },
      { $sort: { score: -1, submittedAt: 1 } },
      { $limit: 100 },
    ]);

    const userIds = attempts.map((row) => row._id);
    const participants = await QuizParticipant.find({
      competition: competition._id,
      user: { $in: userIds },
    });
    const byUser = new Map(
      participants.map((row) => [String(row.user), row]),
    );

    const entries = await attachLeaderboardImages(
      attempts.map((row, index) => {
        const participant = byUser.get(String(row._id));
        return {
          rank: index + 1,
          userId: String(row._id),
          displayName: participant?.displayName || "Participant",
          academicLevel: participant?.academicLevel,
          department: participant?.department || null,
          score: row.score,
          percent: row.percent,
          attemptId: String(row.attemptId),
          submittedAt: row.submittedAt,
          status: participant?.status,
        };
      }),
    );

    res.json({ mode: "qualifier", entries });
  } catch (error) {
    console.error("competitionLeaderboard error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const myCompetitionHistory = async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const participants = await QuizParticipant.find({ user: userId }).sort({
      updatedAt: -1,
    });
    const competitionIds = participants.map((row) => row.competition);
    const competitions = await QuizCompetition.find({
      _id: { $in: competitionIds },
    });
    const byId = new Map(competitions.map((row) => [String(row._id), row]));
    const attempts = await QuizAttemptV2.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({
      participations: participants.map((row) => ({
        ...row.toObject(),
        competition: byId.get(String(row.competition))
          ? publicCompetition(byId.get(String(row.competition))!)
          : null,
      })),
      attempts,
    });
  } catch (error) {
    console.error("myCompetitionHistory error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const exportResults = async (req: Request, res: Response) => {
  try {
    const competition = await QuizCompetition.findById(paramId(req));
    if (!competition) {
      return res.status(404).json({ message: "Competition not found" });
    }
    const participants = await QuizParticipant.find({
      competition: competition._id,
    }).sort({ liveScore: -1, registeredAt: 1 });
    const attempts = await QuizAttemptV2.find({
      competition: competition._id,
      isPractice: false,
    }).sort({ score: -1 });

    res.json({
      competition: {
        _id: competition._id,
        title: competition.title,
        status: competition.status,
        mode: competition.mode,
      },
      participants,
      attempts,
      exportedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("exportResults error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
