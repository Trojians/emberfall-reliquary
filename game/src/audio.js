// Synthesised WebAudio SFX — no audio files. Lazily created on first gesture.
let ctx = null, muted = false;
export const isMuted = () => muted;
export function toggleMute() { muted = !muted; return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.16, slide = 0, delay = 0) {
  if (muted) return; const c = ac(); if (!c) return;
  const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol = 0.12, freq = 900, delay = 0) {
  if (muted) return; const c = ac(); if (!c) return;
  const t = c.currentTime + delay, len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  const g = c.createGain(); g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(c.destination); src.start(t);
}
export const sfx = {
  draw: () => noise(0.09, 0.05, 2400),
  play: () => { tone(520, 0.12, 'triangle', 0.12, 260); noise(0.07, 0.05, 1800); },
  hit: () => { noise(0.14, 0.2, 500); tone(150, 0.16, 'sawtooth', 0.1, -70); },
  bigHit: () => { noise(0.3, 0.26, 320); tone(90, 0.34, 'sawtooth', 0.16, -45); tone(620, 0.2, 'triangle', 0.08, -300, 0.03); },
  block: () => { tone(300, 0.14, 'square', 0.07, -60); noise(0.08, 0.08, 1200); },
  hurt: () => { tone(220, 0.2, 'sawtooth', 0.13, -110); noise(0.12, 0.12, 700); },
  die: () => { tone(400, 0.5, 'triangle', 0.14, -320); noise(0.4, 0.1, 400); },
  coin: () => { tone(1180, 0.09, 'square', 0.06); tone(1560, 0.16, 'square', 0.06, 0, 0.07); },
  heal: () => { tone(523, 0.22, 'sine', 0.1); tone(659, 0.22, 'sine', 0.1, 0, 0.1); tone(784, 0.34, 'sine', 0.1, 0, 0.2); },
  power: () => { tone(392, 0.3, 'triangle', 0.12, 196); tone(784, 0.36, 'sine', 0.09, 0, 0.12); },
  turn: () => tone(440, 0.1, 'triangle', 0.08, 110),
  click: () => tone(700, 0.05, 'triangle', 0.06),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, 'triangle', 0.13, 0, i * 0.14)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'triangle', 0.12, 0, i * 0.18)),
  potion: () => { tone(600, 0.18, 'sine', 0.1, 500); noise(0.15, 0.05, 3000); },
};
