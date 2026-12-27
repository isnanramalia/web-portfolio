"use client";

type SoundType =
  | "pop"
  | "click"
  | "toggle"
  | "trick"
  | "success"
  | "door"
  | "paw"
  | "tick"
  | "purr";

let audioCtx: AudioContext | null = null;
let soundEnabled = false;
const listeners = new Set<(enabled: boolean) => void>();

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function setSoundEnabled(next: boolean): void {
  soundEnabled = next;
  if (next) {
    playSound("toggle", true);
  }
  listeners.forEach((cb) => cb(soundEnabled));
}

export function subscribeSound(cb: (enabled: boolean) => void): () => void {
  listeners.add(cb);
  cb(soundEnabled);
  return () => {
    listeners.delete(cb);
  };
}

export function playSound(type: SoundType = "pop", force = false): void {
  if (!soundEnabled && !force) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playTone = (
    freqStart: number,
    freqEnd: number,
    duration: number,
    oscType: OscillatorType = "sine",
    gainPeak = 0.06,
    delay = 0,
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = oscType;
    osc.frequency.setValueAtTime(freqStart, now + delay);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, freqEnd),
      now + delay + duration,
    );

    gain.gain.setValueAtTime(0.0001, now + delay);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + delay + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + delay);
    osc.stop(now + delay + duration + 0.02);
  };

  switch (type) {
    case "click":
      playTone(520, 320, 0.055, "triangle", 0.04);
      break;
    case "toggle":
      playTone(440, 680, 0.08, "sine", 0.05);
      break;
    case "pop":
      playTone(340, 620, 0.09, "sine", 0.055);
      break;
    case "success":
      playTone(523.25, 659.25, 0.09, "sine", 0.05, 0);
      playTone(659.25, 783.99, 0.12, "sine", 0.05, 0.07);
      break;
    case "trick":
      playTone(523.25, 587.33, 0.08, "triangle", 0.055, 0);
      playTone(659.25, 783.99, 0.08, "triangle", 0.055, 0.06);
      playTone(783.99, 1046.5, 0.14, "sine", 0.06, 0.12);
      break;
    case "door":
      playTone(190, 250, 0.11, "sine", 0.032, 0);
      playTone(250, 210, 0.09, "triangle", 0.02, 0.06);
      break;
    case "paw":
      playTone(420, 610, 0.065, "sine", 0.038, 0);
      break;
    case "tick":
      playTone(680, 520, 0.032, "triangle", 0.018, 0);
      break;
    case "purr":
      playTone(96, 84, 0.22, "sine", 0.022, 0);
      playTone(144, 126, 0.26, "triangle", 0.01, 0.04);
      break;
  }
}
