// Tiny WebAudio synth: no audio files, every blip is generated live.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (!ctx) {
    if (typeof window === 'undefined') return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, length, type, gain) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

export function playFind(combo) {
  const base = 660 + Math.min(combo, 8) * 60;
  tone(base, 0, 0.16, 'sine', 0.16);
  tone(base * 1.5, 0.07, 0.22, 'sine', 0.14);
}

export function playWrong() {
  tone(160, 0, 0.22, 'sawtooth', 0.07);
  tone(120, 0.05, 0.24, 'sawtooth', 0.06);
}

export function playHint() {
  tone(880, 0, 0.14, 'triangle', 0.12);
  tone(1174, 0.1, 0.2, 'triangle', 0.1);
}

export function playBlink() {
  tone(440, 0, 0.1, 'sine', 0.08);
  tone(880, 0.06, 0.12, 'sine', 0.08);
  tone(440, 0.14, 0.1, 'sine', 0.08);
}

export function playClick() {
  tone(520, 0, 0.07, 'triangle', 0.08);
}

export function playTick() {
  tone(1046, 0, 0.06, 'square', 0.04);
}

export function playWin() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.32, 'triangle', 0.14));
}

export function playLose() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.14, 0.3, 'triangle', 0.12));
}
