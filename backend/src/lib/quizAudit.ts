import QuizAuditLog from "../models/quizAuditLog";
import type mongoose from "mongoose";

export async function logQuizAction(params: {
  actor: mongoose.Types.ObjectId;
  action: string;
  competition?: mongoose.Types.ObjectId | null;
  detail?: string;
  meta?: Record<string, unknown>;
}) {
  try {
    await QuizAuditLog.create({
      actor: params.actor,
      action: params.action,
      competition: params.competition ?? null,
      detail: params.detail,
      meta: params.meta,
    });
  } catch (error) {
    console.error("quiz audit log failed:", error);
  }
}
