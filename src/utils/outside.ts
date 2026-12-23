/**
 * Friends out on foot (the pool and the town streets). Phones have different screens, so places
 * travel as shares from 0 to 1, lined up at the landmarks (the water's edge, a building's sides):
 * whoever stands by the bakery door on one phone stands by it on every phone.
 */
import type { FootStep } from '@/utils/multiplayer/protocol';
import type { PoolPlan } from '@/utils/pool';
import type { TownStreetPlan } from '@/utils/townStreet';

interface Spot {
  x: number;
  y: number;
}
/** Where the landmarks are on this screen, and the share each one goes by on every screen. */
export interface Ruler {
  at: number[];
  share: number[];
}
export interface Rulers {
  x: Ruler;
  y: Ruler;
}

const between = (v: number, from: number[], to: number[]): number => {
  const last = from.length - 1;
  if (!(v > from[0])) return to[0];
  if (v >= from[last]) return to[last];
  const i = from.findIndex((edge) => v < edge) - 1;
  return to[i] + ((v - from[i]) / (from[i + 1] - from[i])) * (to[i + 1] - to[i]);
};
const evenly = (at: number[]): Ruler => ({ at, share: at.map((_, i) => i / (at.length - 1)) });

export const toShare = (s: Spot, r: Rulers): Spot => ({
  x: Math.round(between(s.x, r.x.at, r.x.share) * 10000) / 10000,
  y: Math.round(between(s.y, r.y.at, r.y.share) * 10000) / 10000,
});
export const fromShare = (s: Spot, r: Rulers): Spot => ({ x: between(s.x, r.x.share, r.x.at), y: between(s.y, r.y.share, r.y.at) });

export const poolRulers = (p: PoolPlan): Rulers => ({
  x: evenly([0, p.water.left, p.water.right, p.w]),
  y: evenly([0, p.fence, p.water.top, p.water.bottom, p.h]),
});

export function streetRulers(plan: TownStreetPlan, h: number): Rulers {
  const boxes = [...plan.lots.map((l) => l.box), ...(plan.fountain ? [plan.fountain] : [])].sort((a, b) => a.left - b.left);
  return {
    x: evenly([0, ...boxes.flatMap((b) => [b.left, b.left + b.width]), plan.width]),
    y: evenly([0, plan.walk.top, plan.walk.bottom, h]),
  };
}

/** Someone being carried is told about this often. */
export const HELD_MS = 130;

/** The shared name of a float or the beach ball. */
export const poolToy = (id: string): string => `~pool:${id}`;

/** Whether two lists of steps say the same, so nothing is sent twice. */
export const sameSteps = (a: readonly FootStep[], b: readonly FootStep[]): boolean => JSON.stringify(a) === JSON.stringify(b);

/**
 * A free place next to `s` when somebody already stands there, so two players who arrive
 * together don't hide each other. Tries a step to either side, then further.
 */
export function besides(s: Spot, taken: readonly Spot[], gap: number, lo: number, hi: number): Spot {
  const free = (x: number) => x >= lo && x <= hi && taken.every((t) => Math.abs(t.x - x) >= gap * 0.75 || Math.abs(t.y - s.y) >= gap * 0.75);
  for (let i = 0; i <= 12; i++) {
    const x = s.x + Math.ceil(i / 2) * (i % 2 ? gap : -gap);
    if (free(x)) return { x, y: s.y };
  }
  return s;
}
