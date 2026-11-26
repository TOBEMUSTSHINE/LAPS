import type { IElection, IElectionRequirements } from "../models/election";

export type ElectionUserSnapshot = {
  name?: string | null;
  duesStatus?: string | null;
  matricNumber?: string | null;
  matricStatus?: string | null;
  isProvisional?: boolean | null;
  academicLevel?: string | null;
  gender?: string | null;
  status?: string | null;
  phone?: string | null;
  emailVerified?: boolean | null;
  banned?: boolean | null;
  department?: string | null;
  faculty?: string | null;
  cgpa?: number | null;
};

export type EligibilityResult = {
  eligible: boolean;
  canRegister: boolean;
  reasons: string[];
  checks: {
    key: string;
    label: string;
    ok: boolean;
  }[];
};

type Check = {
  key: string;
  label: string;
  failReason: string;
  ok: boolean;
  /** When false, failure does not block eligibility (informational only). */
  hard?: boolean;
};

const withinRegisterWindow = (election: {
  registerStartAt?: Date | null;
  registerEndAt?: Date | null;
}) => {
  const now = Date.now();
  if (election.registerStartAt && new Date(election.registerStartAt).getTime() > now) {
    return false;
  }
  if (election.registerEndAt && new Date(election.registerEndAt).getTime() < now) {
    return false;
  }
  return true;
};

/** Normalize "100", "100 Level", "100L" etc. for reliable matching */
export function normalizeAcademicLevel(value?: string | null) {
  if (!value) return "";
  const raw = String(value).trim().toLowerCase();
  const digit = raw.match(/\b([1-5])00\b/);
  if (digit) return `${digit[1]}00 level`;
  return raw.replace(/\s+/g, " ");
}

export function levelMatches(
  userLevel: string | null | undefined,
  allowed: string[],
) {
  if (!allowed.length) return true;
  const userNorm = normalizeAcademicLevel(userLevel);
  if (!userNorm) return false;
  return allowed.some((level) => normalizeAcademicLevel(level) === userNorm);
}

function normalizeToken(value?: string | null) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function listMatches(
  userValue: string | null | undefined,
  allowed: string[],
) {
  if (!allowed.length) return true;
  const userNorm = normalizeToken(userValue);
  if (!userNorm) return false;
  return allowed.some((item) => normalizeToken(item) === userNorm);
}

function optionalNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function defaultRequirements(): IElectionRequirements {
  return {
    requirePaidDues: true,
    requireConfirmedMatric: true,
    requireActiveMembership: true,
    requireNotBanned: true,
    requirePhone: false,
    requireEmailVerified: false,
    requireManifesto: false,
    requirePhoto: false,
    academicLevels: [],
    allowedGenders: [],
    departments: [],
    faculties: [],
    membershipStatuses: [],
    minCgpa: null,
    maxCgpa: null,
    minManifestoWords: null,
    maxCandidatesPerPosition: null,
    customRules: [],
  };
}

export function evaluateElectionEligibility(
  election: Pick<
    IElection,
    | "status"
    | "allowRegistration"
    | "registerStartAt"
    | "registerEndAt"
    | "requirements"
    | "allowedPositions"
    | "positions"
  >,
  user: ElectionUserSnapshot,
) {
  const req = {
    ...defaultRequirements(),
    ...(election.requirements ?? {}),
  };

  const paid = (user.duesStatus || "unpaid") === "paid";
  const confirmedMatric =
    Boolean(user.matricNumber) &&
    user.isProvisional !== true &&
    user.matricStatus !== "provisional";
  const levels = Array.isArray(req.academicLevels)
    ? req.academicLevels.filter(Boolean)
    : [];
  const genders = Array.isArray(req.allowedGenders)
    ? req.allowedGenders.filter(Boolean)
    : [];
  const departments = Array.isArray(req.departments)
    ? req.departments.filter(Boolean)
    : [];
  const faculties = Array.isArray(req.faculties)
    ? req.faculties.filter(Boolean)
    : [];
  const membershipStatuses = Array.isArray(req.membershipStatuses)
    ? req.membershipStatuses.filter(Boolean)
    : [];
  const levelOk = levelMatches(user.academicLevel, levels);
  const genderOk = listMatches(user.gender, genders);
  const departmentOk = listMatches(user.department, departments);
  const facultyOk = listMatches(user.faculty, faculties);
  const statusOk = membershipStatuses.length
    ? listMatches(user.status, membershipStatuses)
    : req.requireActiveMembership === false
      ? true
      : normalizeToken(user.status || "active") === "active";
  const notBanned = user.banned !== true;
  const hasPhone = Boolean(user.phone && String(user.phone).trim());
  const emailOk = user.emailVerified === true;
  const cgpa = typeof user.cgpa === "number" ? user.cgpa : null;
  const minCgpa = optionalNumber(req.minCgpa);
  const maxCgpa = optionalNumber(req.maxCgpa);
  const cgpaOk =
    (minCgpa == null || (cgpa != null && cgpa >= minCgpa)) &&
    (maxCgpa == null || (cgpa != null && cgpa <= maxCgpa));

  const checks: Check[] = [
    {
      key: "registration",
      label: "Candidate registration is open",
      failReason: "Candidate registration is closed or outside the window",
      ok:
        election.allowRegistration !== false &&
        election.status !== "closed" &&
        withinRegisterWindow(election),
    },
    {
      key: "level",
      label:
        levels.length > 0
          ? `Level must be one of: ${levels.join(", ")}`
          : "Any academic level",
      failReason:
        levels.length > 0
          ? `Your level (${user.academicLevel || "not set"}) is not in the allowed list (${levels.join(", ")})`
          : "Academic level requirement not met",
      ok: levelOk,
    },
    {
      key: "dues",
      label: "Association dues verified",
      failReason: "Association dues are not verified as paid",
      ok: req.requirePaidDues === false ? true : paid,
    },
    {
      key: "matric",
      label: "Confirmed matric number",
      failReason: "Confirmed matric number is required",
      ok: req.requireConfirmedMatric === false ? true : confirmedMatric,
    },
    {
      key: "membership",
      label: membershipStatuses.length
        ? `Membership status: ${membershipStatuses.join(", ")}`
        : req.requireActiveMembership
          ? "Active membership status"
          : "Any membership status",
      failReason: membershipStatuses.length
        ? `Your membership status (${user.status || "not set"}) is not allowed`
        : "Active membership is required",
      ok: statusOk,
    },
    {
      key: "banned",
      label: "Account not banned",
      failReason: "Banned accounts cannot contest",
      ok: req.requireNotBanned === false ? true : notBanned,
    },
    {
      key: "gender",
      label:
        genders.length > 0
          ? `Gender must be one of: ${genders.join(", ")}`
          : "Any gender",
      failReason: `Your gender (${user.gender || "not set"}) is not in the allowed list`,
      ok: genderOk,
    },
    {
      key: "department",
      label:
        departments.length > 0
          ? `Department must be one of: ${departments.join(", ")}`
          : "Any department",
      failReason: `Your department (${user.department || "not set"}) is not allowed`,
      ok: departmentOk,
    },
    {
      key: "faculty",
      label:
        faculties.length > 0
          ? `Faculty must be one of: ${faculties.join(", ")}`
          : "Any faculty",
      failReason: `Your faculty (${user.faculty || "not set"}) is not allowed`,
      ok: facultyOk,
    },
    {
      key: "phone",
      label: "Phone number on file",
      failReason: "A phone number is required on your profile",
      ok: req.requirePhone === false ? true : hasPhone,
    },
    {
      key: "email",
      label: "Verified email address",
      failReason: "A verified email address is required",
      ok: req.requireEmailVerified === false ? true : emailOk,
    },
    {
      key: "cgpa",
      label:
        minCgpa != null || maxCgpa != null
          ? `CGPA ${[
              minCgpa != null ? `≥ ${minCgpa}` : null,
              maxCgpa != null ? `≤ ${maxCgpa}` : null,
            ]
              .filter(Boolean)
              .join(" and ")}`
          : "No CGPA gate",
      failReason:
        cgpa == null
          ? "Your CGPA is not on file"
          : `Your CGPA (${cgpa}) is outside the allowed range`,
      ok:
        minCgpa == null && maxCgpa == null
          ? true
          : cgpaOk,
    },
  ];

  // Soft informational rules (shown, but don't block until profile fields exist)
  for (const rule of req.customRules ?? []) {
    if (!rule.trim()) continue;
    checks.push({
      key: `custom:${rule.slice(0, 24)}`,
      label: rule.trim(),
      failReason: rule.trim(),
      ok: true,
      hard: false,
    });
  }

  if (req.requireManifesto) {
    checks.push({
      key: "manifesto",
      label:
        req.minManifestoWords && req.minManifestoWords > 0
          ? `Write a manifesto (min ${req.minManifestoWords} words) — voters can preview it`
          : "Write a manifesto when applying — voters can preview it",
      failReason: "A manifesto is required",
      ok: true,
      hard: false,
    });
  }

  if (req.requirePhoto) {
    checks.push({
      key: "photo",
      label: "Candidate photo required when applying",
      failReason: "A photo is required",
      ok: true,
      hard: false,
    });
  }

  const hardFails = checks.filter(
    (check) => check.hard !== false && !check.ok,
  );
  const reasons = hardFails.map((check) => check.failReason);
  const eligible = hardFails
    .filter((check) => check.key !== "registration")
    .length === 0;
  const canRegister = hardFails.length === 0;

  const fromPositions = Array.isArray(election.positions)
    ? election.positions.map((p) => p.name).filter(Boolean)
    : [];
  const fromAllowed = Array.isArray(election.allowedPositions)
    ? election.allowedPositions.filter(Boolean)
    : [];

  return {
    eligible,
    canRegister,
    reasons,
    checks: checks.map(({ key, label, ok }) => ({ key, label, ok })),
    allowedPositions: fromPositions.length ? fromPositions : fromAllowed,
  } satisfies EligibilityResult & { allowedPositions: string[] };
}

export function normalizeRequirements(input: unknown): IElectionRequirements {
  const raw = (input ?? {}) as Record<string, unknown>;
  return {
    requirePaidDues: raw.requirePaidDues !== false,
    requireConfirmedMatric: raw.requireConfirmedMatric !== false,
    requireActiveMembership: raw.requireActiveMembership !== false,
    requireNotBanned: raw.requireNotBanned !== false,
    requirePhone: raw.requirePhone === true,
    requireEmailVerified: raw.requireEmailVerified === true,
    requireManifesto: raw.requireManifesto === true,
    requirePhoto: raw.requirePhoto === true,
    academicLevels: stringList(raw.academicLevels),
    allowedGenders: stringList(raw.allowedGenders),
    departments: stringList(raw.departments),
    faculties: stringList(raw.faculties),
    membershipStatuses: stringList(raw.membershipStatuses),
    minCgpa: optionalNumber(raw.minCgpa),
    maxCgpa: optionalNumber(raw.maxCgpa),
    minManifestoWords: optionalNumber(raw.minManifestoWords),
    maxCandidatesPerPosition: optionalNumber(raw.maxCandidatesPerPosition),
    customRules: stringList(raw.customRules),
  };
}

export function normalizePositions(input: unknown) {
  if (!Array.isArray(input)) return [];
  return input
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function normalizePositionConfigs(input: unknown) {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const out: { name: string; seats: number; description?: string }[] = [];
  for (const item of input) {
    if (typeof item === "string") {
      const name = item.trim();
      if (!name || seen.has(name.toLowerCase())) continue;
      seen.add(name.toLowerCase());
      out.push({ name, seats: 1 });
      continue;
    }
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const name = typeof row.name === "string" ? row.name.trim() : "";
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    const seatsRaw = optionalNumber(row.seats);
    out.push({
      name,
      seats: seatsRaw && seatsRaw > 0 ? Math.floor(seatsRaw) : 1,
      description:
        typeof row.description === "string" && row.description.trim()
          ? row.description.trim()
          : undefined,
    });
  }
  return out;
}
