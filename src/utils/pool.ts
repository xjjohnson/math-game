/**
 * The town pool (screens/PoolScreen.tsx), seen from the front: a deck along the back, the water
 * in front of it, a slide on the deck and a jump board on the right. Everything here is plain
 * sums: where things stand, and the trips people make (walking, sliding, jumping in).
 */
export interface Spot {
  x: number;
  y: number;
}
export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface PoolPlan {
  w: number;
  h: number;
  /** A grown-up's height; everything else goes by it. */
  g: number;
  /** Where the fence meets the deck. */
  fence: number;
  water: { left: number; right: number; top: number; bottom: number };
  hut: Box;
  /** Where people come out of the hut. */
  door: Spot;
  lounge: Spot;
  radio: Box;
  bucket: { x: number; pole: number; y: number; size: number };
  slide: { foot: Spot; top: Spot; bend: [Spot, Spot]; end: Spot };
  board: { foot: Spot; top: Spot; tip: Spot; land: Spot };
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Lays the pool out for a screen `sw` by `h`, with `top` points of buttons over the sky. */
export function planPool(sw: number, h: number, top: number): PoolPlan {
  const g = Math.round(clamp((h - top) * 0.21, 58, 165));
  const w = Math.round(Math.max(sw, g * 9.4));
  const fence = Math.round(top + (h - top) * 0.42);
  const wt = Math.round(fence + g * 0.62);
  const water = { left: Math.round(w * 0.05), right: Math.round(w * 0.84), top: wt, bottom: Math.round(h - Math.min(70, h * 0.12)) };
  const deep = water.bottom - water.top;
  const hut = { left: g * 0.18, top: fence - g * 1.75, width: g * 1.35, height: g * 1.75 + 4 };
  const slideX = w * 0.68;
  const up = Math.min(g * 1.75, fence - top - g * 0.35);
  const boardX = w * 0.925;
  const boardY = water.top + deep * 0.42;
  const high = Math.min(g * 1.2, boardY - top - g * 1.2);
  return {
    w,
    h,
    g,
    fence,
    water,
    hut,
    door: { x: hut.left + hut.width * 0.5, y: fence + g * 0.2 },
    lounge: { x: w * 0.235, y: fence + g * 0.26 },
    radio: { left: w * 0.33, top: fence - g * 0.16, width: g * 0.62, height: g * 0.46 },
    bucket: { x: w * 0.475, pole: w * 0.475 + g * 0.62, y: fence - g * 1.05, size: g * 0.72 },
    slide: {
      foot: { x: slideX + g * 0.62, y: fence + g * 0.22 },
      top: { x: slideX, y: fence + g * 0.22 - up },
      bend: [
        { x: slideX - g * 1.05, y: fence + g * 0.22 - up },
        { x: slideX - g * 0.75, y: water.top + deep * 0.34 },
      ],
      end: { x: slideX - g * 1.85, y: water.top + deep * 0.36 },
    },
    board: {
      foot: { x: boardX + g * 0.18, y: boardY + g * 0.1 },
      top: { x: boardX - g * 0.05, y: boardY - high },
      tip: { x: water.right - g * 0.55, y: boardY - high },
      land: { x: water.right - g * 1.75, y: water.top + deep * 0.62 },
    },
  };
}

export const inWater = (s: Spot, p: PoolPlan): boolean => s.x > p.water.left && s.x < p.water.right && s.y > p.water.top + p.g * 0.08;

/** Keeps a swimmer in the water, or feet on the deck. */
export function settle(s: Spot, p: PoolPlan): { spot: Spot; wet: boolean } {
  if (inWater(s, p)) return { wet: true, spot: { x: clamp(s.x, p.water.left + p.g * 0.35, p.water.right - p.g * 0.35), y: clamp(s.y, p.water.top + p.g * 0.24, p.water.bottom - p.g * 0.1) } };
  // The side deck on the right goes all the way down; the back deck is a strip.
  if (s.x >= p.water.right) return { wet: false, spot: { x: clamp(s.x, p.water.right + p.g * 0.2, p.w - p.g * 0.25), y: clamp(s.y, p.fence + p.g * 0.14, p.water.bottom) } };
  return { wet: false, spot: { x: clamp(s.x, p.g * 0.3, p.w - p.g * 0.25), y: clamp(s.y, p.fence + p.g * 0.14, p.water.top - p.g * 0.06) } };
}

export type Going = 'slide' | 'board' | 'out' | null;

/** What someone let go with their feet at `s` is about to do, besides standing or swimming. */
export function goingOn(s: Spot, p: PoolPlan): Going {
  const { slide, board, g } = p;
  if (s.x >= p.water.right - g * 0.7 && s.y < board.foot.y + g * 0.45 && s.y > board.top.y - g * 0.8) return 'board';
  const lifted = s.y < p.fence + g * 0.12;
  if (lifted && s.x > slide.end.x + g * 0.3 && s.x < slide.foot.x + g * 0.45) return 'slide';
  if (!lifted && s.y < p.water.top && Math.abs(s.x - slide.foot.x) < g * 0.4) return 'slide';
  if (lifted && s.x > p.hut.left && s.x < p.hut.left + p.hut.width) return 'out';
  return null;
}

/** Things that happen at the end of a leg. */
export type Cue = 'splash' | 'bigSplash' | 'boing' | 'whee' | 'jump' | 'climbOut';

export interface Leg {
  to: Spot;
  ms: number;
  /** How it moves: steadily, speeding up, or easing in and out. */
  ease?: 'steady' | 'faster' | 'gentle';
  /** Goes over an arch this high. */
  hop?: number;
  /** Follows a bent path. */
  bend?: [Spot, Spot];
  /** Leans to this many degrees by the end of the leg. */
  turn?: number;
  /** Rocks from foot to foot. */
  steps?: boolean;
  cue?: Cue;
}

export interface Pose extends Spot {
  turn: number;
}

/** Where someone is `t` ms into a trip. Runs on the drawing thread too, so it stays plain. */
export function tripAt(from: Spot, legs: readonly Leg[], t: number): Pose {
  'worklet';
  let at = from;
  let lean = 0;
  let left = t;
  for (let i = 0; i < legs.length; i++) {
    const leg = legs[i];
    const turn = leg.turn ?? 0;
    if (left >= leg.ms) {
      left -= leg.ms;
      at = leg.to;
      // A whole turn is upright again.
      lean = turn % 360;
      continue;
    }
    const k = Math.max(0, left / leg.ms);
    const e = leg.ease === 'faster' ? k * k : leg.ease === 'gentle' ? (1 - Math.cos(Math.PI * k)) / 2 : k;
    let x = at.x + (leg.to.x - at.x) * e;
    let y = at.y + (leg.to.y - at.y) * e;
    if (leg.bend) {
      const [a, b] = leg.bend;
      const n = 1 - e;
      x = n * n * n * at.x + 3 * n * n * e * a.x + 3 * n * e * e * b.x + e * e * e * leg.to.x;
      y = n * n * n * at.y + 3 * n * n * e * a.y + 3 * n * e * e * b.y + e * e * e * leg.to.y;
    }
    if (leg.hop) y -= 4 * leg.hop * k * (1 - k);
    const rock = leg.steps ? Math.sin((left / 105) * Math.PI) * 5 * Math.min(1, (leg.ms - left) / 120) : 0;
    return { x, y, turn: lean + (turn - lean) * Math.min(1, leg.bend ? e * 4 : e) + rock };
  }
  return { x: at.x, y: at.y, turn: 0 };
}

export const tripMs = (legs: readonly Leg[]): number => legs.reduce((a, l) => a + l.ms, 0);

const far = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);
const walk = (a: Spot, b: Spot, p: PoolPlan): Leg => ({ to: b, ms: Math.round(clamp((far(a, b) / (p.g * 3)) * 1000, 160, 2600)), ease: 'gentle', steps: true });
const swim = (a: Spot, b: Spot, p: PoolPlan): Leg => ({ to: b, ms: Math.round(clamp((far(a, b) / (p.g * 1.7)) * 1000, 300, 3600)), ease: 'gentle' });

/** Gets someone from where they are to a spot: walking, swimming, hopping in or climbing out. */
export function goTo(from: Spot, wet: boolean, to: Spot, p: PoolPlan): { legs: Leg[]; wet: boolean } {
  const end = settle(to, p);
  if (wet === end.wet) return { wet, legs: [wet ? swim(from, end.spot, p) : walk(from, end.spot, p)] };
  // Over the nearest edge: the back deck, or the side deck if they stand down there.
  const side = !wet ? from.x >= p.water.right && from.y > p.water.top : end.spot.x >= p.water.right && end.spot.y > p.water.top;
  const y = clamp(wet ? end.spot.y : from.y, p.water.top + p.g * 0.3, p.water.bottom - p.g * 0.1);
  const x = clamp(wet ? end.spot.x : from.x, p.water.left + p.g * 0.4, p.water.right - p.g * 0.4);
  const deck = side ? { x: p.water.right + p.g * 0.22, y } : { x, y: p.water.top - p.g * 0.06 };
  const pool = side ? { x: p.water.right - p.g * 0.6, y } : { x, y: p.water.top + p.g * 0.42 };
  return wet
    ? { wet: false, legs: [swim(from, pool, p), { to: deck, ms: 380, hop: p.g * 0.3, cue: 'climbOut' }, walk(deck, end.spot, p)] }
    : { wet: true, legs: [walk(from, deck, p), { to: pool, ms: 520, hop: p.g * 0.6, cue: 'splash' }, swim(pool, end.spot, p)] };
}

/** To the ladder, up, and down the slide into the water. */
export function slideTrip(from: Spot, wet: boolean, p: PoolPlan): Leg[] {
  const { foot, top, bend, end } = p.slide;
  return [
    ...goTo(from, wet, foot, p).legs,
    { to: { x: foot.x - p.g * 0.18, y: top.y }, ms: 900, steps: true },
    { to: top, ms: 260, steps: true, cue: 'whee' },
    { to: end, ms: 1150, ease: 'faster', bend, turn: 28, cue: 'splash' },
    { to: { x: end.x - p.g * 0.7, y: end.y + p.g * 0.2 }, ms: 700, ease: 'gentle' },
  ];
}

export type Trick = 'flip' | 'twoFlips' | 'bomb';
export const TRICKS: readonly Trick[] = ['flip', 'bomb', 'twoFlips'];

/** Up onto the board, three bigger and bigger bounces, and off with a trick. */
export function boardTrip(from: Spot, wet: boolean, trick: Trick, p: PoolPlan): Leg[] {
  const { foot, top, tip, land } = p.board;
  const bounce = (hop: number, ms: number, cue: Cue): Leg => ({ to: tip, ms, hop, cue });
  return [
    ...goTo(from, wet, foot, p).legs,
    { to: { x: foot.x - p.g * 0.1, y: top.y }, ms: 750, steps: true },
    { to: top, ms: 160, steps: true },
    { ...walk(top, tip, p), cue: 'boing' },
    bounce(p.g * 0.22, 380, 'boing'),
    bounce(p.g * 0.42, 500, 'boing'),
    bounce(p.g * 0.7, 620, 'jump'),
    { to: land, ms: 1000, hop: p.g * (trick === 'bomb' ? 0.6 : 0.85), turn: trick === 'bomb' ? -20 : trick === 'flip' ? -360 : -720, cue: 'bigSplash' },
    { to: { x: land.x - p.g * 0.5, y: land.y }, ms: 700, ease: 'gentle' },
  ];
}

/** When each cue of a trip happens, in ms from its start. */
export function cuesOf(legs: readonly Leg[]): { at: number; cue: Cue; spot: Spot }[] {
  let at = 0;
  return legs.flatMap((l) => {
    at += l.ms;
    return l.cue ? [{ at, cue: l.cue, spot: l.to }] : [];
  });
}

/** The free float nearest to a swimmer at `s`, if one is close enough to climb into. */
export function floatNear(s: Spot, floats: readonly (Spot & { id: string })[], taken: readonly string[], g: number): string | null {
  let best: string | null = null;
  let gap = g * 0.55;
  for (const f of floats) {
    const d = far(f, s);
    if (!taken.includes(f.id) && d < gap) {
      gap = d;
      best = f.id;
    }
  }
  return best;
}
