import { z } from "zod";
import { isNigerianPhone } from "@/lib/nigerianPhone";
import { parseBirthdayParts } from "@/lib/birthday";

export const STUDENT_DEPARTMENTS = ["Physiotherapy"] as const;

function isValidBirthday(value: string) {
  return Boolean(parseBirthdayParts(value));
}

export const registerSchema = z
  .object({
    image: z.string().min(1, "Profile photo is required"),
    name: z.string().min(2, "Enter your full name"),
    email: z.string().email("Enter a valid email"),
    birthday: z
      .string()
      .min(1, "Birthday is required")
      .refine(isValidBirthday, "Pick your birthday month and day"),
    phone: z
      .string()
      .min(1, "Phone number is required")
      .refine(isNigerianPhone, "Enter a valid Nigerian number (e.g. 0803 123 4567)"),
    password: z
      .string()
      .min(8, "Use at least 8 characters")
      .regex(/[A-Za-z]/, "Include at least one letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirmPassword: z.string().min(1, "Confirm your password"),
    department: z.enum(STUDENT_DEPARTMENTS, {
      message: "Only Physiotherapy students can join LAPS",
    }),
    academicLevel: z.string().min(1, "Choose your level"),
    identityMode: z.enum(["matric", "provisional"], {
      message: "Choose your matric status",
    }),
    matricNumber: z.string().optional(),
    /** Honeypot — must stay empty */
    website: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.website?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["website"],
        message: "Registration rejected",
      });
    }
    if (value.password !== value.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Passwords do not match",
      });
    }
    if (value.identityMode === "matric" && !value.matricNumber?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["matricNumber"],
        message: "Enter your matric number",
      });
    }
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;

export type RegisterStepId =
  | "name"
  | "email"
  | "birthday"
  | "phone"
  | "password"
  | "confirm"
  | "level"
  | "identity"
  | "matric"
  | "photo";

export type RegisterStep = {
  id: RegisterStepId;
  title: string;
  subtitle: string;
  badge: string;
  fields: readonly (keyof RegisterFormValues)[];
  /** @deprecated Cards advance only via Next — kept for step metadata compat. */
  immediate?: boolean;
  /** Last card — submit instead of Next. */
  final?: boolean;
  gradient: string;
};

export const REGISTER_STEPS: readonly RegisterStep[] = [
  {
    id: "name",
    title: "What's your name?",
    subtitle: "Your full name as it appears on campus records.",
    badge: "Welcome",
    fields: ["name"],
    gradient: "linear-gradient(160deg,#0a1f4d 0%,#012360 48%,#1a4a8c 100%)",
  },
  {
    id: "email",
    title: "What's your email?",
    subtitle: "We'll use this to sign you in.",
    badge: "Contact",
    fields: ["email"],
    gradient: "linear-gradient(160deg,#0d2a5c 0%,#0D357D 52%,#1e5aa8 100%)",
  },
  {
    id: "birthday",
    title: "When's your birthday?",
    subtitle: "Month and day only — for your LAPS postcard.",
    badge: "Celebrate",
    fields: ["birthday"],
    immediate: true,
    gradient: "linear-gradient(160deg,#12284f 0%,#012360 40%,#8a6510 120%)",
  },
  {
    id: "phone",
    title: "Your phone number",
    subtitle: "A Nigerian mobile — one number per account.",
    badge: "Verify",
    fields: ["phone"],
    gradient: "linear-gradient(160deg,#0b2348 0%,#012360 50%,#0a4a6e 100%)",
  },
  {
    id: "password",
    title: "Create a password",
    subtitle: "At least 8 characters, with a letter and a number.",
    badge: "Security",
    fields: ["password"],
    gradient: "linear-gradient(160deg,#101c38 0%,#012360 55%,#2a3f6e 100%)",
  },
  {
    id: "confirm",
    title: "Confirm password",
    subtitle: "Type it once more to lock it in.",
    badge: "Security",
    fields: ["confirmPassword"],
    gradient: "linear-gradient(160deg,#101c38 0%,#0a2048 55%,#243a66 100%)",
  },
  {
    id: "level",
    title: "Your academic level",
    subtitle: "LAPS is for Physiotherapy students only.",
    badge: "Campus",
    fields: ["academicLevel"],
    immediate: true,
    gradient: "linear-gradient(160deg,#0c274e 0%,#012360 50%,#0d4a3a 110%)",
  },
  {
    id: "identity",
    title: "Matric status",
    subtitle: "Have your matric number, or joining provisionally?",
    badge: "Identity",
    fields: ["identityMode"],
    immediate: true,
    gradient: "linear-gradient(160deg,#132a52 0%,#012360 48%,#3d2a12 110%)",
  },
  {
    id: "matric",
    title: "Matric details",
    subtitle: "Enter your matric number or leave blank if provisional.",
    badge: "Identity",
    fields: ["matricNumber"],
    gradient: "linear-gradient(160deg,#0e2448 0%,#012360 55%,#1a3d72 100%)",
  },
  {
    id: "photo",
    title: "Add your photo",
    subtitle: "A clear face photo for your LAPS profile.",
    badge: "Almost in",
    fields: ["image"],
    final: true,
    gradient: "linear-gradient(160deg,#0a1f4d 0%,#012360 45%,#E8A317 160%)",
  },
] as const;
