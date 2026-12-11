#!/usr/bin/env node
/**
 * Synthesizes every sound in the video from scratch, so there is nothing to
 * license: a 120 BPM music bed laid on the scene timeline, and the sound
 * effects the scenes trigger. Output: public/sfx/*.wav and public/music.wav.
 *
 * Run: pnpm audio  (from apps/motion)
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const timeline = JSON.parse(readFileSync(join(root, 'src/timeline.json'), 'utf8'));
const SR = 44100;
const TAU = Math.PI * 2;

// Helpers

let seed = 1337;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
const noise = () => rand() * 2 - 1;

const buffer = (seconds) => new Float32Array(Math.ceil(seconds * SR));

/** Mix `src` into `dst` at `at` seconds with `gain`. */
function mix(dst, src, at, gain = 1) {
  const offset = Math.round(at * SR);
  for (let i = 0; i < src.length && offset + i < dst.length; i++) {
    if (offset + i >= 0) dst[offset + i] += src[i] * gain;
  }
}

/** Sine with a phase-accurate frequency function. */
function tone(seconds, freqAt, ampAt, shape = Math.sin) {
  const out = buffer(seconds);
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    phase += (TAU * freqAt(t)) / SR;
    out[i] = shape(phase) * ampAt(t);
  }
  return out;
}

/** Resonant state-variable filter; `cutoffAt(t)` in Hz. */
function svf(input, cutoffAt, q = 0.7, mode = 'band') {
  const out = new Float32Array(input.length);
  let low = 0;
  let band = 0;
  for (let i = 0; i < input.length; i++) {
    const f = 2 * Math.sin((Math.PI * Math.min(cutoffAt(i / SR), SR / 6)) / SR);
    const high = input[i] - low - band / q;
    band += f * high;
    low += f * band;
    out[i] = mode === 'low' ? low : mode === 'high' ? high : band;
  }
  return out;
}

const whiteNoise = (seconds) => {
  const out = buffer(seconds);
  for (let i = 0; i < out.length; i++) out[i] = noise();
  return out;
};

const env = (attack, decay) => (t) =>
  t < attack ? t / attack : Math.exp(-(t - attack) / decay);

const softClip = (x) => Math.tanh(x);

function normalize(data, peak = 0.89) {
  let max = 0;
  for (const v of data) max = Math.max(max, Math.abs(v));
  if (max > 0) for (let i = 0; i < data.length; i++) data[i] *= peak / max;
  return data;
}

function writeWav(path, channels) {
  const frames = channels[0].length;
  const data = Buffer.alloc(frames * channels.length * 2);
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < channels.length; c++) {
      const v = Math.max(-1, Math.min(1, channels[c][i]));
      data.writeInt16LE(Math.round(v * 32767), (i * channels.length + c) * 2);
    }
  }
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels.length, 22);
  header.writeUInt32LE(SR, 24);
  header.writeUInt32LE(SR * channels.length * 2, 28);
  header.writeUInt16LE(channels.length * 2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, Buffer.concat([header, data]));
  console.log(`✓ ${path.slice(root.length + 1)}`);
}

// Sound effects

const sfx = {};

// The signature: a bright, rounded "blip".
sfx.blip = (() => {
  const a = tone(0.22, (t) => 900 + 700 * Math.exp(-t * 60), env(0.002, 0.05));
  const b = tone(0.22, (t) => 2 * (900 + 700 * Math.exp(-t * 60)), env(0.001, 0.02));
  const out = buffer(0.22);
  for (let i = 0; i < out.length; i++) out[i] = a[i] * 0.8 + b[i] * 0.2;
  return normalize(out, 0.8);
})();

// A toast landing: a pitched-down pop with a soft click.
sfx.pop = (() => {
  const body = tone(0.16, (t) => 170 + 420 * Math.exp(-t * 45), env(0.001, 0.045));
  const click = svf(whiteNoise(0.16), () => 3500, 1.2);
  const out = buffer(0.16);
  for (let i = 0; i < out.length; i++) out[i] = body[i] + click[i] * Math.exp(-i / SR / 0.004) * 0.6;
  return normalize(out, 0.8);
})();

// Air moving past the camera.
const makeWhoosh = (seconds, from, peak, to) => {
  const n = whiteNoise(seconds);
  const out = svf(
    n,
    (t) => {
      const p = t / seconds;
      return p < 0.55 ? from + (peak - from) * (p / 0.55) ** 2 : peak + (to - peak) * ((p - 0.55) / 0.45);
    },
    1.6
  );
  for (let i = 0; i < out.length; i++) {
    const p = i / out.length;
    out[i] *= Math.sin(Math.PI * p) ** 1.6;
  }
  return normalize(out, 0.75);
};
sfx.whoosh = makeWhoosh(0.5, 300, 3200, 700);
sfx.swish = makeWhoosh(0.28, 900, 5000, 1500);

// One keyboard key.
const tick = (() => {
  const n = svf(whiteNoise(0.035), () => 4200, 0.9, 'high');
  const thock = tone(0.035, () => 1900, env(0.0005, 0.006));
  const out = buffer(0.035);
  for (let i = 0; i < out.length; i++) out[i] = n[i] * Math.exp(-i / SR / 0.005) * 0.6 + thock[i] * 0.4;
  return normalize(out, 0.6);
})();

// A burst of typing with human, uneven spacing.
sfx.typing = (() => {
  const out = buffer(4);
  let t = 0.01;
  while (t < 3.9) {
    mix(out, tick, t, 0.6 + rand() * 0.4);
    t += 0.045 + rand() * 0.05;
  }
  return out;
})();

sfx.key = tick;

// The Enter key: heavier, lower.
sfx.enter = (() => {
  const thock = tone(0.12, (t) => 240 + 300 * Math.exp(-t * 80), env(0.001, 0.03));
  const n = svf(whiteNoise(0.12), () => 2500, 1);
  const out = buffer(0.12);
  for (let i = 0; i < out.length; i++) out[i] = thock[i] + n[i] * Math.exp(-i / SR / 0.008) * 0.5;
  return normalize(out, 0.85);
})();

// Success: a two-note bell.
sfx.chime = (() => {
  const out = buffer(1.2);
  const bell = (f) =>
    tone(1.1, () => f, env(0.002, 0.35), (p) => Math.sin(p) + 0.25 * Math.sin(2 * p) + 0.1 * Math.sin(3.01 * p));
  mix(out, bell(1046.5), 0, 0.6);
  mix(out, bell(1568), 0.085, 0.55);
  mix(out, bell(2093), 0.17, 0.3);
  return normalize(out, 0.75);
})();

// Error: a short detuned buzz, two pulses.
sfx.error = (() => {
  const out = buffer(0.42);
  const pulse = () => {
    const a = tone(0.14, () => 150, env(0.003, 0.05), (p) => softClip(Math.sin(p) * 3));
    const b = tone(0.14, () => 157, env(0.003, 0.05), (p) => softClip(Math.sin(p) * 3));
    const o = buffer(0.14);
    for (let i = 0; i < o.length; i++) o[i] = (a[i] + b[i]) * 0.5;
    return svf(o, () => 1800, 0.8, 'low');
  };
  mix(out, pulse(), 0);
  mix(out, pulse(), 0.15);
  return normalize(out, 0.7);
})();

// The big hit when the brand lands.
sfx.impact = (() => {
  const sub = tone(1.6, (t) => 38 + 70 * Math.exp(-t * 18), env(0.002, 0.45), (p) => softClip(Math.sin(p) * 1.6));
  const crack = svf(whiteNoise(1.6), (t) => 200 + 5000 * Math.exp(-t * 9), 0.8, 'low');
  const out = buffer(1.6);
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    out[i] = sub[i] * 0.9 + crack[i] * Math.exp(-t / 0.18) * 0.7;
  }
  return normalize(out, 0.95);
})();

// Tension building into the drop.
sfx.riser = (() => {
  const seconds = 2;
  const n = svf(whiteNoise(seconds), (t) => 300 * (6000 / 300) ** (t / seconds), 2.2);
  const sweep = tone(seconds, (t) => 180 * 2 ** ((t / seconds) * 2.2), () => 1, (p) => Math.sin(p) + 0.3 * Math.sin(2 * p));
  const out = buffer(seconds);
  for (let i = 0; i < out.length; i++) {
    const p = i / out.length;
    out[i] = (n[i] * 0.8 + sweep[i] * 0.25) * p ** 2.2;
  }
  return normalize(out, 0.8);
})();

// UI switch / toggle.
sfx.switch = (() => {
  const out = buffer(0.12);
  const click = (f) => tone(0.05, () => f, env(0.0005, 0.008));
  mix(out, click(2600), 0);
  mix(out, click(1800), 0.045, 0.8);
  return normalize(out, 0.7);
})();

// Little glittering sparkle.
sfx.sparkle = (() => {
  const out = buffer(0.9);
  const notes = [2637, 3136, 3951, 4699, 3520, 5274];
  notes.forEach((f, i) => mix(out, tone(0.4, () => f, env(0.001, 0.08)), i * 0.06 + rand() * 0.02, 0.5));
  return normalize(out, 0.55);
})();

for (const [name, data] of Object.entries(sfx)) {
  writeWav(join(root, 'public/sfx', `${name}.wav`), [data]);
}

// Music bed

const { fps, transition, bpm, scenes } = timeline;
const totalFrames = scenes.reduce((s, x) => s + x.duration, 0) - transition * (scenes.length - 1);
const length = totalFrames / fps;
const beat = 60 / bpm;
// The beat drops when the logo scene is fully on screen.
const dropAt = (scenes[0].duration - transition + transition) / fps;
const drumsEnd = length - 1.2;

const L = buffer(length + 0.1);
const R = buffer(length + 0.1);

// Chords (Hz), two bars each: Am9 → Fmaj9 → Cmaj7 → G6.
const n = (semi) => 440 * 2 ** ((semi - 9) / 12); // semitones from C4
const chords = [
  { root: n(-15), notes: [n(-3), n(0), n(4), n(7), n(11)] }, // A
  { root: n(-19), notes: [n(-7), n(-3), n(0), n(4), n(7)] }, // F
  { root: n(-24), notes: [n(-12), n(-5), n(4), n(7), n(11)] }, // C
  { root: n(-17), notes: [n(-5), n(-1), n(2), n(4), n(7)] }, // G
];
const barLen = beat * 4;
const chordAt = (t) => chords[Math.floor(Math.max(0, t) / (barLen * 2)) % chords.length];

// Sidechain: everything melodic ducks under the kick once the beat is in.
const duck = (t) => {
  if (t < dropAt || t > drumsEnd) return 1;
  const tb = (t - dropAt) % beat;
  return 1 - 0.55 * Math.exp(-tb * 9);
};

// Pad: detuned sines per chord, crossfaded, wider after the drop.
for (let i = 0; i < L.length; i++) {
  const t = i / SR;
  const slot = Math.max(0, t) / (barLen * 2);
  const idx = Math.floor(slot);
  const into = (slot - idx) * barLen * 2;
  const fadeIn = Math.min(1, t / 3);
  const fadeOut = Math.min(1, Math.max(0, (length - t) / 2.2));
  const chord = chords[idx % chords.length];
  const prev = chords[(idx + chords.length - 1) % chords.length];
  const xf = idx === 0 ? 1 : Math.min(1, into / 0.35);
  const level = 0.05 * fadeIn * fadeOut * duck(t) * (t < dropAt ? 0.8 : 1);
  let l = 0;
  let r = 0;
  for (const [set, w] of [
    [chord.notes, xf],
    [prev.notes, 1 - xf],
  ]) {
    if (w <= 0) continue;
    for (const f of set) {
      l += Math.sin(TAU * f * 0.998 * t) * w + 0.25 * Math.sin(TAU * f * 2.003 * t) * w;
      r += Math.sin(TAU * f * 1.002 * t) * w + 0.25 * Math.sin(TAU * f * 1.997 * t) * w;
    }
  }
  const shimmer = 0.85 + 0.15 * Math.sin(TAU * 0.25 * t);
  L[i] += l * level * shimmer;
  R[i] += r * level * shimmer;
}

// Intro heartbeat: soft low pulses before the drop.
const softKick = tone(0.35, (t) => 45 + 50 * Math.exp(-t * 30), env(0.002, 0.12));
for (let t = beat * 2; t < dropAt - beat; t += beat * 2) {
  mix(L, softKick, t, 0.35);
  mix(R, softKick, t, 0.35);
}

// Drums after the drop.
const kick = tone(0.5, (t) => 48 + 130 * Math.exp(-t * 28), env(0.001, 0.16), (p) => softClip(Math.sin(p) * 2));
const hat = (() => {
  const h = svf(whiteNoise(0.08), () => 9000, 0.8, 'high');
  for (let i = 0; i < h.length; i++) h[i] *= Math.exp(-i / SR / 0.018);
  return h;
})();
const clap = (() => {
  const c = svf(whiteNoise(0.3), () => 1400, 1.4);
  for (let i = 0; i < c.length; i++) {
    const t = i / SR;
    const flams = [0, 0.011, 0.023].reduce((a, o) => a + (t >= o ? Math.exp(-(t - o) / 0.012) : 0), 0);
    c[i] *= flams * 0.6 + Math.exp(-t / 0.09) * 0.5;
  }
  return c;
})();

let beatIndex = 0;
for (let t = dropAt; t < drumsEnd; t += beat, beatIndex++) {
  mix(L, kick, t, 0.75);
  mix(R, kick, t, 0.75);
  // Offbeat hats, panned slightly apart.
  mix(L, hat, t + beat / 2, 0.16);
  mix(R, hat, t + beat / 2, 0.11);
  // 16th ghost hats for drive.
  mix(L, hat, t + beat * 0.25, 0.05);
  mix(R, hat, t + beat * 0.75, 0.05);
  if (beatIndex % 2 === 1) {
    mix(L, clap, t, 0.32);
    mix(R, clap, t, 0.36);
  }
}

// Bass: plucked eighths on the chord root, ducked by the kick.
for (let t = dropAt; t < drumsEnd; t += beat / 2) {
  const root = chordAt(t).root;
  const pluck = tone(
    beat / 2,
    () => root,
    (x) => Math.exp(-x / 0.12) * Math.min(1, x / 0.004),
    (p) => softClip(Math.sin(p) * 1.8 + 0.3 * Math.sin(2 * p))
  );
  const off = (Math.round((t - dropAt) / (beat / 2)) % 2) === 1;
  mix(L, pluck, t, off ? 0.2 : 0.12);
  mix(R, pluck, t, off ? 0.2 : 0.12);
}

// Arp: bright plucks walking the chord, from the second phrase on.
const arpStart = dropAt + barLen * 2;
let step = 0;
for (let t = arpStart; t < drumsEnd - beat; t += beat / 4, step++) {
  const notes = chordAt(t).notes;
  const f = notes[[0, 2, 4, 2, 1, 3, 4, 3][step % 8]] * 2;
  const p = tone(0.25, () => f, (x) => Math.exp(-x / 0.07) * Math.min(1, x / 0.002), (ph) => Math.sin(ph) + 0.2 * Math.sin(3 * ph));
  const pan = step % 2 ? 0.7 : 1;
  mix(L, p, t, 0.05 * pan);
  mix(R, p, t, 0.05 * (1.7 - pan));
}

// Ending: a final low hit and a ringing chord.
const ending = drumsEnd + 0.15;
mix(L, kick, ending, 0.9);
mix(R, kick, ending, 0.9);

let peak = 0;
for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
for (let i = 0; i < L.length; i++) {
  L[i] = softClip((L[i] / peak) * 1.15) * 0.82;
  R[i] = softClip((R[i] / peak) * 1.15) * 0.82;
}

writeWav(join(root, 'public/music.wav'), [L, R]);
console.log(`  music: ${length.toFixed(2)}s, drop at ${dropAt.toFixed(2)}s, ${bpm} BPM`);
