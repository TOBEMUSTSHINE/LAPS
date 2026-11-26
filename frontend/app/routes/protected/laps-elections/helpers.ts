import { toast } from "sonner";
import type { ElectionPosition, ElectionRequirements } from "@/types";

export function defaultRequirements(): ElectionRequirements {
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

export function defaultPositions(): ElectionPosition[] {
  return ["President", "Vice President", "Secretary", "Treasurer"].map(
    (name) => ({ name, seats: 1 }),
  );
}

export function toLocalInput(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fromLocalInput(value: string) {
  if (!value.trim()) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toISOString();
}

export function countCriteria(requirements: ElectionRequirements) {
  let n = 0;
  if (requirements.requirePaidDues) n += 1;
  if (requirements.requireConfirmedMatric) n += 1;
  if (requirements.requireActiveMembership) n += 1;
  if (requirements.requireNotBanned) n += 1;
  if (requirements.requirePhone) n += 1;
  if (requirements.requireEmailVerified) n += 1;
  if (requirements.requireManifesto) n += 1;
  if (requirements.requirePhoto) n += 1;
  if (requirements.academicLevels.length) n += 1;
  if (requirements.allowedGenders?.length) n += 1;
  if (requirements.membershipStatuses?.length) n += 1;
  if (requirements.minCgpa != null || requirements.maxCgpa != null) n += 1;
  if (requirements.maxCandidatesPerPosition) n += 1;
  n += requirements.customRules?.length ?? 0;
  return n;
}

export function togglePosition(
  list: ElectionPosition[],
  name: string,
  setter: (next: ElectionPosition[]) => void,
) {
  const exists = list.some(
    (item) => item.name.toLowerCase() === name.toLowerCase(),
  );
  setter(
    exists
      ? list.filter((item) => item.name.toLowerCase() !== name.toLowerCase())
      : [...list, { name, seats: 1 }],
  );
}

export function addCustomPosition(
  list: ElectionPosition[],
  value: string,
  setter: (next: ElectionPosition[]) => void,
  clear: (value: string) => void,
) {
  const name = value.trim();
  if (!name) return;
  if (list.some((item) => item.name.toLowerCase() === name.toLowerCase())) {
    toast.error("That office is already listed");
    return;
  }
  setter([...list, { name, seats: 1 }]);
  clear("");
}

export function updateSeats(
  list: ElectionPosition[],
  name: string,
  seats: number,
  setter: (next: ElectionPosition[]) => void,
) {
  setter(
    list.map((item) =>
      item.name === name
        ? { ...item, seats: Math.max(1, Math.floor(seats) || 1) }
        : item,
    ),
  );
}

export function toggleListValue(
  key: keyof ElectionRequirements,
  value: string,
  current: ElectionRequirements,
  setter: (next: ElectionRequirements) => void,
) {
  const list = Array.isArray(current[key])
    ? ([...(current[key] as string[])] as string[])
    : [];
  const has = list.includes(value);
  setter({
    ...current,
    [key]: has ? list.filter((item) => item !== value) : [...list, value],
  });
}
