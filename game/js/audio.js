// Synthesized garden sounds with the WebAudio API — no audio files at all.
// Every effect is a few oscillators or a burst of shaped noise, made on the spot.

let ctx = null;
let muted = false;

function ensureContext() {
  if (ctx === null) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, vol, slideTo) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const t = ac.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, vol, lowpassHz) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpassHz;
  const gain = ac.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
}

// A soft pat as a seed goes into the soil.
export function sndPlant() {
  tone(150, 0.12, 'sine', 0.25, 70);
  noiseBurst(0.06, 0.08, 900);
}

// Water sloshing out of the can.
export function sndWater() {
  noiseBurst(0.45, 0.16, 2400);
  tone(420, 0.3, 'sine', 0.05, 260);
}

// A ripe crop pops into the basket.
export function sndHarvest() {
  tone(520, 0.1, 'triangle', 0.22, 880);
  tone(780, 0.16, 'sine', 0.14, 1040);
}

// Coins changing hands at the shed.
export function sndCoin() {
  tone(1180, 0.09, 'square', 0.07);
  tone(1560, 0.14, 'square', 0.06);
}

// A weed ripped out of the bed.
export function sndWeed() {
  noiseBurst(0.18, 0.2, 1200);
  tone(220, 0.16, 'sawtooth', 0.08, 90);
}

// The can filling at the well.
export function sndFill() {
  noiseBurst(0.5, 0.12, 1800);
  tone(300, 0.45, 'sine', 0.06, 520);
}

// A gentle denied buzz (no seeds, can empty, nothing to do).
export function sndDeny() {
  tone(140, 0.16, 'square', 0.08, 110);
}

// The season turns: a little three-note fanfare.
export function sndSeason() {
  tone(523, 0.16, 'triangle', 0.16);
  setTimeout(() => tone(659, 0.16, 'triangle', 0.16), 120);
  setTimeout(() => tone(784, 0.3, 'triangle', 0.18), 240);
}

// The year ends: a soft closing chord.
export function sndYearEnd() {
  tone(392, 0.5, 'triangle', 0.16);
  setTimeout(() => tone(494, 0.5, 'triangle', 0.14), 150);
  setTimeout(() => tone(587, 0.8, 'triangle', 0.16), 300);
}
