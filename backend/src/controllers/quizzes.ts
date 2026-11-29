import type { Request, Response } from "express";
import Quiz from "../models/quiz";
import QuizAttempt from "../models/quizAttempt";
import { expandRoles } from "../lib/roles";
import { asObjectId, routeParam } from "../lib/userRef";

const STAFF = expandRoles(["admin", "superadmin", "academic_admin"]);

const normalizeQuestions = (input: unknown) => {
  if (!Array.isArray(input) || input.length === 0) return null;
  const questions = [];
  for (const raw of input) {
    if (!raw || typeof raw !== "object") return null;
    const prompt = (raw as { prompt?: unknown }).prompt;
    const options = (raw as { options?: unknown }).options;
    
    const correctIndex = Number((raw as { correctIndex?: unknown }).correctIndex);
    const points = Number((raw as { points?: unknown }).points ?? 1);
    if (typeof prompt !== "string" || !prompt.trim()) return null;
    if (!Array.isArray(options) || options.length < 2) return null;
    if (!options.every((option) => typeof option === "string")) return null;
    if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= options.length) {
      return null;
    }
    questions.push({
      prompt: prompt.trim(),
      options,
      correctIndex,
      points: Number.isFinite(points) && points > 0 ? points : 1,
    });
  }
  return questions;
};

const publicQuiz = (quiz: { toObject: () => { questions: Array<{ prompt: string; options: string[]; points: number }> } }) => {
  const plain = quiz.toObject();
  return {
    ...plain,
    questions: plain.questions.map((question) => ({
      prompt: question.prompt,
      options: question.options,
      points: question.points,
    })),
  };
};

export const listQuizzes = async (req: Request, res: Response) => {
  try {
    const role = (req as any).user?.role as string | undefined;
    const staff = STAFF.has(role ?? "");
    const quizzes = await Quiz.find(staff ? {} : { published: true }).sort({ createdAt: -1 });
    res.json(staff ? quizzes : quizzes.map((quiz) => publicQuiz(quiz)));
  } catch (error) {
    console.error("listQuizzes error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getQuiz = async (req: Request, res: Response) => {
  try {
    const quiz = await Quiz.findById(routeParam(req.params.id));
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });
    const role = (req as any).user?.role as string | undefined;
    const staff = STAFF.has(role ?? "");
    if (!staff && !quiz.published) return res.status(404).json({ message: "Quiz not found" });
    res.json(staff ? quiz : publicQuiz(quiz));
  } catch (error) {
    console.error("getQuiz error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const createQuiz = async (req: Request, res: Response) => {
  try {
    const userId = asObjectId((req as any).user?.id);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const { title, description, subject, academicLevel, published, timeLimitMinutes } =
      req.body ?? {};
    if (!title) return res.status(400).json({ message: "Title is required" });
    const questions = normalizeQuestions(req.body?.questions);
    if (!questions) {
      return res.status(400).json({ message: "Provide valid questions with options and a correct index" });
    }
    const quiz = await Quiz.create({
      title,
      description,
      subject,
      academicLevel,
      questions,
      published: Boolean(published),
      timeLimitMinutes,
      createdBy: userId,
    });
    res.status(201).json(quiz);
  } catch (error) {
    console.error("createQuiz error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateQuiz = async (req: Request, res: Response) => {
  try {
    const quiz = await Quiz.findById(routeParam(req.params.id));
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });
    if (typeof req.body?.title === "string") quiz.title = req.body.title;
    if (typeof req.body?.description === "string") quiz.description = req.body.description;
    if (typeof req.body?.subject === "string") quiz.subject = req.body.subject;
    if (typeof req.body?.academicLevel === "string") quiz.academicLevel = req.body.academicLevel;
    if (typeof req.body?.published === "boolean") quiz.published = req.body.published;
    if (req.body?.timeLimitMinutes !== undefined) quiz.timeLimitMinutes = req.body.timeLimitMinutes;
    if (req.body?.questions !== undefined) {
      const questions = normalizeQuestions(req.body.questions);
      if (!questions) {
        return res.status(400).json({ message: "Invalid questions" });
      }
      quiz.questions = questions;
    }
    await quiz.save();
    res.json(quiz);
  } catch (error) {
    console.error("updateQuiz error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteQuiz = async (req: Request, res: Response) => {
  try {
    const quiz = await Quiz.findByIdAndDelete(routeParam(req.params.id));
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });
    await QuizAttempt.deleteMany({ quiz: quiz._id });
    res.json({ message: "Quiz deleted" });
  } catch (error) {
    console.error("deleteQuiz error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const attemptQuiz = async (req: Request, res: Response) => {
  try {
    const userId = asObjectId((req as any).user?.id);
    const quiz = await Quiz.findById(routeParam(req.params.id));
    if (!userId || !quiz || !quiz.published) {
      return res.status(404).json({ message: "Quiz not found" });
    }
    const answers: unknown[] = Array.isArray(req.body?.answers) ? req.body.answers : [];
    if (answers.length !== quiz.questions.length) {
      return res.status(400).json({ message: "Answer every question" });
    }
    const selected = answers.map((value) => Number(value));
    let score = 0;
    let total = 0;
    quiz.questions.forEach((question, index) => {
      total += question.points;
      const choice = selected[index];
      if (choice === question.correctIndex) score += question.points;
    });
    const attempt = await QuizAttempt.create({
      quiz: quiz._id,
      user: userId,
      answers: selected,
      score,
      total,
      submittedAt: new Date(),
    });
    res.status(201).json({
      attemptId: attempt._id,
      score,
      total,
      percent: total ? Math.round((score / total) * 100) : 0,
    });
  } catch (error) {
    console.error("attemptQuiz error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const myAttempts = async (req: Request, res: Response) => {
  try {
    const userId = asObjectId((req as any).user?.id);
    const attempts = await QuizAttempt.find({
      quiz: routeParam(req.params.id),
      user: userId,
    }).sort({ createdAt: -1 });
    res.json(attempts);
  } catch (error) {
    console.error("myAttempts error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
