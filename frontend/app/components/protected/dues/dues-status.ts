import { CheckCircle2, Clock, XCircle } from "lucide-react";
import type { DuesSubmission } from "@/types";

export function statusTone(status: DuesSubmission["status"]) {
  if (status === "verified") {
    return {
      label: "Verified",
      badge:
        "border-emerald-200 bg-emerald-100 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300",
      Icon: CheckCircle2,
    };
  }
  if (status === "rejected") {
    return {
      label: "Rejected",
      badge:
        "border-rose-200 bg-rose-100 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300",
      Icon: XCircle,
    };
  }
  return {
    label: "Pending",
    badge:
      "border-amber-200 bg-amber-100 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
    Icon: Clock,
  };
}