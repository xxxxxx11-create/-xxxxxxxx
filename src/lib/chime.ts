/* A soft, pleasant bell synthesised with the Web Audio API — no asset files. */

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    if (!ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      ctx = new Ctor();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** Play a gentle ascending tone (default: a major-third two-note bell). */
export function chime(freqs: number[] = [523.25, 659.25, 783.99], duration = 1.4) {
  const ac = getCtx();
  if (!ac) return;
  const now = ac.currentTime;
  freqs.forEach((f, i) => {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "sine";
    osc.frequency.value = f;
    osc.connect(gain);
    gain.connect(ac.destination);
    const t0 = now + i * 0.16;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.16, t0 + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  });
}

/** Short single tick for interval bells. */
export function tick(freq = 880) {
  chime([freq], 0.5);
}
