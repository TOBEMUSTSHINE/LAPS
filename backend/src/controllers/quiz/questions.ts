import type { Request, Response } from "express";
import QuizQuestion from "../../models/quizQuestion";
import { logQuizAction } from "../../lib/quizAudit";
import { OPTION_KEYS, paramId, requireUserId } from "./helpers";

const normalizeOptions = (input: unknown) => {
  if (!Array.isArray(input) || input.length < 2 || input.length > 6) return null;
  const options = [];
  for (let i = 0; i < input.length; i += 1) {
    const raw = input[i];
    if (typeof raw === "string") {
      const text = raw.trim();
      if (!text) return null;
      options.push({ key: OPTION_KEYS[i] || `O${i}`, text });
      continue;
    }
    if (!raw || typeof raw !== "object") return null;
    const text = String((raw as { text?: unknown }).text ?? "").trim();
    if (!text) return null;
    const key =
      String((raw as { key?: unknown }).key ?? OPTION_KEYS[i] ?? `O${i}`).trim() ||
      OPTION_KEYS[i] ||
      `O${i}`;
    options.push({ key, text });
  }
  return options;
};

export const listQuestions = async (req: Request, res: Response) => {
  try {
    const filter: Record<string, unknown> = { archived: { $ne: true } };
    if (req.query.subject) filter.subject = String(req.query.subject);
    if (req.query.academicLevel) {
      filter.academicLevel = String(req.query.academicLevel);
    }
    if (req.query.difficulty) filter.difficulty = String(req.query.difficulty);
    if (req.query.q) {
      filter.$text = { $search: String(req.query.q) };
    }
    if (req.query.includeArchived === "1") delete filter.archived;

    const questions = await QuizQuestion.find(filter)
      .sort({ updatedAt: -1 })
      .limit(Math.min(Number(req.query.limit) || 200, 500));
    res.json(questions);
  } catch (error) {
    console.error("listQuestions error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getQuestion = async (req: Request, res: Response) => {
  try {
    const question = await QuizQuestion.findById(paramId(req));
    if (!question) return res.status(404).json({ message: "Question not found" });
    res.json(question);
  } catch (error) {
    console.error("getQuestion error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const createQuestion = async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const prompt = String(req.body?.prompt ?? "").trim();
    const options = normalizeOptions(req.body?.options);
    if (!prompt || !options) {
      return res.status(400).json({
        message: "Provide a prompt and 2–6 answer options",
      });
    }

    let correctOptionKey = String(req.body?.correctOptionKey ?? "").trim();
    if (!correctOptionKey && req.body?.correctIndex != null) {
      correctOptionKey = options[Number(req.body.correctIndex)]?.key ?? "";
    }
    if (!options.some((option) => option.key === correctOptionKey)) {
      return res.status(400).json({ message: "correctOptionKey is invalid" });
    }

    const question = await QuizQuestion.create({
      prompt,
      imageUrl: req.body?.imageUrl,
      options,
      correctOptionKey,
      explanation: req.body?.explanation,
      subject: req.body?.subject,
      academicLevel: req.body?.academicLevel,
      difficulty: req.body?.difficulty || "medium",
      marks: Number(req.body?.marks ?? 1) || 1,
      negativeMarks: Math.max(0, Number(req.body?.negativeMarks ?? 0) || 0),
      tags: Array.isArray(req.body?.tags) ? req.body.tags : [],
      createdBy: userId,
    });

    await logQuizAction({
      actor: userId,
      action: "question.create",
      detail: question.prompt.slice(0, 80),
      meta: { questionId: String(question._id) },
    });

    res.status(201).json(question);
  } catch (error) {
    console.error("createQuestion error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateQuestion = async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    const question = await QuizQuestion.findById(paramId(req));
    if (!question) return res.status(404).json({ message: "Question not found" });

    if (typeof req.body?.prompt === "string") question.prompt = req.body.prompt.trim();
    if (typeof req.body?.imageUrl === "string") question.imageUrl = req.body.imageUrl;
    if (typeof req.body?.explanation === "string") {
      question.explanation = req.body.explanation;
    }
    if (typeof req.body?.subject === "string") question.subject = req.body.subject;
    if (typeof req.body?.academicLevel === "string") {
      question.academicLevel = req.body.academicLevel;
    }
    if (typeof req.body?.difficulty === "string") {
      question.difficulty = req.body.difficulty;
    }
    if (req.body?.marks != null) question.marks = Number(req.body.marks) || 1;
    if (req.body?.negativeMarks != null) {
      question.negativeMarks = Math.max(0, Number(req.body.negativeMarks) || 0);
    }
    if (Array.isArray(req.body?.tags)) question.tags = req.body.tags;
    if (typeof req.body?.archived === "boolean") question.archived = req.body.archived;

    if (req.body?.options !== undefined) {
      const options = normalizeOptions(req.body.options);
      if (!options) {
        return res.status(400).json({ message: "Invalid options" });
      }
      question.options = options;
    }

    if (req.body?.correctOptionKey != null || req.body?.correctIndex != null) {
      let correctOptionKey = String(req.body?.correctOptionKey ?? "").trim();
      if (!correctOptionKey && req.body?.correctIndex != null) {
        correctOptionKey =
          question.options[Number(req.body.correctIndex)]?.key ?? "";
      }
      if (!question.options.some((option) => option.key === correctOptionKey)) {
        return res.status(400).json({ message: "correctOptionKey is invalid" });
      }
      question.correctOptionKey = correctOptionKey;
    }

    await question.save();
    if (userId) {
      await logQuizAction({
        actor: userId,
        action: "question.update",
        meta: { questionId: String(question._id) },
      });
    }
    res.json(question);
  } catch (error) {
    console.error("updateQuestion error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteQuestion = async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    const question = await QuizQuestion.findById(paramId(req));
    if (!question) return res.status(404).json({ message: "Question not found" });
    question.archived = true;
    await question.save();
    if (userId) {
      await logQuizAction({
        actor: userId,
        action: "question.archive",
        meta: { questionId: String(question._id) },
      });
    }
    res.json({ message: "Question archived" });
  } catch (error) {
    console.error("deleteQuestion error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const importQuestions = async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const rows = Array.isArray(req.body?.questions) ? req.body.questions : [];
    if (!rows.length) {
      return res.status(400).json({ message: "Provide questions array" });
    }

    const created = [];
    const errors: Array<{ index: number; message: string }> = [];

    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i];
      const prompt = String(row?.prompt ?? "").trim();
      const options = normalizeOptions(row?.options);
      if (!prompt || !options) {
        errors.push({ index: i, message: "Invalid prompt/options" });
        continue;
      }
      let correctOptionKey = String(row?.correctOptionKey ?? "").trim();
      if (!correctOptionKey && row?.correctIndex != null) {
        correctOptionKey = options[Number(row.correctIndex)]?.key ?? "";
      }
      if (!options.some((option) => option.key === correctOptionKey)) {
        errors.push({ index: i, message: "Invalid correct answer" });
        continue;
      }
      const question = await QuizQuestion.create({
        prompt,
        imageUrl: row?.imageUrl,
        options,
        correctOptionKey,
        explanation: row?.explanation,
        subject: row?.subject || req.body?.subject,
        academicLevel: row?.academicLevel || req.body?.academicLevel,
        difficulty: row?.difficulty || "medium",
        marks: Number(row?.marks ?? 1) || 1,
        negativeMarks: Math.max(0, Number(row?.negativeMarks ?? 0) || 0),
        tags: Array.isArray(row?.tags) ? row.tags : [],
        createdBy: userId,
      });
      created.push(question);
    }

    await logQuizAction({
      actor: userId,
      action: "question.import",
      detail: `Imported ${created.length} questions`,
      meta: { created: created.length, errors: errors.length },
    });

    res.status(201).json({ created: created.length, questions: created, errors });
  } catch (error) {
    console.error("importQuestions error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
