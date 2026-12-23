/**
 * Makes every sound effect in assets/sounds from scratch (no recordings, no licences).
 * Run it with `node scripts/make-sounds.mjs`; the same script always makes the same files.
 *
 * To swap in a real recording (a kid's giggle, say), save it as a short mono .wav over the
 * file with the same name and take its line out of SOUNDS here, so it isn't made again.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RATE = 22050;
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'sounds');
const TAU = Math.PI * 2;

// A small seeded random, so noise is the same every time.
let seed = 1;
const random = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
};

const silence = (seconds) => new Float32Array(Math.ceil(seconds * RATE));

/** Value at t (0-1) along a list of evenly spaced points; a plain number stays put. */
const along = (points, t) => {
  if (typeof points === 'number') return points;
  const at = Math.min(0.99999, Math.max(0, t)) * (points.length - 1);
  const i = Math.floor(at);
  return points[i] + (points[i + 1] - points[i]) * (at - i);
};

const WAVES = {
  sine: (p) => Math.sin(TAU * p),
  tri: (p) => 1 - 4 * Math.abs((p % 1) - 0.5),
  square: (p) => (p % 1 < 0.5 ? 0.6 : -0.6),
  saw: (p) => 2 * (p % 1) - 1,
};

/** Quick rise, then a fade; `decay` is how fast (bigger is shorter). */
const fade = (t, length, attack, decay) =>
  Math.min(1, t / attack) * Math.exp((-decay * t) / length) * Math.min(1, (length - t) / 0.008);

/** Adds a note: `freq` can glide through several values. */
function tone(out, { at = 0, length, freq, wave = 'sine', gain = 1, attack = 0.004, decay = 5, vibrato = 0, vibratoRate = 6 }) {
  let phase = 0;
  const start = Math.round(at * RATE);
  const n = Math.round(length * RATE);
  for (let i = 0; i < n && start + i < out.length; i++) {
    const t = i / RATE;
    phase += (along(freq, i / n) * (1 + vibrato * Math.sin(TAU * vibratoRate * t))) / RATE;
    out[start + i] += WAVES[wave](phase) * gain * fade(t, length, attack, decay);
  }
}

/** Adds noise through a filter whose middle can glide; `q` makes it narrower. */
function noise(out, { at = 0, length, freq, q = 1, gain = 1, attack = 0.003, decay = 5, type = 'band', wobble = 0, wobbleRate = 8 }) {
  let low = 0;
  let band = 0;
  const start = Math.round(at * RATE);
  const n = Math.round(length * RATE);
  for (let i = 0; i < n && start + i < out.length; i++) {
    const t = i / RATE;
    const f = Math.min(0.95, 2 * Math.sin((Math.PI * Math.min(5000, along(freq, i / n))) / RATE));
    const high = random() * 2 - 1 - low - band / q;
    band += f * high;
    low += f * band;
    const v = type === 'low' ? low : type === 'high' ? high : band;
    out[start + i] += v * gain * (1 + wobble * Math.sin(TAU * wobbleRate * t)) * fade(t, length, attack, decay);
  }
}

/** A struck bar or bell: a few overtones that die away at their own speeds. */
function bell(out, { at = 0, length, freq, gain = 1, parts = [1, 2.76, 5.4], decay = 6 }) {
  parts.forEach((p, i) => tone(out, { at, length, freq: freq * p, gain: gain / (i * 1.8 + 1), attack: 0.002, decay: decay * (1 + i * 0.7) }));
}

/** A plucked string (Karplus-Strong). */
function pluck(out, { at = 0, length, freq, gain = 1 }) {
  const line = Array.from({ length: Math.round(RATE / freq) }, () => random() * 2 - 1);
  const start = Math.round(at * RATE);
  const n = Math.round(length * RATE);
  for (let i = 0; i < n && start + i < out.length; i++) {
    const k = i % line.length;
    out[start + i] += line[k] * gain * Math.min(1, (n - i) / 400);
    line[k] = 0.497 * (line[k] + line[(k + 1) % line.length]);
  }
}

/** Resonances of a mouth saying each vowel. */
const VOWELS = { ah: [800, 1200, 2600], ee: [300, 2300, 3000], mm: [260, 1000, 2200], oh: [480, 850, 2500], uh: [620, 1190, 2400] };

/** A cartoon voice: a buzz through the mouth shape. `size` above 1 is a smaller mouth. */
function voice(out, { at = 0, length, freq, vowel = 'ah', gain = 1, size = 1, breath = 0.05, decay = 2, attack = 0.02, vibrato = 0.01 }) {
  const start = Math.round(at * RATE);
  const n = Math.round(length * RATE);
  const shapes = VOWELS[vowel].map((f, i) => {
    const w = (TAU * Math.min(9000, f * size)) / RATE;
    const r = Math.exp((-Math.PI * (90 + i * 40) * size) / RATE);
    return { a: 2 * r * Math.cos(w), b: -r * r, g: (1 - r) / (i * 0.7 + 1), y1: 0, y2: 0 };
  });
  let phase = 0;
  for (let i = 0; i < n && start + i < out.length; i++) {
    const t = i / RATE;
    phase += (along(freq, i / n) * (1 + vibrato * Math.sin(TAU * 6 * t))) / RATE;
    const x = Math.pow(1 - (phase % 1), 3) * 2 - 0.5 + (random() * 2 - 1) * breath;
    let v = 0;
    for (const s of shapes) {
      const y = x * s.g + s.a * s.y1 + s.b * s.y2;
      s.y2 = s.y1;
      s.y1 = y;
      v += y;
    }
    out[start + i] += v * gain * fade(t, length, attack, decay);
  }
}

const make = (seconds, ...steps) => () => {
  const out = silence(seconds);
  steps.forEach((step) => step(out));
  return out;
};
const T = (o) => (out) => tone(out, o);
const N = (o) => (out) => noise(out, o);
const B = (o) => (out) => bell(out, o);
const P = (o) => (out) => pluck(out, o);
const V = (o) => (out) => voice(out, o);
const each = (list, fn) => (out) => list.forEach((v, i) => fn(v, i)(out));

/** The five kinds of voice: how high it is, how small the mouth. */
const VOICES = {
  baby: { pitch: 520, size: 1.55 },
  kid: { pitch: 370, size: 1.3 },
  woman: { pitch: 250, size: 1.12 },
  man: { pitch: 135, size: 0.95 },
  critter: { pitch: 640, size: 1.8 },
};

/** A bouncy steel-drum tune over a bass and shaker: four bars that loop without a gap. */
const PARTY_BEAT = 0.48;
const party = (out) => {
  const roots = [262, 220, 175, 196];
  // Two notes a beat; 0 is a rest. In half steps over C.
  const tune = [7, 0, 4, 7, 12, 0, 9, 7, 4, 0, 0, 4, 9, 7, 4, 0, 5, 0, 9, 12, 14, 0, 12, 9, 7, 7, 0, 11, 14, 0, 11, 0];
  tune.forEach((n, i) => n && bell(out, { at: (i * PARTY_BEAT) / 2, length: 0.36, freq: 523 * 2 ** (n / 12), gain: 0.42, parts: [1, 2, 3.01], decay: 6 }));
  roots.forEach((f, bar) => {
    const at = bar * 4 * PARTY_BEAT;
    [0, 1.5, 2, 3.5].forEach((b) => tone(out, { at: at + b * PARTY_BEAT, length: 0.34, freq: b === 3.5 ? f * 0.75 : f / 2, wave: 'tri', gain: 0.55, decay: 4 }));
    // Off-beat ukulele.
    [0.5, 1.5, 2.5, 3.5].forEach((b) => [1, 1.26, 1.5].forEach((k) => pluck(out, { at: at + b * PARTY_BEAT, length: 0.22, freq: f * k, gain: 0.2 })));
    [0, 1, 2, 3].forEach((b) => tone(out, { at: at + b * PARTY_BEAT, length: 0.16, freq: [130, 48], gain: 0.7, decay: 5 }));
    [1, 3].forEach((b) => noise(out, { at: at + b * PARTY_BEAT, length: 0.12, freq: 1800, gain: 0.35, decay: 6 }));
    for (let e = 0; e < 8; e++) noise(out, { at: at + (e * PARTY_BEAT) / 2, length: 0.05, freq: 4500, type: 'high', gain: e % 2 ? 0.22 : 0.1 });
  });
};

const giggle = ({ pitch, size }) =>
  make(
    0.8,
    each([1.15, 1.3, 1.22, 1.1, 0.98], (m, i) =>
      V({ at: i * 0.14, length: 0.11, freq: [pitch * m * 1.1, pitch * m * 0.9], vowel: i % 2 ? 'ah' : 'ee', size, breath: 0.25, gain: 1 - i * 0.13, attack: 0.012 }),
    ),
  );
const gasp = ({ pitch, size }) =>
  make(
    0.45,
    N({ length: 0.16, freq: [900 * size, 2200 * size], q: 2, gain: 0.35, attack: 0.05, decay: 1 }),
    V({ at: 0.1, length: 0.32, freq: [pitch * 1.1, pitch * 1.7, pitch * 1.6], vowel: 'oh', size, breath: 0.1, decay: 2.5 }),
  );
const yum = ({ pitch, size }) =>
  make(
    0.75,
    V({ length: 0.34, freq: [pitch, pitch * 1.25, pitch * 1.1], vowel: 'mm', size, attack: 0.05, decay: 0.8 }),
    V({ at: 0.33, length: 0.4, freq: [pitch * 1.35, pitch * 1.15, pitch * 0.9], vowel: 'uh', size, attack: 0.03, decay: 2 }),
  );

/** [how loud it ends up (0-1), how to make it] */
const SOUNDS = {
  // Math
  correct: [0.5, make(0.4, B({ length: 0.25, freq: 660 }), B({ at: 0.09, length: 0.31, freq: 988 }))],
  wrong: [0.4, make(0.4, T({ length: 0.18, freq: [310, 280], wave: 'tri', decay: 3 }), T({ at: 0.15, length: 0.25, freq: [235, 200], wave: 'tri', decay: 3 }))],
  streak: [0.5, make(0.55, each([660, 880, 1109, 1319], (f, i) => B({ at: i * 0.075, length: 0.3, freq: f })))],
  reward: [0.55, make(1, each([523, 659, 784, 1047], (f, i) => B({ at: i * 0.1, length: 0.6, freq: f })), B({ at: 0.4, length: 0.6, freq: 1568, gain: 0.5 }))],
  coin: [0.45, make(0.45, B({ length: 0.1, freq: 988, parts: [1, 2] }), B({ at: 0.07, length: 0.38, freq: 1319, parts: [1, 2] }))],
  // Touch
  pickup: [0.3, make(0.12, T({ length: 0.12, freq: [320, 620], decay: 4 }))],
  drop: [0.45, make(0.16, T({ length: 0.15, freq: [190, 80], decay: 5 }), N({ length: 0.04, freq: 900, gain: 0.3 }))],
  dropWood: [0.5, make(0.2, B({ length: 0.18, freq: 210, parts: [1, 2.4, 3.9], decay: 9 }), N({ length: 0.03, freq: 1600, gain: 0.4 }))],
  dropSoft: [0.4, make(0.2, N({ length: 0.19, freq: [420, 160], type: 'low', decay: 5 }))],
  dropGlass: [0.35, make(0.35, B({ length: 0.34, freq: 1750, parts: [1, 1.52, 2.6], decay: 7 }), N({ length: 0.02, freq: 3500, gain: 0.3 }))],
  dropMetal: [0.35, make(0.45, B({ length: 0.44, freq: 640, parts: [1, 1.83, 2.71, 4.1], decay: 6 }))],
  pop: [0.45, make(0.1, T({ length: 0.09, freq: [420, 1150], decay: 5 }))],
  click: [0.4, make(0.07, N({ length: 0.02, freq: 2600, q: 2 }), B({ at: 0.004, length: 0.05, freq: 1500, gain: 0.4, decay: 9 }))],
  squish: [0.45, make(0.38, N({ length: 0.36, freq: [300, 1200, 400], q: 4, wobble: 0.7, wobbleRate: 22, decay: 3 }), T({ length: 0.3, freq: [260, 130, 300], gain: 0.3 }))],
  boing: [0.5, make(0.55, T({ length: 0.54, freq: [180, 420, 300], wave: 'tri', vibrato: 0.22, vibratoRate: 17, decay: 4 }))],
  whoosh: [0.35, make(0.45, N({ length: 0.44, freq: [300, 1900, 500], q: 1.6, attack: 0.15, decay: 2 }))],
  poof: [0.4, make(0.35, N({ length: 0.34, freq: [1600, 350], attack: 0.02, decay: 4 }), T({ at: 0.03, length: 0.2, freq: [500, 1200], gain: 0.12 }))],
  zip: [0.35, make(0.32, N({ length: 0.3, freq: [1200, 3600], q: 5, wobble: 0.9, wobbleRate: 70, decay: 1, attack: 0.03 }))],
  rustle: [0.35, make(0.4, each([0, 0.09, 0.2, 0.27], (at, i) => N({ at, length: 0.12, freq: 2600 + i * 400, type: 'high', decay: 4, gain: 1 - i * 0.15 })))],
  twinkle: [0.35, make(0.9, each([1568, 2093, 1760, 2637, 3136], (f, i) => B({ at: i * 0.09, length: 0.5, freq: f, parts: [1, 2.01] })))],
  // Doors and drawers
  doorOpen: [0.4, make(0.5, N({ length: 0.03, freq: 1800 }), T({ at: 0.05, length: 0.4, freq: [140, 210, 170, 260], wave: 'saw', gain: 0.18, attack: 0.05, decay: 2, vibrato: 0.05, vibratoRate: 24 }))],
  doorClose: [0.5, make(0.28, B({ length: 0.2, freq: 130, parts: [1, 2.1, 3.3], decay: 8 }), N({ length: 0.06, freq: 700 }), N({ at: 0.09, length: 0.03, freq: 2200, gain: 0.5 }))],
  drawer: [0.4, make(0.4, N({ length: 0.3, freq: [500, 900], q: 2, attack: 0.06, decay: 1.5 }), B({ at: 0.28, length: 0.12, freq: 190, parts: [1, 2.4], decay: 9 }))],
  curtain: [0.35, make(0.45, N({ length: 0.42, freq: [1400, 3000], q: 1.5, wobble: 0.6, wobbleRate: 26, attack: 0.05, decay: 1.5 }))],
  rollDoor: [0.4, make(0.9, N({ length: 0.85, freq: [300, 520], q: 2, wobble: 0.9, wobbleRate: 15, attack: 0.08, decay: 1 }), B({ at: 0.78, length: 0.12, freq: 150, decay: 9 }))],
  // Water
  splash: [0.45, make(0.6, N({ length: 0.55, freq: [2400, 700], decay: 5 }), each([0.12, 0.2, 0.31], (at, i) => T({ at, length: 0.07, freq: [500 + i * 150, 1100 + i * 150], gain: 0.25 })))],
  bubbles: [0.4, make(0.7, each([0, 0.09, 0.15, 0.27, 0.36, 0.44, 0.56], (at, i) => T({ at, length: 0.08, freq: [350 + ((i * 170) % 500), 800 + ((i * 230) % 700)] })))],
  flush: [0.45, make(1.3, N({ length: 1.25, freq: [900, 1500, 700, 250], q: 1.5, wobble: 0.4, wobbleRate: 9, attack: 0.08, decay: 2 }))],
  shower: [0.3, make(0.9, N({ length: 0.88, freq: 3200, type: 'high', attack: 0.15, decay: 1.5 }))],
  pour: [0.4, make(0.8, N({ length: 0.78, freq: [700, 1500], q: 4, wobble: 0.7, wobbleRate: 19, attack: 0.05, decay: 1 }), T({ length: 0.75, freq: [300, 700], gain: 0.12, vibrato: 0.2, vibratoRate: 13, decay: 1 }))],
  sip: [0.4, make(0.5, N({ length: 0.34, freq: [900, 2300], q: 5, wobble: 0.6, wobbleRate: 32, attack: 0.05, decay: 1 }), T({ at: 0.38, length: 0.1, freq: [260, 520], gain: 0.7 }))],
  // Machines
  whirr: [0.35, make(0.9, T({ length: 0.88, freq: [90, 190, 200, 120], wave: 'saw', gain: 0.4, attack: 0.1, decay: 1 }), N({ length: 0.88, freq: [500, 1100, 700], attack: 0.1, decay: 1, gain: 0.4 }))],
  ding: [0.45, make(0.9, B({ length: 0.88, freq: 1319, parts: [1, 2.01, 3.02], decay: 5 }))],
  beep: [0.3, make(0.25, T({ length: 0.09, freq: 1047, wave: 'square', decay: 1 }), T({ at: 0.12, length: 0.11, freq: 1397, wave: 'square', decay: 1 }))],
  powerOff: [0.35, make(0.3, T({ length: 0.28, freq: [700, 180], wave: 'tri', decay: 3 }))],
  vroom: [0.45, make(1, T({ length: 0.98, freq: [55, 70, 130, 95], wave: 'saw', attack: 0.04, decay: 1.5, vibrato: 0.08, vibratoRate: 28 }), N({ length: 0.95, freq: 250, type: 'low', gain: 0.5, decay: 1.5 }))],
  horn: [0.45, make(0.45, each([0, 0.18], (at, i) => T({ at, length: i ? 0.25 : 0.12, freq: 392, wave: 'square', decay: 0.8 })), each([0, 0.18], (at, i) => T({ at, length: i ? 0.25 : 0.12, freq: 494, wave: 'square', decay: 0.8 })))],
  typing: [0.35, make(0.5, each([0, 0.08, 0.19, 0.26, 0.38], (at, i) => N({ at, length: 0.03, freq: 1900 + ((i * 370) % 900), q: 2 })))],
  shutter: [0.4, make(0.22, N({ length: 0.03, freq: 2800 }), N({ at: 0.1, length: 0.05, freq: 1800 }))],
  fire: [0.4, make(1, N({ length: 0.98, freq: [500, 320], type: 'low', attack: 0.12, decay: 1.5, gain: 0.5 }), each([0.08, 0.2, 0.27, 0.45, 0.52, 0.7, 0.83], (at) => N({ at, length: 0.02, freq: 2400, q: 2, gain: 1.2 })))],
  sizzle: [0.3, make(0.9, N({ length: 0.88, freq: 4200, type: 'high', wobble: 0.5, wobbleRate: 31, attack: 0.03, decay: 1.5 }))],
  // Food
  crunch: [0.45, make(0.38, each([0, 0.05, 0.13, 0.19, 0.27], (at, i) => N({ at, length: 0.06, freq: 1300 + ((i * 410) % 900), q: 1.3, gain: 1 - i * 0.12 })))],
  // Music and toys
  jingle: [0.4, make(1.1, each([784, 659, 784, 988, 1175, 988], (f, i) => B({ at: i * 0.14, length: 0.4, freq: f })))],
  piano: [0.45, make(1.1, each([262, 330, 392, 523], (f, i) => (out) => {
    tone(out, { at: i * 0.15, length: 0.65, freq: f, wave: 'tri', decay: 5 });
    tone(out, { at: i * 0.15, length: 0.4, freq: f * 2, gain: 0.35, decay: 6 });
  }))],
  guitar: [0.5, make(1.2, each([196, 247, 294, 392], (f, i) => P({ at: i * 0.045, length: 1, freq: f, gain: 0.6 })))],
  ukulele: [0.5, make(0.9, each([392, 523, 659, 880], (f, i) => P({ at: i * 0.05, length: 0.7, freq: f, gain: 0.6 })))],
  drum: [0.55, make(0.6, each([0, 0.17, 0.3], (at, i) => (out) => {
    tone(out, { at, length: 0.28, freq: [i === 1 ? 210 : 150, i === 1 ? 110 : 60], decay: 5 });
    noise(out, { at, length: 0.05, freq: 1200, gain: 0.3 });
  }))],
  xylophone: [0.45, make(0.8, each([1047, 1319, 1568, 2093], (f, i) => B({ at: i * 0.1, length: 0.4, freq: f, parts: [1, 3.9], decay: 7 })))],
  radio: [0.4, make(1.1, each([440, 554, 659, 554, 740, 659], (f, i) => T({ at: i * 0.17, length: 0.16, freq: f, wave: 'square', gain: 0.5, decay: 2 })), each([0, 0.34, 0.68], (at) => T({ at, length: 0.15, freq: [140, 60] })))],
  tick: [0.4, make(0.75, each([1500, 1150, 1500], (f, i) => B({ at: i * 0.3, length: 0.06, freq: f, decay: 9 })))],
  ring: [0.4, make(0.9, each([0, 0.45], (at) => T({ at, length: 0.36, freq: 1400, wave: 'tri', vibrato: 0.12, vibratoRate: 24, decay: 0.8 })))],
  quack: [0.45, make(0.5, each([0, 0.22], (at) => T({ at, length: 0.17, freq: [330, 420, 290], wave: 'saw', vibrato: 0.1, vibratoRate: 40, decay: 2 })))],
  gobble: [0.45, make(0.7, T({ length: 0.65, freq: [420, 620, 380], wave: 'saw', vibrato: 0.3, vibratoRate: 15, decay: 2 }))],
  boo: [0.4, make(1, V({ length: 0.95, freq: [300, 480, 420, 260], vowel: 'oh', breath: 0.2, vibrato: 0.05, attack: 0.1, decay: 1 }))],
  robot: [0.35, make(0.6, each([523, 784, 392, 659], (f, i) => T({ at: i * 0.13, length: 0.11, freq: f, wave: 'square', decay: 1 })))],
  dice: [0.4, make(0.5, each([0, 0.07, 0.13, 0.24, 0.38], (at, i) => B({ at, length: 0.07, freq: 900 + ((i * 310) % 500), parts: [1, 2.3], decay: 9 })))],
  snore: [0.35, make(1.1, N({ length: 0.6, freq: [180, 420], q: 3, wobble: 0.8, wobbleRate: 27, attack: 0.2, decay: 0.6 }), T({ at: 0.65, length: 0.42, freq: [700, 420], gain: 0.25, attack: 0.08, decay: 2 }))],
  bell: [0.45, make(1.2, each([0, 0.2, 0.4], (at) => B({ at, length: 0.75, freq: 880, parts: [1, 2.4, 3.8] })))],
  ...Object.fromEntries(
    Object.entries(VOICES).flatMap(([who, v]) => [
      [`${who}Giggle`, [0.5, giggle(v)]],
      [`${who}Gasp`, [0.4, gasp(v)]],
      [`${who}Yum`, [0.5, yum(v)]],
    ]),
  ),
  // The pool
  bigSplash: [0.6, make(1.1, T({ length: 0.25, freq: [170, 55], gain: 0.9, decay: 4 }), N({ length: 1.05, freq: [2800, 1300, 500], decay: 4 }), N({ at: 0.22, length: 0.8, freq: [3600, 1800], type: 'high', gain: 0.35, attack: 0.1, decay: 3 }), each([0.3, 0.42, 0.55, 0.7], (at, i) => T({ at, length: 0.08, freq: [450 + i * 130, 1000 + i * 160], gain: 0.25 })))],
  cheer: [0.4, make(1.3, each([0, 0.05, 0.11, 0.02, 0.14], (at, i) => V({ at, length: 1.1, freq: [300 + i * 55, 430 + i * 60, 390 + i * 50], vowel: i % 2 ? 'ee' : 'ah', size: 1.2 + i * 0.08, gain: 0.5, breath: 0.15, attack: 0.08, decay: 1.4, vibrato: 0.03 })), N({ length: 1.25, freq: 2200, q: 0.8, wobble: 0.7, wobbleRate: 19, attack: 0.1, decay: 1.6, gain: 0.35 }))],
  poolParty: [0.42, make(PARTY_BEAT * 16, party)],
};

/** 16-bit mono .wav: no lead-in silence, and Android plays it without a decoder. */
function wav(samples, loud) {
  const peak = samples.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-6);
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + samples.length * 2, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(RATE, 24);
  buf.writeUInt32LE(RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((v, i) => buf.writeInt16LE(Math.round((v / peak) * loud * 32767), 44 + i * 2));
  return buf;
}

mkdirSync(OUT, { recursive: true });
let total = 0;
Object.entries(SOUNDS).forEach(([name, [loud, build]], i) => {
  seed = i + 1;
  const file = wav(build(), loud);
  total += file.length;
  writeFileSync(join(OUT, `${name}.wav`), file);
});
console.log(`${Object.keys(SOUNDS).length} sounds, ${Math.round(total / 1024)} KB`);
