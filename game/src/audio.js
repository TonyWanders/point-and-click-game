// audio.js — every sound is synthesized with WebAudio: rain-and-sea ambience,
// clicks, pickups, the gear, the flame and the final beam chord. No audio
// files, nothing loaded. Sound starts on the first click, as browsers require.

let ctx = null;
let muted = false;
let ambienceGain = null;

export function setMuted(value) {
  muted = value;
  if (ambienceGain) ambienceGain.gain.value = muted ? 0 : 0.05;
}
export function isMuted() { return muted; }

function ensureContext() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  startAmbience();
  return ctx;
}

// Filtered noise, slowly swelling: rain on the roof and sea on the rocks.
function startAmbience() {
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.94 + white * 0.06; // brown-ish rumble
    data[i] = last * 3.2;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer; source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass"; filter.frequency.value = 520;
  ambienceGain = ctx.createGain();
  ambienceGain.gain.value = muted ? 0 : 0.05;
  const swell = ctx.createOscillator();
  swell.frequency.value = 0.09;
  const swellGain = ctx.createGain();
  swellGain.gain.value = 0.018;
  swell.connect(swellGain); swellGain.connect(ambienceGain.gain);
  source.connect(filter); filter.connect(ambienceGain);
  ambienceGain.connect(ctx.destination);
  source.start(); swell.start();
}

function tone(freq, at, dur, type = "sine", vol = 0.12) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type; osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(vol, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(at); osc.stop(at + dur + 0.05);
}

function noiseBurst(at, dur, freq, vol = 0.08) {
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass"; filter.frequency.value = freq;
  const gain = ctx.createGain(); gain.gain.value = vol;
  source.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
  source.start(at);
}

export function playSound(name) {
  if (muted) return;
  if (!ensureContext()) return;
  const t = ctx.currentTime + 0.01;
  if (name === "click") tone(660, t, 0.07, "triangle", 0.05);
  else if (name === "pickup") { tone(523, t, 0.14, "triangle"); tone(784, t + 0.09, 0.18, "triangle"); }
  else if (name === "unlock") { noiseBurst(t, 0.08, 2400, 0.1); tone(392, t + 0.1, 0.2, "triangle"); }
  else if (name === "pour") noiseBurst(t, 0.55, 900, 0.06);
  else if (name === "gear") { noiseBurst(t, 0.4, 300, 0.12); tone(196, t + 0.15, 0.4, "sawtooth", 0.04); tone(294, t + 0.35, 0.35, "triangle"); }
  else if (name === "flame") { noiseBurst(t, 0.25, 1800, 0.09); tone(440, t + 0.12, 0.5, "sine", 0.07); }
  else if (name === "success") { tone(523, t, 0.25, "triangle"); tone(659, t + 0.12, 0.25, "triangle"); tone(784, t + 0.24, 0.4, "triangle"); }
  else if (name === "beam") {
    [262, 330, 392, 523].forEach((f, i) => tone(f, t + i * 0.16, 1.4, "triangle", 0.11));
    tone(784, t + 0.7, 1.6, "sine", 0.09);
  }
}
