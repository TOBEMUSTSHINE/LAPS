/**
 * Soft pop for the public nav modal — Web Audio, no asset file.
 * Call from a click/open gesture so browsers allow playback.
 */
export function playMenuPop() {
  if (typeof window === "undefined") return;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0.18;
    master.connect(ctx.destination);

    const t0 = ctx.currentTime + 0.01;
    const tone = (freq: number, start: number, duration: number, vol = 0.9) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(vol, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(master);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    };

    // Soft bounce: low thud → bright tick
    tone(220, t0, 0.18, 0.55);
    tone(523.25, t0 + 0.06, 0.22, 0.85);
    tone(783.99, t0 + 0.14, 0.28, 0.5);

    window.setTimeout(() => {
      void ctx.close();
    }, 700);
  } catch {
    // Audio blocked — modal still opens.
  }
}
