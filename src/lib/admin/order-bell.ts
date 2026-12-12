type BellAudience = "admin" | "customer";

const SOUND_KEYS: Record<BellAudience, string> = {
  admin: "sabrile-admin-sound",
  customer: "sabrile-customer-sound",
};

let audioCtx: AudioContext | null = null;
let unlocked = false;

function getContext() {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) audioCtx = new Ctor();
  return audioCtx;
}

function isSoundEnabled(audience: BellAudience) {
  if (typeof window === "undefined") return true;
  return window.localStorage.getItem(SOUND_KEYS[audience]) !== "off";
}

export function isAdminSoundEnabled() {
  return isSoundEnabled("admin");
}

export function setAdminSoundEnabled(enabled: boolean) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SOUND_KEYS.admin, enabled ? "on" : "off");
  if (enabled) void unlockOrderBell();
}

export async function unlockOrderBell() {
  const ctx = getContext();
  if (!ctx) return false;
  try {
    if (ctx.state === "suspended") await ctx.resume();
    unlocked = ctx.state === "running";
    return unlocked;
  } catch {
    return false;
  }
}

/** Sino curto de dois tons, no estilo campainha de restaurante. */
export function playOrderBell() {
  playBell("admin");
}

export function playCustomerBell() {
  playBell("customer");
}

function playBell(audience: BellAudience) {
  if (!isSoundEnabled(audience)) return;
  const ctx = getContext();
  if (!ctx) return;
  void ctx.resume().then(() => {
    const t = ctx.currentTime + 0.01;
    ding(ctx, t, 1046.5, 0.38);
    ding(ctx, t + 0.16, 1568, 0.32);
    ding(ctx, t + 0.16, 2093, 0.12);
  });
}

function ding(ctx: AudioContext, start: number, freq: number, volume: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, start);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(4200, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.15);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + 1.2);
}

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}
