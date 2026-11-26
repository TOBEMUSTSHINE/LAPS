import * as z from "zod";
import { ACADEMIC_LEVELS } from "@/components/laps/format";
import { isNigerianPhone } from "@/lib/nigerianPhone";
import type { Role } from "@/types";

const MEMBERSHIP_STATUSES = [
  "active",
  "graduated",
  "on_leave",
  "suspended",
  "withdrawn",
  "resigned",
] as const;

export const userSchema = (isEdit: boolean) => {
  return z.object({
    name: z.string().min(2, "Name is required"),
    email: z.email("Invalid email address"),
    phone: z
      .string()
      .min(1, "Phone number is required")
      .refine(isNigerianPhone, "Enter a valid Nigerian phone number"),
    academicLevel: z.string().optional(),
    matricNumber: z.string().optional(),
    duesStatus: z.string().optional(),
    aiAccessActive: z.string().optional(),
    status: z.enum(MEMBERSHIP_STATUSES).optional(),
    password: isEdit
      ? z
          .string()
          .optional()
          .refine((val) => !val || val.length >= 6, {
            message: "Password must be at least 6 characters",
          })
      : z.string().min(8, "Password must be at least 8 characters"),
  });
};

export type UserValues = z.infer<ReturnType<typeof userSchema>>;

export const ACADEMIC_LEVEL_OPTIONS = ACADEMIC_LEVELS.map((level) => ({
  label: level,
  value: level,
}));

export const DUES_STATUS_OPTIONS = [
  { label: "Unpaid", value: "unpaid" },
  { label: "Pending review", value: "pending" },
  { label: "Paid", value: "paid" },
];

export const AI_ACCESS_OPTIONS = [
  { label: "Inactive", value: "inactive" },
  { label: "Active", value: "active" },
];

/** Student membership lifecycle. Ban is a separate timed moderation action. */
export const STUDENT_STATUS_OPTIONS = [
  { label: "Active", value: "active" },
  { label: "Graduated", value: "graduated" },
  { label: "On leave", value: "on_leave" },
  { label: "Suspended", value: "suspended" },
  { label: "Withdrawn", value: "withdrawn" },
];

/** Staff / admin lifecycle. */
export const STAFF_STATUS_OPTIONS = [
  { label: "Active", value: "active" },
  { label: "On leave", value: "on_leave" },
  { label: "Suspended", value: "suspended" },
  { label: "Resigned", value: "resigned" },
];

export function accountStatusOptions(role: Role) {
  return role === "student" ? STUDENT_STATUS_OPTIONS : STAFF_STATUS_OPTIONS;
}

/** @deprecated Prefer accountStatusOptions(role) */
export const ACCOUNT_STATUS_OPTIONS = STUDENT_STATUS_OPTIONS;
