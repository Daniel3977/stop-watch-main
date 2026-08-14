// Tiny WebAudio click generator — no external assets required.
// Lazily creates an AudioContext the first time it's needed (browsers
// require a user gesture before audio can play).

let ctx = null;

const ensureContext = () => {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  // Some browsers suspend the context until a user interaction.
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
};

/**
 * Play a short click tone. Safe to call even if audio is disabled —
 * it simply no-ops in that case.
 * @param {{frequency?: number, duration?: number, volume?: number}} [opts]
 */
export const playClick = ({ frequency = 880, duration = 0.06, volume = 0.08 } = {}) => {
  const audio = ensureContext();
  if (!audio) return;
  try {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'sine';
    osc.frequency.value = frequency;

    // ADSR-ish envelope to avoid clicks
    const now = audio.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration);
  } catch {
    /* audio failure should never break the app */
  }
};
