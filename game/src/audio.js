// Spiritfall Clash — sound made from oscillators and filtered noise, no audio files.
// A hit is a short noise burst with a square blip under it; a heavy hit adds a low sine
// thump; blocking ticks; the K.O. rings a low gong. M toggles mute. The context is only
// created after the first user gesture (starting the match), as browsers require.

let ctx = null;
let muted = false;

export function initAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return;
  ctx = new Ctor();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function noiseBuffer() {
  const length = Math.floor(ctx.sampleRate * 0.25);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function playNoise(duration, filterFreq, gainPeak) {
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer();
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  filter.Q.value = 0.9;
  const gain = ctx.createGain();
  const now = ctx.currentTime;
  gain.gain.setValueAtTime(gainPeak, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(now);
  source.stop(now + duration);
}

function playTone(freqStart, freqEnd, duration, type, gainPeak) {
  const osc = ctx.createOscillator();
  osc.type = type;
  const gain = ctx.createGain();
  const now = ctx.currentTime;
  osc.frequency.setValueAtTime(freqStart, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + duration);
  gain.gain.setValueAtTime(gainPeak, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

function ready() {
  return ctx !== null && !muted;
}

export function soundSwing() {
  if (!ready()) return;
  playNoise(0.08, 1800, 0.05);
}

export function soundHit(heavy) {
  if (!ready()) return;
  playNoise(0.12, heavy ? 500 : 900, heavy ? 0.30 : 0.20);
  playTone(heavy ? 160 : 220, 60, 0.14, 'square', heavy ? 0.22 : 0.14);
  if (heavy) playTone(70, 38, 0.28, 'sine', 0.4);
}

export function soundBlock() {
  if (!ready()) return;
  playTone(1200, 900, 0.06, 'triangle', 0.12);
  playNoise(0.05, 2600, 0.07);
}

// A parry rings brighter than a block: a high metallic ping over the tick.
export function soundParry() {
  if (!ready()) return;
  playTone(1560, 1240, 0.09, 'triangle', 0.16);
  playTone(2340, 2100, 0.12, 'sine', 0.08);
  playNoise(0.06, 3400, 0.1);
}

export function soundJump() {
  if (!ready()) return;
  playTone(300, 620, 0.12, 'sine', 0.06);
}

export function soundWave() {
  if (!ready()) return;
  playTone(90, 45, 0.4, 'sawtooth', 0.16);
  playNoise(0.35, 240, 0.12);
}

export function soundKo() {
  if (!ready()) return;
  playTone(196, 49, 1.1, 'sine', 0.45);
  playTone(294, 73, 0.9, 'triangle', 0.2);
  playNoise(0.5, 300, 0.2);
}

export function soundBell() {
  if (!ready()) return;
  playTone(880, 870, 0.35, 'triangle', 0.12);
  playTone(1318, 1300, 0.3, 'sine', 0.07);
}
