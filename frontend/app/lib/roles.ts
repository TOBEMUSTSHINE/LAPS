import type { Role } from "@/types";

/** Groups of equivalent roles (legacy + new names). */
export const ROLE_FAMILIES = {
  content: ["content_editor", "editor_in_chief"] as const,
  academic: ["academic_admin", "academic_officer"] as const,
  election: ["election_admin", "electoral_commissioner"] as const,
  dues: ["dues_admin", "finance_secretary"] as const,
  chat: ["chat_moderator"] as const,
  admin: ["admin", "superadmin"] as const,
};

export const OFFICER_ROLES: Role[] = [
  "editor_in_chief",
  "academic_officer",
  "electoral_commissioner",
  "finance_secretary",
  "content_editor",
  "academic_admin",
  "election_admin",
  "dues_admin",
];

export const STAFF_ROLES: Role[] = [
  "admin",
  "superadmin",
  "chat_moderator",
  ...OFFICER_ROLES,
];

/** Roles admins can assign in the UI (prefer new names). */
export const ASSIGNABLE_OFFICER_ROLES: Role[] = [
  "student",
  "editor_in_chief",
  "academic_officer",
  "electoral_commissioner",
  "finance_secretary",
  "chat_moderator",
  "admin",
];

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

const familyIndex = new Map<string, string[]>();
for (const members of Object.values(ROLE_FAMILIES)) {
  for (const member of members) {
    familyIndex.set(member, [...members]);
  }
}

export function expandRoles(allowed: readonly string[]): Set<string> {
  const out = new Set<string>();
  for (const role of allowed) {
    out.add(role);
    const family = familyIndex.get(role);
    if (family) for (const member of family) out.add(member);
  }
  return out;
}

/** Build a nav allow-list that includes legacy + new aliases. */
export function withRoleAliases(...roles: Role[]): Role[] {
  return [...expandRoles(roles)] as Role[];
}

export function roleAllowed(
  userRole: string | null | undefined,
  allowed: readonly string[],
) {
  if (!userRole) return false;
  return expandRoles(allowed).has(userRole);
}

export function isStaffRole(role: unknown): boolean {
  return typeof role === "string" && STAFF_ROLES.includes(role as Role);
}

export function isOfficerRole(role: unknown): boolean {
  return typeof role === "string" && OFFICER_ROLES.includes(role as Role);
}

export function canAccessStudentApp(role: unknown): boolean {
  return role === "student" || role === "user" || isOfficerRole(role);
}

export function roleFamilyKey(role: string | null | undefined): string {
  if (!role) return "unknown";
  if (role === "admin" || role === "superadmin") return "admin";
  if ((ROLE_FAMILIES.content as readonly string[]).includes(role))
    return "content";
  if ((ROLE_FAMILIES.academic as readonly string[]).includes(role))
    return "academic";
  if ((ROLE_FAMILIES.election as readonly string[]).includes(role))
    return "election";
  if ((ROLE_FAMILIES.dues as readonly string[]).includes(role)) return "dues";
  if (role === "chat_moderator") return "chat";
  if (role === "student" || role === "user") return "student";
  return role;
}

export function roleLabel(role: string | null | undefined) {
  if (!role) return "Member";
  return ROLE_LABELS[role] || role.replaceAll("_", " ");
}

export function homePathForRole(role?: string | null) {
  if (!role || role === "student" || role === "user") return "/app";
  return "/dashboard";
}

/** Officers / staff who also use the student app need a clear desk switch. */
export function canUseOfficerDesk(role: unknown): boolean {
  return isOfficerRole(role) || isStaffRole(role);
}

/** Short label for the officer/admin home switcher. */
export function deskLabelForRole(role: string | null | undefined): string {
  const family = roleFamilyKey(role);
  switch (family) {
    case "dues":
      return "Finance desk";
    case "election":
      return "Elections desk";
    case "academic":
      return "Academic desk";
    case "content":
      return "News desk";
    case "chat":
      return "Moderation desk";
    case "admin":
      return "Admin desk";
    default:
      return "Officer desk";
  }
}
