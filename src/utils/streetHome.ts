import type { Grade, Profile } from '@/types';
import { itemsIn } from '@/constants/shop';
import { owns } from '@/utils/shop';

/** Players in this grade and up (about 11) start on the simple home. */
const SIMPLE_FROM: Grade = 6;

/** Whether this player's first screen is the plain one: what they picked in Settings, or else by age. */
export const usesSimpleHome = (profile: Pick<Profile, 'simpleHome' | 'grade'>): boolean => profile.simpleHome ?? profile.grade >= SIMPLE_FROM;

/** Most buddies outside at once, so an older tablet or a small phone keeps up. */
const MOST_BUDDIES = { phone: 3, tablet: 4 };

/** The buddies (shop item ids) out on the street: the one in use first, then who lives at home, then the rest. */
export function streetBuddies(profile: Profile, tablet: boolean): string[] {
  const owned = itemsIn('companion').filter((i) => owns(profile, i)).map((i) => i.id);
  const rank = (id: string) => (id === profile.equipped.companion ? 0 : profile.room.buddies[id] ? 1 : 2);
  return owned
    .map((id, i) => ({ id, i }))
    .sort((a, b) => rank(a.id) - rank(b.id) || a.i - b.i)
    .slice(0, tablet ? MOST_BUDDIES.tablet : MOST_BUDDIES.phone)
    .map(({ id }) => id);
}

interface Spot {
  x: number;
  y: number;
}
interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface StreetPlan {
  /** The whole street, wider than a phone's screen. */
  width: number;
  /** Where the grass meets the sky, and where the road starts. */
  horizon: number;
  road: number;
  /** A grown-up's height; everyone else goes by the size chart. */
  grownUp: number;
  house: Box;
  door: Box;
  car: Box;
  /** Where feet can stand. */
  walk: { left: number; right: number; top: number; bottom: number };
  /** Where the player and then each buddy starts. */
  spots: Spot[];
}

/** The house picture is 300 wide and 260 tall, with its door here. */
export const HOUSE_BOX = { w: 300, h: 260 };
export const DOOR_BOX = { x: 62, y: 142, w: 58, h: 118 };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Lays the street out for a screen: the house on the left, the car and the way to town on the right. */
export function planStreet(w: number, h: number, buttons: number, people: number): StreetPlan {
  // The buttons sit on the road, with a strip of it showing above them.
  const road = h - buttons - 26;
  const grownUp = clamp(road * 0.29, 96, 210);
  const horizon = road - grownUp * 0.62;
  const houseH = clamp(horizon - 70, 120, grownUp * 2.15);
  const scale = houseH / HOUSE_BOX.h;
  const house: Box = { left: w >= 760 ? w * 0.04 : 10, top: horizon + 10 - houseH, width: HOUSE_BOX.w * scale, height: houseH };
  const door: Box = { left: house.left + DOOR_BOX.x * scale, top: house.top + DOOR_BOX.y * scale, width: DOOR_BOX.w * scale, height: DOOR_BOX.h * scale };
  const carW = grownUp * 1.45;
  const others = Math.max(0, people - 2);
  const houseRight = house.left + house.width;
  // On a tablet they stand a little closer if that puts the car on the same screen as the house.
  const spare = (w - houseRight - grownUp * 0.7 - carW - 24) / (others + 0.8);
  const gap = clamp(spare, grownUp * 0.46, grownUp * 0.72);
  // Everyone has room to stand between the house and the car.
  const width = Math.round(Math.max(w, houseRight + gap * (others + 0.8) + grownUp * 0.7 + carW + 24));
  const car: Box = { left: width - carW - 16, top: road + 16 - carW * 0.55, width: carW, height: carW * 0.55 };
  const walk = { left: 30, right: width - 30, top: horizon + grownUp * 0.2, bottom: road - 4 };
  const between = (i: number) => {
    const from = houseRight + gap * 0.5;
    const to = car.left - grownUp * 0.75;
    return others <= 1 ? (from + Math.min(to, from + gap)) / 2 : from + ((to - from) * i) / (others - 1);
  };
  const spots = Array.from({ length: people }, (_, i): Spot => {
    if (i === 0) return { x: house.left + house.width * 0.58, y: walk.bottom - 4 };
    if (i === 1) return { x: house.left + house.width * 0.86, y: walk.bottom - grownUp * 0.12 };
    return { x: between(i - 2), y: i % 2 ? walk.bottom - 6 : walk.top + grownUp * 0.12 };
  });
  return { width, horizon, road, grownUp, house, door, car, walk, spots };
}

/** Keeps feet on the grass and the pavement. */
export const onStreet = (s: Spot, plan: StreetPlan): Spot => ({ x: clamp(s.x, plan.walk.left, plan.walk.right), y: clamp(s.y, plan.walk.top, plan.walk.bottom) });

const over = (s: Spot, b: Box, slack: number) => s.x >= b.left - slack && s.x <= b.left + b.width + slack && s.y >= b.top - slack && s.y <= b.top + b.height + slack;

/** Where someone let go at `s` (their feet) is going: in at the door, off in the car, or nowhere. */
export function goingTo(s: Spot, tall: number, plan: StreetPlan): 'home' | 'town' | null {
  const middle = { x: s.x, y: s.y - tall / 2 };
  if (over(middle, plan.door, 6)) return 'home';
  if (over(middle, plan.car, 4)) return 'town';
  return null;
}
