import { levelMatches } from "./electionEligibility";
import type { IQuizCompetition } from "../models/quizCompetition";

export type QuizUserSnapshot = {
  name?: string | null;
  academicLevel?: string | null;
  department?: string | null;
  duesStatus?: string | null;
  banned?: boolean | null;
  role?: string | null;
};

export function evaluateQuizEligibility(
  competition: Pick<IQuizCompetition, "eligibility" | "registrationOpen" | "registrationStartAt" | "registrationEndAt" | "status">,
  user: QuizUserSnapshot,
) {
  const reasons: string[] = [];
  const checks: Array<{ key: string; label: string; ok: boolean }> = [];

  if (user.banned) {
    reasons.push("Account is banned");
    checks.push({ key: "banned", label: "Account active", ok: false });
  } else {
    checks.push({ key: "banned", label: "Account active", ok: true });
  }

  const levels = competition.eligibility?.levels ?? [];
  const levelOk = levelMatches(user.academicLevel, levels);
  checks.push({
    key: "level",
    label: levels.length ? `Level: ${levels.join(", ")}` : "Any academic level",
    ok: levelOk,
  });
  if (!levelOk) reasons.push("Your academic level is not eligible");

  const departments = (competition.eligibility?.departments ?? [])
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  if (departments.length) {
    const dept = String(user.department || "")
      .trim()
      .toLowerCase();
    const deptOk = departments.includes(dept);
    checks.push({ key: "department", label: "Department", ok: deptOk });
    if (!deptOk) reasons.push("Your department is not eligible");
  }

  if (competition.eligibility?.requireDues) {
    const duesOk = user.duesStatus === "paid";
    checks.push({ key: "dues", label: "Dues paid", ok: duesOk });
    if (!duesOk) reasons.push("Association dues must be paid");
  }

  const now = Date.now();
  let registrationOk = competition.registrationOpen;
  if (
    competition.registrationStartAt &&
    new Date(competition.registrationStartAt).getTime() > now
  ) {
    registrationOk = false;
  }
  if (
    competition.registrationEndAt &&
    new Date(competition.registrationEndAt).getTime() < now
  ) {
    registrationOk = false;
  }
  if (!["registration", "active"].includes(competition.status)) {
    registrationOk = false;
  }
  checks.push({
    key: "registration",
    label: "Registration open",
    ok: registrationOk,
  });
  if (!registrationOk) reasons.push("Registration is closed");

  const eligible = reasons.length === 0;
  return {
    eligible,
    canRegister: eligible && registrationOk,
    reasons,
    checks,
  };
}

export function stageWindowOpen(stage: {
  windowStart?: Date | null;
  windowEnd?: Date | null;
  status?: string;
}) {
  const now = Date.now();
  if (stage.status && !["open", "scheduled", "live"].includes(stage.status)) {
    if (stage.status === "closed" || stage.status === "ended") return false;
  }
  if (stage.windowStart && new Date(stage.windowStart).getTime() > now) {
    return false;
  }
  if (stage.windowEnd && new Date(stage.windowEnd).getTime() < now) {
    return false;
  }
  return true;
}
