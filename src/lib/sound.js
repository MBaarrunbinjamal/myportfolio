let ctx = null;
let on = false;

export function enableSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === "suspended") ctx.resume();
    on = true;
    return true;
  } catch (error) {
    return false;
  }
}

export function isSoundOn() {
  return on;
}

export function tone(freq, duration = 0.2, type = "sine", gain = 0.05, when = 0) {
  if (!on || !ctx) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + duration + 0.05);
}

export function sweep(from, to, duration = 1.2, gain = 0.04) {
  if (!on || !ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + duration);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + duration * 0.4);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + duration + 0.05);
}

export function bootChime() {
  sweep(120, 520, 1.1, 0.05);
  tone(660, 0.35, "sine", 0.05, 1.0);
  tone(990, 0.5, "sine", 0.04, 1.15);
}