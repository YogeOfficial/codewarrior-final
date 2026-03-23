// Synthetic celebration sounds using Web Audio API — no external deps needed

const MUTE_KEY = "codewarrior_sfx_muted";

export function isSfxMuted(): boolean {
  return localStorage.getItem(MUTE_KEY) === "true";
}

export function setSfxMuted(muted: boolean) {
  localStorage.setItem(MUTE_KEY, String(muted));
}

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (isSfxMuted()) return null;
  if (!audioCtx) audioCtx = new AudioContext();
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function playTone(freq: number, duration: number, startTime: number, type: OscillatorType = "sine", gain = 0.15) {
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);
  g.gain.setValueAtTime(gain, startTime);
  g.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  osc.connect(g).connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration);
}

/** Ascending arpeggio — badge unlock */
export function playBadgeSound() {
  try {
    const ctx = getCtx();
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      playTone(freq, 0.25, now + i * 0.1, "sine", 0.12);
    });
    // Sparkle overlay
    playTone(1568, 0.4, now + 0.3, "sine", 0.06);
  } catch {
    // Audio not available — silent fallback
  }
}

/** Triumphant fanfare — level up */
export function playLevelUpSound() {
  try {
    const ctx = getCtx();
    const now = ctx.currentTime;
    // Power chord sequence
    const chords = [
      { freqs: [261.63, 329.63, 392], time: 0 },      // C major
      { freqs: [293.66, 369.99, 440], time: 0.2 },     // D major
      { freqs: [329.63, 415.30, 493.88], time: 0.4 },  // E major
      { freqs: [392, 493.88, 587.33], time: 0.55 },    // G major
      { freqs: [523.25, 659.25, 783.99], time: 0.7 },  // C major (octave up)
    ];
    chords.forEach(({ freqs, time }) => {
      freqs.forEach(freq => {
        playTone(freq, 0.35, now + time, "triangle", 0.1);
      });
    });
    // Shimmer
    playTone(1046.5, 0.6, now + 0.8, "sine", 0.05);
    playTone(1318.5, 0.6, now + 0.85, "sine", 0.04);
  } catch {
    // Audio not available — silent fallback
  }
}

/** Quick milestone chime */
export function playMilestoneSound() {
  try {
    const ctx = getCtx();
    const now = ctx.currentTime;
    playTone(587.33, 0.2, now, "triangle", 0.12);
    playTone(783.99, 0.2, now + 0.1, "triangle", 0.12);
    playTone(1046.5, 0.35, now + 0.2, "sine", 0.1);
  } catch {
    // Audio not available
  }
}
