// Synthesized WebAudio sound for THE SCENE LIES BACK — no audio files.
// A found difference chimes higher as the streak grows; a lie-back lands
// as a dissonant downward sweep, so the player hears the picture rewrite
// itself even while looking at the wrong panel.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16, slideTo = null) {
  const a = ac();
  if (!a || muted) return;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, a.currentTime + at);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + at + dur);
  g.gain.setValueAtTime(0, a.currentTime + at);
  g.gain.linearRampToValueAtTime(gain, a.currentTime + at + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + at + dur);
  osc.connect(g).connect(a.destination);
  osc.start(a.currentTime + at);
  osc.stop(a.currentTime + at + dur + 0.05);
}

export const sfx = {
  click() { tone(660, 0, 0.07, 'triangle', 0.08); },
  found(streak) {
    const base = 523 * Math.pow(1.059, Math.min(streak, 10));
    tone(base, 0, 0.16, 'sine', 0.18);
    tone(base * 1.5, 0.07, 0.2, 'sine', 0.16);
    if (streak >= 3) tone(base * 2, 0.14, 0.24, 'triangle', 0.14);
  },
  wrong() { tone(180, 0, 0.22, 'sawtooth', 0.07, 110); },
  lieBack() {
    tone(880, 0, 0.42, 'sawtooth', 0.06, 220);
    tone(932, 0.05, 0.42, 'sawtooth', 0.05, 233);
    tone(196, 0.3, 0.3, 'triangle', 0.14);
  },
  hint() { tone(1046, 0, 0.14, 'sine', 0.12); tone(1568, 0.1, 0.18, 'sine', 0.1); },
  tick() { tone(1180, 0, 0.05, 'square', 0.04); },
  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.16));
  },
  lose() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.3, 'triangle', 0.14));
  },
};
