"use client";

const SOUND_KEY = "queryquest_sound_enabled";

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

export function isSoundEnabled(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(SOUND_KEY) === "true";
}

export function setSoundEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SOUND_KEY, enabled ? "true" : "false");
  window.dispatchEvent(new CustomEvent("queryquest-sound-change", { detail: enabled }));
}

function playTone(
  freqStart: number,
  freqEnd: number,
  durationSec: number,
  gainPeak: number,
  type: OscillatorType = "sine",
  delaySec = 0
) {
  if (!isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("queryquest-sound-play"));
  }

  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durationSec);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

/** Crisp tactile tick for stepping through flow diagrams or timeline pills. */
export function playStepClick(): void {
  playTone(540, 380, 0.045, 0.035, "triangle");
}

/** Subtle rising whoosh for row sorting / filter transitions. */
export function playRowWhoosh(): void {
  playTone(220, 480, 0.09, 0.02, "sine");
}

/** Bright pleasant two-note chime for passing a SQL check or lesson. */
export function playSuccessChime(): void {
  playTone(523.25, 523.25, 0.14, 0.045, "sine", 0);
  playTone(659.25, 659.25, 0.18, 0.05, "sine", 0.08);
  playTone(783.99, 783.99, 0.24, 0.045, "triangle", 0.16);
}

/** Soft low buzz for incorrect answer or syntax error. */
export function playErrorTone(): void {
  playTone(210, 155, 0.12, 0.035, "sawtooth");
}

/** Crisp pop for unlocking a badge, combo milestone, or evidence card. */
export function playComboPop(combo = 1): void {
  const base = Math.min(880, 380 + combo * 55);
  playTone(base, base * 1.25, 0.085, 0.04, "triangle");
}
