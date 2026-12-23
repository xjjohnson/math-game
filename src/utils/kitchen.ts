import { findCupboard, findRoomItem } from '@/constants/room';
import type { Drink, Profile, RoomThing } from '@/types';
import { BUDDY_KEY } from '@/utils/room';

/**
 * The working kitchen: food is eaten in bites, cups are drunk and filled, things cook and burn,
 * any foods mix into something, and dishes get dirty and washed. Everything here is plain rules
 * on the things in the room (RoomThing keeps the state), so a friend's home can use them too.
 */

/** Bites (or sips) that finish something. */
export const BITES = 3;
/** Finished and cleared away, or stirred into a bowl: not in the room until the kitchen is restocked. */
export const GONE = BITES + 1;
/** Most things one bowl holds. */
export const BOWL_MAX = 5;
/** How long food heats before it's cooked, and before it's burnt. */
export const COOK_MS = 4000;
export const BURN_MS = 14000;

/** What a food counts as when it's mixed. */
type Kind = 'bread' | 'fruit' | 'sweet' | 'choc' | 'milk' | 'cold' | 'veg' | 'meat' | 'savory' | 'water' | 'tea';

/** What is left when a food is finished: a dish to wash, or scraps to clear away. */
export type Leftover = 'crumbs' | 'plate' | 'glassBowl' | 'jar' | 'core' | 'bone' | 'cob' | 'carton' | 'stick' | 'wrapper';

interface Food {
  kind: Kind;
  left: Leftover;
}

export const FOODS: Record<string, Food> = {
  bread: { kind: 'bread', left: 'crumbs' },
  apples: { kind: 'fruit', left: 'core' },
  pizza: { kind: 'savory', left: 'plate' },
  cookies: { kind: 'sweet', left: 'crumbs' },
  cupcake: { kind: 'sweet', left: 'crumbs' },
  cake: { kind: 'sweet', left: 'plate' },
  honey: { kind: 'sweet', left: 'jar' },
  iceCream: { kind: 'cold', left: 'glassBowl' },
  juice: { kind: 'fruit', left: 'carton' },
  pie: { kind: 'sweet', left: 'plate' },
  corn: { kind: 'veg', left: 'cob' },
  sweetPotato: { kind: 'veg', left: 'crumbs' },
  drumstick: { kind: 'meat', left: 'bone' },
  candy: { kind: 'sweet', left: 'wrapper' },
  lollipop: { kind: 'sweet', left: 'stick' },
};

/** Cups, and what each comes with. The tap, the teapot and other cups can fill them again. */
export const CUPS: Record<string, Drink> = { milk: 'milk', cocoa: 'cocoa' };

const DRINK_KINDS: Record<Drink, Kind> = { milk: 'milk', cocoa: 'choc', water: 'water', tea: 'tea' };

const WASHABLE: ReadonlySet<Leftover> = new Set<Leftover>(['plate', 'glassBowl', 'jar']);
const DISHWARE: ReadonlySet<string> = new Set(['plate', 'bowl', 'pan', 'teapot']);

export const BOWL = 'bowl';
export const PAN = 'pan';
export const TEAPOT = 'teapot';

export type DishId = 'smoothie' | 'sundae' | 'soup' | 'stew' | 'pudding' | 'fruitSalad' | 'toastie' | 'chocMilk' | 'candyMash' | 'goo';

export interface Dish {
  id: DishId;
  name: string;
  /** The food's own color, and the bits on top. */
  color: string;
  bits: string[];
}

export const DISHES: Record<DishId, Dish> = {
  smoothie: { id: 'smoothie', name: 'Fruit smoothie', color: '#F7A1B8', bits: ['#E8473F', '#FFFDF8'] },
  sundae: { id: 'sundae', name: 'Sundae', color: '#FFF4DC', bits: ['#6B3E26', '#E8473F', '#FFC93C'] },
  soup: { id: 'soup', name: 'Vegetable soup', color: '#F28C28', bits: ['#3FB66B', '#FFC93C'] },
  stew: { id: 'stew', name: 'Stew', color: '#9A5B34', bits: ['#F28C28', '#3FB66B', '#E3A857'] },
  pudding: { id: 'pudding', name: 'Bread pudding', color: '#EBC078', bits: ['#A86B45', '#FFFDF8'] },
  fruitSalad: { id: 'fruitSalad', name: 'Fruit salad', color: '#FFD98A', bits: ['#E8473F', '#3FB66B', '#8E5BD8'] },
  toastie: { id: 'toastie', name: 'Cheesy bake', color: '#FFC93C', bits: ['#E3A857', '#E8473F'] },
  chocMilk: { id: 'chocMilk', name: 'Chocolate milk', color: '#A9714B', bits: ['#FFFDF8'] },
  candyMash: { id: 'candyMash', name: 'Candy mash', color: '#EC5A9B', bits: ['#3A86E8', '#FFC93C', '#3FB66B'] },
  goo: { id: 'goo', name: 'Silly goo', color: '#8BC34A', bits: ['#8E5BD8', '#C5E86C'] },
};

/** What a food or drink in the bowl counts as. */
const kindOfMix = (id: string): Kind | undefined => FOODS[id]?.kind ?? DRINK_KINDS[id as Drink];

/** What stirring these together makes. Any foods make something; odd ones make goo. */
export function dishFor(mix: readonly string[]): DishId {
  const kinds = mix.flatMap((id) => kindOfMix(id) ?? []);
  const has = (...any: Kind[]) => any.some((k) => kinds.includes(k));
  const count = (...any: Kind[]) => kinds.filter((k) => any.includes(k)).length;
  const dinner = has('veg', 'meat', 'savory');
  if (dinner && has('sweet', 'choc', 'cold', 'fruit')) return 'goo';
  if (has('meat')) return 'stew';
  if (has('veg')) return 'soup';
  if (has('savory')) return 'toastie';
  if (has('cold') && has('sweet', 'choc')) return 'sundae';
  if (has('fruit') && has('milk', 'cold')) return 'smoothie';
  if (has('bread') && has('milk', 'sweet', 'choc')) return 'pudding';
  if (has('choc') && has('milk')) return 'chocMilk';
  if (has('fruit') && count('fruit', 'sweet') > 1) return 'fruitSalad';
  if (count('sweet', 'choc') > 1) return 'candyMash';
  return 'goo';
}

// --- What a thing is right now ---

export const isCup = (t: RoomThing): boolean => t.itemId in CUPS;
/** What's in a cup, or null when it's empty. */
export const drinkIn = (t: RoomThing): Drink | null => (isCup(t) && (t.bites ?? 0) < BITES ? (t.drink ?? CUPS[t.itemId]) : null);
/** Something someone holding it could eat or drink. */
export const canEat = (t: RoomThing): boolean =>
  isCup(t) ? drinkIn(t) !== null : t.itemId === BOWL ? !!t.dish : t.itemId in FOODS && (t.bites ?? 0) < BITES;
/** Food that heat changes (not drinks or a frozen treat, which would only melt). */
export const canCook = (t: RoomThing): boolean => canEat(t) && t.cook !== 'burnt' && t.itemId !== 'juice';
/** Something that goes in the mixing bowl. */
export const canMix = (t: RoomThing): boolean => canEat(t) && t.itemId !== BOWL;
/** Scraps that a tap clears away. */
export const isScraps = (t: RoomThing): boolean => t.itemId in FOODS && (t.bites ?? 0) >= BITES && !WASHABLE.has(FOODS[t.itemId].left);
/** An empty plate, cup, bowl or pan the dishwasher takes. */
export const isDish = (t: RoomThing): boolean => {
  if (canEat(t) || t.mix?.length) return false;
  return DISHWARE.has(t.itemId) || isCup(t) || (t.itemId in FOODS && (t.bites ?? 0) >= BITES && WASHABLE.has(FOODS[t.itemId].left));
};
export const isGone = (t: RoomThing): boolean => (t.bites ?? 0) >= GONE;

/** The bowl's stirred food nobody would order. */
export const tastesBad = (t: RoomThing): boolean => t.cook === 'burnt' || t.dish === 'goo';

// --- Doing things ---

export type KitchenAct =
  | { do: 'bite'; key: string }
  | { do: 'clear'; key: string }
  | { do: 'cook'; key: string; to: 'cooked' | 'burnt' }
  | { do: 'fill'; key: string; drink: Drink }
  | { do: 'empty'; key: string }
  /** Into the bowl: a food goes whole; a cup is poured in and stays. */
  | { do: 'mix'; key: string; bowl: string }
  | { do: 'stir'; key: string }
  | { do: 'wash'; keys: string[] };

/** The thing with some of its state changed; anything set to undefined is dropped, so saves stay small. */
function patch(t: RoomThing, change: Partial<RoomThing>): RoomThing {
  return Object.fromEntries(Object.entries({ ...t, ...change }).filter(([, v]) => v !== undefined)) as unknown as RoomThing;
}

function bite(t: RoomThing): RoomThing {
  if (!canEat(t)) return t;
  const bites = (t.bites ?? 0) + 1;
  if (bites < BITES) return patch(t, { bites });
  if (t.itemId === BOWL) return patch(t, { bites: undefined, dish: undefined, cook: undefined, dirty: true });
  return patch(t, { bites, cook: undefined, drink: undefined, dirty: true });
}

export function kitchenAct(profile: Profile, act: KitchenAct): Profile {
  const { things } = profile.room;
  const find = (key: string) => things.find((t) => t.key === key);
  const change = (key: string, fn: (t: RoomThing) => RoomThing): Profile => ({
    ...profile,
    room: { ...profile.room, things: things.map((t) => (t.key === key ? fn(t) : t)) },
  });
  switch (act.do) {
    case 'bite':
      return change(act.key, bite);
    case 'clear':
      return change(act.key, (t) => (isScraps(t) ? patch(t, { bites: GONE, on: undefined, in: undefined, shelf: undefined }) : t));
    case 'cook': {
      const next = change(act.key, (t) => (canCook(t) ? patch(t, { cook: act.to }) : t));
      const pan = find(find(act.key)?.on ?? '');
      if (pan?.itemId !== PAN) return next;
      return { ...next, room: { ...next.room, things: next.room.things.map((t) => (t.key === pan.key ? patch(t, { dirty: true }) : t)) } };
    }
    case 'fill':
      return change(act.key, (t) => (isCup(t) ? patch(t, { drink: act.drink, bites: undefined, cook: undefined, dirty: undefined }) : t));
    case 'empty':
      return change(act.key, (t) => (isCup(t) ? patch(t, { drink: undefined, bites: BITES, cook: undefined, dirty: true }) : t));
    case 'mix': {
      const food = find(act.key);
      const bowl = find(act.bowl);
      if (!food || !bowl || bowl.itemId !== BOWL || !canMix(food) || bowl.dish || (bowl.mix?.length ?? 0) >= BOWL_MAX) return profile;
      const adds = drinkIn(food) ?? food.itemId;
      return {
        ...profile,
        room: {
          ...profile.room,
          things: things.map((t) => {
            if (t.key === bowl.key) return patch(t, { mix: [...(t.mix ?? []), adds], dirty: undefined });
            if (t.key !== food.key) return t;
            return isCup(t)
              ? patch(t, { drink: undefined, bites: BITES, cook: undefined, dirty: true })
              : patch(t, { bites: GONE, cook: undefined, on: undefined, in: undefined, shelf: undefined });
          }),
        },
      };
    }
    case 'stir':
      return change(act.key, (t) => ((t.mix?.length ?? 0) > 1 ? patch(t, { dish: dishFor(t.mix ?? []), mix: undefined, bites: undefined, cook: undefined }) : t));
    case 'wash':
      return {
        ...profile,
        room: { ...profile.room, things: things.map((t) => (act.keys.includes(t.key) && isDish(t) ? patch(t, { dirty: undefined }) : t)) },
      };
  }
}

/** Where fresh food is put away, in order: the shelf and how many sit on it. */
const PUT_AWAY: { id: string; fits: number }[] = [
  { id: 'fridge', fits: 2 },
  { id: 'pantry', fits: 3 },
  { id: 'freezer', fits: 2 },
  { id: 'upper', fits: 5 },
];

/**
 * When the home is opened again: food that was eaten, mixed or burnt, and cups that were drunk,
 * are fresh and free again in the fridge (or the pantry once that's full).
 */
export function restock(profile: Profile): Profile {
  const spent = (t: RoomThing) =>
    (t.itemId in FOODS || isCup(t)) && ((t.bites ?? 0) >= BITES || t.cook === 'burnt');
  if (!profile.room.things.some(spent)) return profile;
  const settled = profile.room.things.filter((t) => !spent(t));
  const spot = (): Pick<RoomThing, 'in' | 'shelf' | 'x'> | null => {
    for (const { id, fits } of PUT_AWAY) {
      const cupboard = findCupboard(id);
      // The kitchen may have been taken out of the house.
      const shelves = cupboard && profile.house.some((r) => r.id === cupboard.area) ? cupboard.shelves : 0;
      for (let shelf = 0; shelf < shelves; shelf++) {
        const there = settled.filter((t) => t.placed && t.in === id && (t.shelf ?? 0) === shelf);
        if (there.length >= fits) continue;
        for (let i = 0; i < fits; i++) {
          const x = (i + 0.5) / fits;
          if (!there.some((t) => Math.abs(t.x - x) < 0.5 / fits)) return { in: id, shelf, x };
        }
      }
    }
    return null;
  };
  const things = profile.room.things.map((t): RoomThing => {
    if (!spent(t)) return t;
    const fresh: RoomThing = { key: t.key, itemId: t.itemId, placed: t.placed, x: t.x, y: t.y };
    if (t.packed) fresh.packed = true;
    if (t.borrowed) fresh.borrowed = t.borrowed;
    if (!t.placed) return fresh;
    const free = spot();
    // Everything is full: it's fresh again right where it was.
    const next = free ? { ...fresh, ...free } : t.on?.startsWith(BUDDY_KEY) ? { ...fresh, on: t.on } : fresh;
    settled.push(next);
    return next;
  });
  return { ...profile, room: { ...profile.room, things } };
}

/** What a thing is called right now, for screen readers: "Pizza, 2 bites left". */
export function thingLabel(t: RoomThing): string {
  const name = findRoomItem(t.itemId)?.name ?? 'Thing';
  const drink = drinkIn(t);
  const words: string[] = [];
  if (isCup(t)) words.push(drink ? `Cup of ${drink}` : 'Empty cup');
  else if (t.dish) words.push(`Bowl of ${DISHES[t.dish].name.toLowerCase()}`);
  else words.push(name);
  if (t.mix?.length) words.push(`${t.mix.length} in it`);
  if (t.cook) words.push(t.cook);
  if (canEat(t) && t.bites) words.push(`${BITES - t.bites} ${BITES - t.bites === 1 ? 'bite' : 'bites'} left`);
  else if (t.itemId in FOODS && (t.bites ?? 0) >= BITES) words.push('all eaten');
  if (t.dirty && !isCup(t)) words.push('dirty');
  return words.join(', ');
}
