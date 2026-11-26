import type { Request } from "express";
import { type ElectionUserSnapshot } from "../../lib/electionEligibility";
import { asObjectId, userCollection } from "../../lib/userRef";

export const actor = (req: Request) => asObjectId((req as any).user?.id);

export const withinWindow = (election: { startAt?: Date | null; endAt?: Date | null }) => {
  const now = Date.now();
  if (election.startAt && new Date(election.startAt).getTime() > now) return false;
  if (election.endAt && new Date(election.endAt).getTime() < now) return false;
  return true;
};

export const loadUser = async (
  userId: ReturnType<typeof asObjectId>,
): Promise<ElectionUserSnapshot | null> => {
  if (!userId) return null;
  const doc = await userCollection().findOne(
    { _id: userId },
    {
      projection: {
        name: 1,
        duesStatus: 1,
        matricNumber: 1,
        matricStatus: 1,
        isProvisional: 1,
        academicLevel: 1,
        gender: 1,
        status: 1,
        phone: 1,
        emailVerified: 1,
        banned: 1,
        department: 1,
        faculty: 1,
        cgpa: 1,
      },
    },
  );
  if (!doc) return null;
  return {
    name: typeof doc.name === "string" ? doc.name : null,
    duesStatus: typeof doc.duesStatus === "string" ? doc.duesStatus : null,
    matricNumber: typeof doc.matricNumber === "string" ? doc.matricNumber : null,
    matricStatus: typeof doc.matricStatus === "string" ? doc.matricStatus : null,
    isProvisional: typeof doc.isProvisional === "boolean" ? doc.isProvisional : null,
    academicLevel:
      typeof doc.academicLevel === "string" ? doc.academicLevel : null,
    gender: typeof doc.gender === "string" ? doc.gender : null,
    status: typeof doc.status === "string" ? doc.status : null,
    phone: typeof doc.phone === "string" ? doc.phone : null,
    emailVerified:
      typeof doc.emailVerified === "boolean" ? doc.emailVerified : null,
    banned: typeof doc.banned === "boolean" ? doc.banned : null,
    department: typeof doc.department === "string" ? doc.department : null,
    faculty: typeof doc.faculty === "string" ? doc.faculty : null,
    cgpa: typeof doc.cgpa === "number" ? doc.cgpa : null,
  };
};