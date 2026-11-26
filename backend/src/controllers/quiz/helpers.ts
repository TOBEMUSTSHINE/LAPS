import type { Request } from "express";
import type { IQuizCompetition, IQuizStage } from "../../models/quizCompetition";
import { expandRoles } from "../../lib/roles";
import { asObjectId, routeParam } from "../../lib/userRef";

export const QUIZ_STAFF = expandRoles([
  "admin",
  "superadmin",
  "academic_admin",
]);

export const isQuizStaff = (req: Request) =>
  QUIZ_STAFF.has(String((req as any).user?.role ?? ""));

export const requireUserId = (req: Request) => asObjectId((req as any).user?.id);

export const paramId = (req: Request, key = "id") =>
  routeParam((req.params as Record<string, string | string[] | undefined>)[key]);

export function findStage(
  competition: IQuizCompetition,
  stageId: string | undefined,
): IQuizStage | null {
  if (!stageId) return null;
  return (
    competition.stages.find((stage) => String(stage._id) === String(stageId)) ??
    null
  );
}

export function defaultProctoring() {
  return {
    enabled: true,
    requireWebcam: true,
    maxViolations: 1,
    disqualifyOnLeave: true,
    blockCopyPaste: true,
    requireFullscreen: true,
  };
}

export function makeDisplayCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i += 1) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return code;
}

export const OPTION_KEYS = ["A", "B", "C", "D", "E", "F"];
