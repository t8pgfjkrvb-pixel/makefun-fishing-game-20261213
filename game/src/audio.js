// Tiny WebAudio synth: cast whoosh, bite plip, reel clicks, catch jingle, snap.
// No audio files, created lazily on first user gesture; M toggles mute.
let ctx = null, muted = false;
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  if (muted) return; const a = ac(); if (!a) return;
  const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol, freq, delay = 0) {
  if (muted) return; const a = ac(); if (!a) return;
  const t = a.currentTime + delay, len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = a.createGain(); g.gain.value = vol;
  src.connect(f).connect(g).connect(a.destination); src.start(t);
}
export const sfx = {
  cast() { noise(0.35, 0.12, 1400); tone(700, 0.3, 'sine', 0.05, 240); },
  plip() { tone(520, 0.12, 'sine', 0.14, 180); noise(0.1, 0.06, 900); },
  nibble() { tone(880, 0.07, 'triangle', 0.1, 660); },
  bite() { tone(1180, 0.16, 'square', 0.1, 880); tone(1560, 0.2, 'square', 0.08, 1180, 0.09); noise(0.22, 0.14, 700); },
  hook() { tone(340, 0.18, 'triangle', 0.18, 720); noise(0.18, 0.1, 600); },
  reel() { tone(1500 + Math.random() * 500, 0.03, 'square', 0.025); },
  splash() { noise(0.3, 0.16, 520); },
  caught(rare) { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.16, null, i * 0.1));
    if (rare) [1319, 1568].forEach((f, i) => tone(f, 0.3, 'triangle', 0.14, null, 0.42 + i * 0.12)); },
  snap() { tone(1600, 0.1, 'sawtooth', 0.14, 200); noise(0.25, 0.12, 2000); },
  coin() { tone(1320, 0.09, 'square', 0.08); tone(1760, 0.16, 'square', 0.08, null, 0.07); },
  buy() { tone(784, 0.12, 'triangle', 0.14); tone(1175, 0.2, 'triangle', 0.14, null, 0.09); },
  dayEnd() { [392, 523, 659, 523].forEach((f, i) => tone(f, 0.3, 'triangle', 0.13, null, i * 0.16)); },
};
