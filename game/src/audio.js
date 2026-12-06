// All sound is synthesised with WebAudio — no audio files, no network.
// A tiny helper builds short envelopes of oscillators and filtered noise.
let ctx = null;
let muted = false;
let rainNodes = null;

function ensureCtx() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

export function unlockAudio() {
  const c = ensureCtx();
  if (c && c.state === 'suspended') void c.resume();
  return c;
}

export function setMuted(value) {
  muted = value;
  if (muted) stopRain();
  else startRain();
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  if (muted) return;
  const c = ensureCtx();
  if (!c) return;
  const t0 = c.currentTime + when;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, gain, filterFreq, type = 'lowpass', when = 0) {
  if (muted) return;
  const c = ensureCtx();
  if (!c) return;
  const t0 = c.currentTime + when;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = filterFreq;
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(c.destination);
  src.start(t0);
  src.stop(t0 + dur);
}

/** A soft rain bed: looped filtered noise, very quiet, started after the first gesture. */
export function startRain() {
  if (muted) return;
  const c = ensureCtx();
  if (!c || rainNodes) return;
  const len = c.sampleRate * 2;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1400;
  filter.Q.value = 0.4;
  const g = c.createGain();
  g.gain.value = 0.018;
  src.connect(filter).connect(g).connect(c.destination);
  src.start();
  rainNodes = { src, g };
}

export function stopRain() {
  if (!rainNodes) return;
  try {
    rainNodes.src.stop();
  } catch {
    // Already stopped.
  }
  rainNodes = null;
}

export const sfx = {
  click() {
    tone(660, 0.07, 'triangle', 0.08);
  },
  pickup() {
    tone(523, 0.09, 'sine', 0.12);
    tone(784, 0.12, 'sine', 0.1, 0.07);
  },
  talk() {
    tone(196, 0.12, 'sine', 0.07);
    tone(262, 0.1, 'sine', 0.05, 0.09);
  },
  pour() {
    noise(0.7, 0.1, 900, 'bandpass');
    tone(300, 0.5, 'sine', 0.04, 0, 180);
  },
  strike() {
    noise(0.18, 0.22, 3200, 'highpass');
    tone(1200, 0.1, 'square', 0.03, 0, 500);
  },
  ignite() {
    noise(0.9, 0.16, 500, 'lowpass');
    tone(110, 0.8, 'sawtooth', 0.05, 0, 220);
  },
  thunder() {
    noise(1.6, 0.2, 120, 'lowpass');
  },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'sine', 0.12, i * 0.13));
    tone(1319, 0.7, 'sine', 0.1, 0.55);
  },
  error() {
    tone(180, 0.16, 'square', 0.05);
  },
};
