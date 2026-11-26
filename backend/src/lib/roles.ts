/**
 * Role families: new officer keys alias legacy keys so existing accounts
 * keep working while admins can assign friendlier role names.
 */

export type Role =
  | "all"
  | "admin"
  | "superadmin"
  | "student"
  | "content_editor"
  | "editor_in_chief"
  | "election_admin"
  | "electoral_commissioner"
  | "dues_admin"
  | "finance_secretary"
  | "academic_admin"
  | "academic_officer"
  | "chat_moderator";

/** Groups of equivalent roles (any member grants the same capability). */
export const ROLE_FAMILIES = {
  content: ["content_editor", "editor_in_chief"],
  academic: ["academic_admin", "academic_officer"],
  election: ["election_admin", "electoral_commissioner"],
  dues: ["dues_admin", "finance_secretary"],
  chat: ["chat_moderator"],
  admin: ["admin", "superadmin"],
} as const;

export const OFFICER_ROLES = [
  "editor_in_chief",
  "academic_officer",
  "electoral_commissioner",
  "finance_secretary",
  // legacy equivalents
  "content_editor",
  "academic_admin",
  "election_admin",
  "dues_admin",
] as const;

export const STAFF_ROLES = [
  "admin",
  "superadmin",
  "chat_moderator",
  ...OFFICER_ROLES,
] as const;

export const ASSIGNABLE_ROLES = [
  "student",
  "editor_in_chief",
  "academic_officer",
  "electoral_commissioner",
  "finance_secretary",
  "chat_moderator",
  "admin",
  "superadmin",
  // legacy still assignable for compatibility
  "content_editor",
  "academic_admin",
  "election_admin",
  "dues_admin",
] as const;

const familyIndex = new Map<string, string[]>();
for (const members of Object.values(ROLE_FAMILIES)) {
  for (const member of members) {
    familyIndex.set(member, [...members]);
  }
}

/** Expand an allow-list so legacy + new aliases both pass. */
export function expandRoles(allowed: readonly string[]): Set<string> {
  const out = new Set<string>();
  for (const role of allowed) {
    out.add(role);
    const family = familyIndex.get(role);
    if (family) {
      for (const member of family) out.add(member);
    }
  }
  return out;
}

export function roleAllowed(
  userRole: string | null | undefined,
  allowed: readonly string[],
) {
  if (!userRole) return false;
  return expandRoles(allowed).has(userRole);
}

export function isStaffRole(role: unknown): role is string {
  return typeof role === "string" && (STAFF_ROLES as readonly string[]).includes(role);
}

export function isOfficerRole(role: unknown): role is string {
  return typeof role === "string" && (OFFICER_ROLES as readonly string[]).includes(role);
}

/** Officers + students share the student app (/app). */
export function canAccessStudentApp(role: unknown): boolean {
  return role === "student" || role === "user" || isOfficerRole(role);
}

export function isAcademicStaff(role: unknown) {
  return roleAllowed(String(role || ""), [
    "admin",
    "superadmin",
    "academic_admin",
    "academic_officer",
  ]);
}

export function isContentStaff(role: unknown) {
  return roleAllowed(String(role || ""), [
    "admin",
    "superadmin",
    "content_editor",
    "editor_in_chief",
  ]);
}

export function isElectionStaff(role: unknown) {
  return roleAllowed(String(role || ""), [
    "admin",
    "superadmin",
    "election_admin",
    "electoral_commissioner",
  ]);
}

export function isDuesStaff(role: unknown) {
  return roleAllowed(String(role || ""), [
    "admin",
    "superadmin",
    "dues_admin",
    "finance_secretary",
  ]);
}

function roleInFamily(members: readonly string[], role: string) {
  return members.includes(role);
}

export function roleFamilyKey(role: string | null | undefined): string {
  if (!role) return "unknown";
  if (role === "admin" || role === "superadmin") return "admin";
  if (roleInFamily(ROLE_FAMILIES.content, role)) return "content";
  if (roleInFamily(ROLE_FAMILIES.academic, role)) return "academic";
  if (roleInFamily(ROLE_FAMILIES.election, role)) return "election";
  if (roleInFamily(ROLE_FAMILIES.dues, role)) return "dues";
  if (role === "chat_moderator") return "chat";
  if (role === "student" || role === "user") return "student";
  return role;
}

export const ROLE_LABELS: Record<string, string> = {
  student: "Student",
  admin: "Admin",
  superadmin: "Superadmin",
  editor_in_chief: "Editor-in-Chief",
  content_editor: "Editor-in-Chief",
  academic_officer: "Academic Officer",
  academic_admin: "Academic Officer",
  electoral_commissioner: "Electoral Commissioner",
  election_admin: "Electoral Commissioner",
  finance_secretary: "Finance Secretary",
  dues_admin: "Finance Secretary",
  chat_moderator: "Chat Moderator",
};

export function roleLabel(role: string | null | undefined) {
  if (!role) return "Member";
  return ROLE_LABELS[role] || role.replaceAll("_", " ");
}
