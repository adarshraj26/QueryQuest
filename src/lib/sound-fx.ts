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
  return false;
}

export function setSoundEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SOUND_KEY, "false");
  void enabled;
}

function playTone(
  freqStart: number,
  freqEnd: number,
  durationSec: number,
  gainPeak: number,
  type: OscillatorType = "sine",
  delaySec = 0
) {
  void freqStart;
  void freqEnd;
  void durationSec;
  void gainPeak;
  void type;
  void delaySec;
  void getAudioContext;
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
