export type NotificationSoundKind =
  | "default"
  | "event"
  | "event_reminder"
  | "broadcast"
  | "silent";

const SOUND_PREF_KEY = "laps-notif-sound";
const UNLOCKED_KEY = "laps-sound-unlocked";
const recentKeys = new Map<string, number>();

let sharedCtx: AudioContext | null = null;

export function getSoundPrefEnabled() {
  if (typeof window === "undefined") return true;
  const raw = localStorage.getItem(SOUND_PREF_KEY);
  if (raw === null) return true;
  return raw !== "0";
}

export function setSoundPrefEnabled(enabled: boolean) {
  if (typeof window === "undefined") return;
  localStorage.setItem(SOUND_PREF_KEY, enabled ? "1" : "0");
}

function getCtx() {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) sharedCtx = new AudioCtx();
  return sharedCtx;
}

/** Call once after a user gesture so browsers allow audio. */
export async function unlockNotificationAudio() {
  const ctx = getCtx();
  if (!ctx) return false;
  try {
    if (ctx.state === "suspended") await ctx.resume();
    localStorage.setItem(UNLOCKED_KEY, "1");
    return true;
  } catch {
    return false;
  }
}

export function installSoundUnlockGesture() {
  if (typeof window === "undefined") return () => undefined;
  if (localStorage.getItem(UNLOCKED_KEY) === "1") {
    void unlockNotificationAudio();
    return () => undefined;
  }
  const unlock = () => {
    void unlockNotificationAudio();
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
  };
  window.addEventListener("pointerdown", unlock, { once: true });
  window.addEventListener("keydown", unlock, { once: true });
  return () => {
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
  };
}

function tone(
  ctx: AudioContext,
  {
    frequency,
    start,
    duration,
    type = "sine",
    gain = 0.08,
  }: {
    frequency: number;
    start: number;
    duration: number;
    type?: OscillatorType;
    gain?: number;
  },
) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

/** Deduped chime — same notification id only sounds once across listeners. */
export async function playNotificationSound(
  kind: NotificationSoundKind = "default",
  dedupeKey?: string,
) {
  if (kind === "silent") return;
  if (!getSoundPrefEnabled()) return;

  if (dedupeKey) {
    const now = Date.now();
    const prev = recentKeys.get(dedupeKey) || 0;
    if (now - prev < 2500) return;
    recentKeys.set(dedupeKey, now);
    if (recentKeys.size > 80) {
      for (const [key, at] of recentKeys) {
        if (now - at > 10_000) recentKeys.delete(key);
      }
    }
  }

  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    try {
      await ctx.resume();
    } catch {
      return;
    }
  }

  const now = ctx.currentTime;
  if (kind === "broadcast") {
    // Attention-grabbing triple chime for admin blasts
    tone(ctx, {
      frequency: 740,
      start: now,
      duration: 0.14,
      type: "triangle",
      gain: 0.11,
    });
    tone(ctx, {
      frequency: 988,
      start: now + 0.16,
      duration: 0.16,
      type: "triangle",
      gain: 0.12,
    });
    tone(ctx, {
      frequency: 1174,
      start: now + 0.34,
      duration: 0.28,
      type: "triangle",
      gain: 0.1,
    });
    return;
  }

  if (kind === "event") {
    tone(ctx, { frequency: 523.25, start: now, duration: 0.18, gain: 0.09 });
    tone(ctx, {
      frequency: 659.25,
      start: now + 0.14,
      duration: 0.22,
      gain: 0.1,
    });
    tone(ctx, {
      frequency: 783.99,
      start: now + 0.3,
      duration: 0.35,
      gain: 0.08,
    });
    return;
  }

  if (kind === "event_reminder") {
    tone(ctx, {
      frequency: 880,
      start: now,
      duration: 0.16,
      type: "triangle",
      gain: 0.11,
    });
    tone(ctx, {
      frequency: 880,
      start: now + 0.22,
      duration: 0.16,
      type: "triangle",
      gain: 0.11,
    });
    tone(ctx, {
      frequency: 1174.66,
      start: now + 0.48,
      duration: 0.28,
      type: "triangle",
      gain: 0.1,
    });
    return;
  }

  tone(ctx, { frequency: 640, start: now, duration: 0.2, gain: 0.07 });
}
