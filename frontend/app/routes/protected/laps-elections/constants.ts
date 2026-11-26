export type FormStep = "basics" | "positions" | "criteria" | "schedule";

export const POSITION_PRESETS = [
  "President",
  "Vice President",
  "General Secretary",
  "Assistant General Secretary",
  "Financial Secretary",
  "Treasurer",
  "Public Relations Officer",
  "Welfare Director",
  "Academic Director",
  "Sports Director",
  "Social Director",
  "Editor-in-Chief",
  "Ex-Officio",
];

export const GENDER_OPTIONS = ["Male", "Female", "Other"];

export const MEMBERSHIP_STATUS_OPTIONS = [
  { label: "Active", value: "active" },
  { label: "Graduated", value: "graduated" },
  { label: "On leave", value: "on_leave" },
];

export const STEPS: { id: FormStep; label: string; hint: string }[] = [
  { id: "basics", label: "Basics", hint: "Title & story" },
  { id: "positions", label: "Offices", hint: "Who can contest" },
  { id: "criteria", label: "Criteria", hint: "Eligibility gates" },
  { id: "schedule", label: "Schedule", hint: "Windows & vote" },
];
