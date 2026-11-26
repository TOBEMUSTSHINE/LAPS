/**
 * Soft two-tone welcome chime (Web Audio) — no audio asset required.
 * Safe to call from a user gesture (form submit); browsers allow it after click.
 */
export function playWelcomeChime() {
  if (typeof window === "undefined") return;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);

    const tone = (freq: number, start: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.9, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(master);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    };

    const t0 = ctx.currentTime + 0.02;
    // Major arpeggio: C5 → E5 → G5 → soft C6
    tone(523.25, t0, 0.28);
    tone(659.25, t0 + 0.12, 0.32);
    tone(783.99, t0 + 0.26, 0.38);
    tone(1046.5, t0 + 0.42, 0.55);

    window.setTimeout(() => {
      void ctx.close();
    }, 1400);
  } catch {
    // Audio blocked or unsupported — modal still shows.
  }
}
