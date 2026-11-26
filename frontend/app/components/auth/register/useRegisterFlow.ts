import { API_URL } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import {
  encodeBirthdayMonthDay,
  parseBirthdayParts,
} from "@/lib/birthday";
import { normalizeNigerianPhone } from "@/lib/nigerianPhone";
import { toast } from "sonner";
import type { UseFormReturn } from "react-hook-form";
import {
  REGISTER_STEPS,
  type RegisterFormValues,
} from "./register-schema";

export async function verifyPhoneAvailable(phone: string) {
  const res = await fetch(`${API_URL}/public/check-phone`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone }),
  });
  const data = (await res.json()) as {
    available?: boolean;
    message?: string;
  };
  return data;
}

export function stepIndexById(id: string) {
  return REGISTER_STEPS.findIndex((s) => s.id === id);
}

export function phoneStepIndex() {
  return stepIndexById("phone");
}

export function photoStepIndex() {
  return stepIndexById("photo");
}

export function passwordStepIndex() {
  return stepIndexById("password");
}

export function birthdayStepIndex() {
  return stepIndexById("birthday");
}

/** @deprecated use phoneStepIndex */
export function contactStepIndex() {
  return phoneStepIndex();
}

/** @deprecated use passwordStepIndex */
export function securityStepIndex() {
  return passwordStepIndex();
}

export async function registerGoNext(
  step: number,
  form: UseFormReturn<RegisterFormValues>,
  onShake: () => void,
  setError: (message: string) => void,
): Promise<boolean> {
  setError("");
  const current = REGISTER_STEPS[step];
  if (!current) return false;

  const fields = [...current.fields];
  // Confirm password needs the match refine against password.
  if (current.id === "confirm" && !fields.includes("password")) {
    fields.unshift("password");
  }
  // Matric validation depends on identityMode.
  if (current.id === "matric" && !fields.includes("identityMode")) {
    fields.push("identityMode");
  }

  const ok = await form.trigger(fields as (keyof RegisterFormValues)[]);
  if (!ok) {
    if (current.id === "password" || current.id === "confirm") onShake();
    return false;
  }

  if (current.id === "phone") {
    const phone = normalizeNigerianPhone(form.getValues("phone"));
    if (!phone) {
      setError("Enter a valid Nigerian phone number");
      return false;
    }
    try {
      const data = await verifyPhoneAvailable(phone);
      if (!data.available) {
        const message =
          data.message || "This phone number is already registered";
        setError(message);
        form.setError("phone", { message });
        return false;
      }
    } catch {
      setError("Could not verify phone number. Try again.");
      return false;
    }
  }

  // Provisional matric can be empty — clear any leftover error.
  if (
    current.id === "matric" &&
    form.getValues("identityMode") === "provisional"
  ) {
    return true;
  }

  return true;
}

export async function submitRegister(
  values: RegisterFormValues,
  setError: (message: string) => void,
  setStep: (step: number) => void,
  onShake: () => void,
): Promise<"ok" | "fail"> {
  const phone = normalizeNigerianPhone(values.phone);
  if (!phone) {
    setError("Enter a valid Nigerian phone number");
    setStep(phoneStepIndex());
    return "fail";
  }
  if (!values.image) {
    setError("Profile photo is required");
    setStep(photoStepIndex());
    return "fail";
  }

  try {
    const checkData = await verifyPhoneAvailable(phone);
    if (!checkData.available) {
      setError(checkData.message || "This phone number is already registered");
      setStep(phoneStepIndex());
      return "fail";
    }
  } catch {
    setError("Could not verify phone number. Try again.");
    setStep(phoneStepIndex());
    return "fail";
  }

  const birthdayParts = parseBirthdayParts(values.birthday);
  const birthday =
    birthdayParts &&
    encodeBirthdayMonthDay(birthdayParts.month, birthdayParts.day);
  if (!birthday) {
    setError("Pick your birthday month and day");
    setStep(birthdayStepIndex());
    return "fail";
  }

  const matric = values.matricNumber?.trim();
  const result = await authClient.signUp.email({
    name: values.name,
    email: values.email,
    password: values.password,
    image: values.image,
    phone,
    birthday,
    department: values.department,
    academicLevel: values.academicLevel,
    matricNumber: values.identityMode === "matric" ? matric : undefined,
    pendingMatricNumber:
      values.identityMode === "provisional"
        ? matric || "provisional"
        : undefined,
    website: values.website || "",
  } as {
    name: string;
    email: string;
    password: string;
    image: string;
    phone: string;
    birthday: string;
    department: string;
    academicLevel: string;
    matricNumber?: string;
    pendingMatricNumber?: string;
    website?: string;
  });

  if (result.error) {
    const message = result.error.message || "Could not create account";
    setError(message);
    if (/phone/i.test(message)) setStep(phoneStepIndex());
    if (/photo|image/i.test(message)) setStep(photoStepIndex());
    if (/password/i.test(message)) {
      setStep(passwordStepIndex());
      onShake();
    }
    if (/birthday|birth/i.test(message)) setStep(birthdayStepIndex());
    return "fail";
  }

  await authClient.getSession();
  toast.success("Welcome to LAPS");
  return "ok";
}
