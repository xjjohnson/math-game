import type { BuildingId } from '@/utils/town';
import { TOWN_LOTS, type LotKind, type TownLot } from '@/utils/townLayout';

/**
 * The four town streets you can walk along (components/community/TownStreet.tsx), one for each
 * corner of the map. Going off the end of one leads to the next, all the way round:
 * School Street, Bakery Street, Home Street, Park Street and back.
 */
export type StreetId = 'school' | 'bakery' | 'home' | 'park';

export interface TownStreetDef {
  id: StreetId;
  name: string;
  /** Lots on the map, from left to right on the street. */
  lots: string[];
  /** The fountain stands between School Street and Bakery Street. */
  fountain?: 'left' | 'right';
  left: StreetId;
  right: StreetId;
}

export const STREETS: Record<StreetId, TownStreetDef> = {
  school: { id: 'school', name: 'School Street', lots: ['school', 'shop'], fountain: 'right', left: 'park', right: 'bakery' },
  bakery: { id: 'bakery', name: 'Bakery Street', lots: ['bakery', 'library'], fountain: 'left', left: 'school', right: 'home' },
  home: { id: 'home', name: 'Home Street', lots: ['home', 'farm', 'soon-2'], left: 'park', right: 'bakery' },
  park: { id: 'park', name: 'Park Street', lots: ['park', 'pool', 'wash', 'pump'], left: 'school', right: 'home' },
};

export const streetOf = (lotId: string): StreetId => (Object.values(STREETS).find((s) => s.lots.includes(lotId)) ?? STREETS.home).id;

/** Each front's picture (components/community/streetFronts.tsx): its size, and its door if it has one. A grown-up is 177 tall next to it. */
export const FRONTS: Record<LotKind, { w: number; h: number; door?: { x: number; y: number; w: number; h: number } }> = {
  school: { w: 362, h: 390, door: { x: 142, y: 268, w: 78, h: 122 } },
  shop: { w: 312, h: 282, door: { x: 206, y: 166, w: 66, h: 116 } },
  bakery: { w: 324, h: 350, door: { x: 46, y: 234, w: 66, h: 116 } },
  library: { w: 360, h: 314, door: { x: 143, y: 196, w: 74, h: 118 } },
  park: { w: 380, h: 300, door: { x: 142, y: 160, w: 96, h: 140 } },
  farm: { w: 380, h: 340, door: { x: 130, y: 200, w: 100, h: 140 } },
  pool: { w: 420, h: 300, door: { x: 60, y: 172, w: 92, h: 128 } },
  // The same picture as the house on the first screen (HOUSE_BOX), a little bigger.
  home: { w: 405, h: 351, door: { x: 84, y: 192, w: 78, h: 159 } },
  soon: { w: 280, h: 200 },
  wash: { w: 320, h: 260 },
  pump: { w: 250, h: 250 },
};
export const FOUNTAIN = { w: 230, h: 210 };

/** Screens lower than this are phones on their side. */
export const SHORT = 420;
const PERSON = 177;
const GAP = 46;
/** Room at each end for the sign to the next street. */
const END = 190;

interface Spot {
  x: number;
  y: number;
}
export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface StreetLot {
  lot: TownLot;
  box: Box;
  door?: Box;
}

export interface TownStreetPlan {
  width: number;
  /** Where the buildings meet the pavement, and where the pavement meets the road. */
  ground: number;
  road: number;
  /** A grown-up's height; everyone else goes by the size chart. */
  grownUp: number;
  lots: StreetLot[];
  fountain?: Box;
  /** The signs to the next streets. */
  signs: { left: Box; right: Box };
  /** Where feet can stand. */
  walk: { left: number; right: number; top: number; bottom: number };
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Lays a street out for a screen `w` by `h`, with `top` points of buttons over the sky. */
export function planTownStreet(id: StreetId, w: number, h: number, top: number): TownStreetPlan {
  const street = STREETS[id];
  // A phone on its side has little height, so the road is only as deep as the buttons on it.
  const road = Math.round(h - (h < SHORT ? 66 : clamp(h * 0.27, 96, 190)));
  const grownUp = Math.round(clamp((road - top) * 0.31, 74, 190));
  const ground = Math.round(road - grownUp * 0.72);
  const tallest = Math.max(...street.lots.map((l) => FRONTS[lotById(l).kind].h));
  // Buildings go by the people, unless the screen is too low for the tallest one.
  const k = Math.min(grownUp / PERSON, (ground - top) / tallest);
  const end = END * (grownUp / PERSON);
  const gap = GAP * k;

  const parts = street.lots.map((l) => FRONTS[lotById(l).kind].w * k);
  if (street.fountain) parts.push(FOUNTAIN.w * k);
  const used = parts.reduce((a, b) => a + b, 0) + gap * (parts.length - 1) + end * 2;
  const width = Math.round(Math.max(w, used));
  // On a wide tablet the spare room is shared out between the buildings.
  const spare = gap + (width - used) / (parts.length + 1);
  let x = end + (width - used) / (parts.length + 1);
  const place = (size: { w: number; h: number }): Box => {
    const box = { left: x, top: ground - size.h * k + 3, width: size.w * k, height: size.h * k };
    x += box.width + spare;
    return box;
  };

  let fountain: Box | undefined;
  if (street.fountain === 'left') fountain = place(FOUNTAIN);
  const lots = street.lots.map((l): StreetLot => {
    const lot = lotById(l);
    const front = FRONTS[lot.kind];
    const box = place(front);
    const d = front.door;
    return { lot, box, ...(d ? { door: { left: box.left + d.x * k, top: box.top + d.y * k, width: d.w * k, height: d.h * k } } : {}) };
  });
  if (street.fountain === 'right') fountain = place(FOUNTAIN);

  const sign = Math.max(76, end * 0.72);
  const signTop = ground + grownUp * 0.16 - sign;
  return {
    width,
    ground,
    road,
    grownUp,
    lots,
    fountain,
    signs: { left: { left: 10, top: signTop, width: sign, height: sign }, right: { left: width - 10 - sign, top: signTop, width: sign, height: sign } },
    walk: { left: 24, right: width - 24, top: ground + Math.round(grownUp * 0.12), bottom: road - 6 },
  };
}

const lotById = (id: string): TownLot => TOWN_LOTS.find((l) => l.id === id)!;

/** Keeps feet on the pavement. */
export const onPavement = (s: Spot, plan: TownStreetPlan): Spot => ({ x: clamp(s.x, plan.walk.left, plan.walk.right), y: clamp(s.y, plan.walk.top, plan.walk.bottom) });

/** The car, parked at the kerb in front of a lot. */
export function carBox(plan: TownStreetPlan, lotId: string): Box | null {
  const at = plan.lots.find((l) => l.lot.id === lotId);
  if (!at) return null;
  const width = plan.grownUp * 1.45;
  const height = width * 0.55;
  const middle = at.box.left + at.box.width * 0.62;
  return { left: clamp(middle - width / 2, 10, plan.width - width - 10), top: plan.road + 24 - height * 0.55, width, height };
}

export type Going = { to: 'door'; lot: TownLot } | { to: 'street'; street: StreetId; from: 'left' | 'right' } | { to: 'car' };

/** On which end of `to` someone coming from street `from` walks in. */
export const comesInAt = (from: StreetId, to: StreetId): 'left' | 'right' => (STREETS[to].left === from ? 'left' : 'right');

const over = (s: Spot, b: Box, slack: number) => s.x >= b.left - slack && s.x <= b.left + b.width + slack && s.y >= b.top - slack && s.y <= b.top + b.height + slack;

/** Where someone let go with their feet at `s` is going: in at a door, into the car, round the corner, or nowhere. */
export function walkingTo(s: Spot, tall: number, id: StreetId, plan: TownStreetPlan, car: Box | null): Going | null {
  const middle = { x: s.x, y: s.y - tall / 2 };
  if (car && over(middle, car, 4)) return { to: 'car' };
  // Doors and signs want someone held up to them: carried along the pavement, they are only passing by.
  const up = s.y <= plan.ground + plan.grownUp * 0.2;
  const door = up && plan.lots.find((l) => l.door && over(middle, l.door, 6));
  if (door) return { to: 'door', lot: door.lot };
  for (const side of ['left', 'right'] as const) {
    if ((up && over(middle, plan.signs[side], 0)) || (side === 'left' ? s.x <= 12 : s.x >= plan.width - 12)) {
      const street = STREETS[id][side];
      return { to: 'street', street, from: comesInAt(id, street) };
    }
  }
  return null;
}

/** Where everyone stands once the player is at `s`: buddies in a loose bunch behind, on the side they came from. */
export function bunch(s: Spot, people: number, dir: 1 | -1, plan: TownStreetPlan): Spot[] {
  const step = plan.grownUp * 0.56;
  // Against the end of the street there is no room behind, so they stand on the other side.
  const room = dir === 1 ? s.x - plan.walk.left : plan.walk.right - s.x;
  const side = room >= step * (people - 1) ? -dir : dir;
  return Array.from({ length: people }, (_, i) => (i === 0 ? onPavement(s, plan) : onPavement({ x: s.x + side * step * i, y: s.y + (i % 2 ? 1 : -1) * plan.grownUp * 0.1 }, plan)));
}

/** Walking speed: how long a walk of `far` points takes, by how tall people are. Long walks go at a jog. */
export const walkMs = (far: number, grownUp: number): number => Math.round(clamp((far / (grownUp * 2.6)) * 1000, 260, 3200));

export const isBuilding = (kind: LotKind): kind is BuildingId => kind !== 'home' && kind !== 'pool' && kind !== 'wash' && kind !== 'pump' && kind !== 'soon';
