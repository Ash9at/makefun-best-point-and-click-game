// The Lantern Keeper — audio: tiny synthesized sounds, no files.
// One clear job: make the room answer back with sound.

let ctx = null;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function blip(freq, dur, type, gain) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain || 0.06, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(g).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export function playClick() { blip(660, 0.07, 'triangle', 0.05); }
export function playStep() { blip(180, 0.05, 'sine', 0.03); }
export function playSuccess() {
  blip(523, 0.14, 'sine', 0.07);
  setTimeout(() => blip(784, 0.2, 'sine', 0.07), 110);
}
export function playLocked() { blip(140, 0.16, 'square', 0.04); }
export function playEnding() {
  [392, 523, 659, 784].forEach((f, i) => setTimeout(() => blip(f, 0.35, 'sine', 0.06), i * 160));
}
