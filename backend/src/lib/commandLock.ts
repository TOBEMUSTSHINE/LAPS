import { getCommandState, type ICommandLockdown } from "../models/commandState";

export type LockKey = keyof ICommandLockdown;

export async function readLockdown(): Promise<ICommandLockdown> {
  const state = await getCommandState();
  return {
    registration: Boolean(state.lockdown?.registration),
    chat: Boolean(state.lockdown?.chat),
    ai: Boolean(state.lockdown?.ai),
    voting: Boolean(state.lockdown?.voting),
  };
}

export async function isLocked(key: LockKey): Promise<boolean> {
  const lockdown = await readLockdown();
  return Boolean(lockdown[key]);
}

export const LOCK_MESSAGES: Record<LockKey, string> = {
  registration:
    "New registrations are temporarily paused by association leadership.",
  chat: "Messaging is temporarily paused by association leadership.",
  ai: "AI Study is temporarily paused by association leadership.",
  voting: "Voting is temporarily paused by association leadership.",
};
