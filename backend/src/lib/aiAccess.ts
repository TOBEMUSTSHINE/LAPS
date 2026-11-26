import { normalizeAcademicLevel } from "./electionEligibility";
import { asObjectId, userCollection } from "./userRef";

/** Default AI entitlement length after dues verification. */
export function defaultAiAccessExpiry(from = new Date()) {
  const expires = new Date(from);
  expires.setFullYear(expires.getFullYear() + 1);
  return expires;
}

/**
 * Unscoped packs (no academicLevel) are visible to any entitled student.
 * Otherwise levels must match after normalization ("200" ≈ "200 Level").
 */
export function studentLevelMatchesMaterial(
  userLevel?: string | null,
  materialLevel?: string | null,
) {
  const materialNorm = normalizeAcademicLevel(materialLevel);
  if (!materialNorm) return true;
  const userNorm = normalizeAcademicLevel(userLevel);
  if (!userNorm) return false;
  return userNorm === materialNorm;
}

export async function loadStudentAccessProfile(userId: string) {
  const oid = asObjectId(userId);
  if (!oid) return null;
  return userCollection().findOne(
    { _id: oid },
    {
      projection: {
        academicLevel: 1,
        duesStatus: 1,
        aiAccessActive: 1,
        aiAccessExpiresAt: 1,
        aiAccessSource: 1,
      },
    },
  );
}

/** Grant AI study after dues verification. */
export async function grantAiAccessFromDues(userId: unknown) {
  const oid = asObjectId(String(userId));
  if (!oid) return;
  await userCollection().updateOne(
    { _id: oid },
    {
      $set: {
        duesStatus: "paid",
        aiAccessActive: true,
        aiAccessExpiresAt: defaultAiAccessExpiry(),
        aiAccessSource: "dues",
      },
    },
  );
}

/**
 * Mark dues unpaid. Revoke AI only when it was dues-linked (or untagged).
 * Staff-granted entitlements stay active.
 */
export async function revokeAiAccessAfterDuesLoss(userId: unknown) {
  const oid = asObjectId(String(userId));
  if (!oid) return;

  await userCollection().updateOne(
    { _id: oid },
    { $set: { duesStatus: "unpaid" } },
  );

  await userCollection().updateOne(
    {
      _id: oid,
      $or: [
        { aiAccessSource: "dues" },
        { aiAccessSource: { $exists: false } },
        { aiAccessSource: null },
        { aiAccessSource: "" },
      ],
    },
    {
      $set: {
        aiAccessActive: false,
        aiAccessExpiresAt: null,
        aiAccessSource: null,
      },
    },
  );
}
