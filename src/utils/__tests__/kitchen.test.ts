import type { Profile, RoomThing } from '@/types';
import { dropThing, homeSize, layoutHome } from '@/utils/home';
import { BITES, BOWL_MAX, canEat, dishFor, DISHES, drinkIn, FOODS, isDish, isGone, isScraps, kitchenAct, restock, thingLabel, type KitchenAct } from '@/utils/kitchen';
import { moveInRoom, startingHouse } from '@/utils/room';

const thing = (key: string, itemId: string, more: Partial<RoomThing> = {}): RoomThing => ({ key, itemId, placed: true, x: 1.2, y: 0.8, ...more });
const home = (...things: RoomThing[]) => ({ house: startingHouse(), room: { things, buddies: {}, paint: [] } }) as unknown as Profile;
const run = (p: Profile, ...acts: KitchenAct[]) => acts.reduce(kitchenAct, p);
const get = (p: Profile, key: string) => p.room.things.find((t) => t.key === key) as RoomThing;
const bite = (key: string): KitchenAct => ({ do: 'bite', key });

describe('eating', () => {
  it('finishes food in three bites and leaves scraps that clear away', () => {
    let p = home(thing('a', 'apples'));
    p = run(p, bite('a'), bite('a'));
    expect(canEat(get(p, 'a'))).toBe(true);
    p = run(p, bite('a'));
    expect(canEat(get(p, 'a'))).toBe(false);
    expect(isScraps(get(p, 'a'))).toBe(true);
    expect(run(p, bite('a'))).toEqual(p);
    expect(isGone(get(run(p, { do: 'clear', key: 'a' }), 'a'))).toBe(true);
  });

  it('leaves a dirty plate that washes, not scraps', () => {
    const p = run(home(thing('p', 'pizza')), bite('p'), bite('p'), bite('p'));
    expect(isDish(get(p, 'p'))).toBe(true);
    expect(isScraps(get(p, 'p'))).toBe(false);
    expect(get(p, 'p').dirty).toBe(true);
    expect(get(run(p, { do: 'wash', keys: ['p'] }), 'p').dirty).toBeUndefined();
  });

  it('keeps bites when the food is moved', () => {
    const p = run(home(thing('a', 'apples')), bite('a'));
    expect(get(moveInRoom(p, 'a', { x: 1.5, y: 0.9 }), 'a').bites).toBe(1);
  });
});

describe('cups', () => {
  it('empties, fills with water and empties again', () => {
    let p = run(home(thing('c', 'milk')), bite('c'), bite('c'), bite('c'));
    expect(drinkIn(get(p, 'c'))).toBeNull();
    p = run(p, { do: 'fill', key: 'c', drink: 'water' });
    expect(drinkIn(get(p, 'c'))).toBe('water');
    expect(drinkIn(get(run(p, { do: 'empty', key: 'c' }), 'c'))).toBeNull();
  });
});

describe('cooking', () => {
  it('cooks and burns food, and dirties the pan', () => {
    let p = home(thing('pan', 'pan'), thing('b', 'bread', { on: 'pan' }));
    p = run(p, { do: 'cook', key: 'b', to: 'cooked' });
    expect(get(p, 'b').cook).toBe('cooked');
    expect(get(p, 'pan').dirty).toBe(true);
    p = run(p, { do: 'cook', key: 'b', to: 'burnt' }, { do: 'cook', key: 'b', to: 'cooked' });
    expect(get(p, 'b').cook).toBe('burnt');
  });
});

describe('mixing', () => {
  it('turns any two foods into something', () => {
    const ids = [...Object.keys(FOODS), 'milk', 'cocoa', 'water', 'tea'];
    for (const a of ids) for (const b of ids) expect(DISHES[dishFor([a, b])]).toBeDefined();
    expect(dishFor(['apples', 'milk'])).toBe('smoothie');
    expect(dishFor(['iceCream', 'cookies'])).toBe('sundae');
    expect(dishFor(['pizza', 'iceCream'])).toBe('goo');
  });

  it('uses up food, keeps the cup, and is eaten from the bowl', () => {
    let p = home(thing('b', 'bowl'), thing('a', 'apples'), thing('m', 'milk'));
    p = run(p, { do: 'mix', key: 'a', bowl: 'b' });
    expect(run(p, { do: 'stir', key: 'b' })).toEqual(p);
    p = run(p, { do: 'mix', key: 'm', bowl: 'b' }, { do: 'stir', key: 'b' });
    expect(isGone(get(p, 'a'))).toBe(true);
    expect(drinkIn(get(p, 'm'))).toBeNull();
    expect(get(p, 'b').dish).toBe('smoothie');
    p = run(p, bite('b'), bite('b'), bite('b'));
    expect(get(p, 'b').dish).toBeUndefined();
    expect(isDish(get(p, 'b'))).toBe(true);
  });

  it('stops at a full bowl', () => {
    const foods = Array.from({ length: BOWL_MAX + 1 }, (_, i) => thing(`f${i}`, 'bread'));
    const p = run(home(thing('b', 'bowl'), ...foods), ...foods.map((f): KitchenAct => ({ do: 'mix', key: f.key, bowl: 'b' })));
    expect(get(p, 'b').mix).toHaveLength(BOWL_MAX);
    expect(isGone(get(p, `f${BOWL_MAX}`))).toBe(false);
  });
});

describe('restock', () => {
  it('puts eaten and burnt food back fresh in the fridge, and leaves the rest', () => {
    const p = home(
      thing('a', 'apples', { bites: 4 }),
      thing('b', 'bread', { cook: 'burnt' }),
      thing('c', 'milk', { bites: BITES, dirty: true }),
      thing('d', 'cake', { bites: 1 }),
      thing('e', 'pizza', { bites: 3, placed: false }),
    );
    const next = restock(p);
    for (const key of ['a', 'b', 'c']) {
      expect(get(next, key)).toMatchObject({ in: 'fridge' });
      expect(get(next, key).bites).toBeUndefined();
      expect(get(next, key).cook).toBeUndefined();
    }
    expect(get(next, 'd')).toEqual(get(p, 'd'));
    expect(get(next, 'e')).toMatchObject({ placed: false });
    expect(get(next, 'e').in).toBeUndefined();
    expect(restock(next)).toBe(next);
  });

  it('never loses food when everything is full or the kitchen is gone', () => {
    const many = Array.from({ length: 60 }, (_, i) => thing(`f${i}`, 'bread', { bites: 3 }));
    const full = restock(home(...many));
    expect(full.room.things.filter((t) => canEat(t))).toHaveLength(60);
    expect(full.room.things.some((t) => !t.in)).toBe(true);
    const bare = home(thing('a', 'apples', { bites: 3 }));
    bare.house = bare.house.filter((r) => r.look !== 'kitchen');
    expect(get(restock(bare), 'a').in).toBeUndefined();
  });
});

describe('in the room', () => {
  const size = homeSize(1200, 700, startingHouse());
  const drop = (p: Profile, key: string, x: number, y: number) => {
    const pieces = layoutHome(p.room, [], size, new Set());
    const piece = pieces.find((q) => q.key === key)!;
    return dropThing(pieces, piece, x - piece.x, y - piece.y, size, new Set());
  };
  const micro = size.built.appliances.find((a) => a.kind === 'microwave')!;
  const at = (a: typeof micro) => ({
    x: size.order.indexOf(a.area) * size.areaWidth + (a.left + a.width / 2) * size.screen,
    y: size.floorY - (a.bottom + a.height * 0.2) * size.unit,
  });

  it('takes one food in the microwave and dishes in the dishwasher', () => {
    const p = home(thing('a', 'pizza'), thing('b', 'plate'));
    expect(drop(p, 'a', at(micro).x, at(micro).y).on).toBe(`fixture:${micro.id}`);
    expect(drop(p, 'b', at(micro).x, at(micro).y).on).not.toBe(`fixture:${micro.id}`);
    const washer = size.built.appliances.find((a) => a.kind === 'dishwasher')!;
    expect(drop(p, 'b', at(washer).x, at(washer).y - 20).on).toBe(`fixture:${washer.id}`);
  });

  it('hides cleared food and sets food on a pan', () => {
    const p = home(thing('g', 'apples', { bites: 4 }), thing('pan', 'pan'), thing('b', 'bread', { x: 1.6 }));
    const pieces = layoutHome(p.room, [], size, new Set());
    expect(pieces.some((q) => q.key === 'g')).toBe(false);
    const pan = pieces.find((q) => q.key === 'pan')!;
    expect(drop(p, 'b', pan.x, pan.y - pan.height * 0.3).on).toBe('pan');
  });
});

it('says what a thing is right now', () => {
  expect(thingLabel(thing('a', 'pizza', { bites: 1 }))).toBe('Pizza, 2 bites left');
  expect(thingLabel(thing('c', 'milk', { bites: 3, dirty: true }))).toBe('Empty cup');
  expect(thingLabel(thing('b', 'bowl', { dish: 'soup' }))).toBe('Bowl of vegetable soup');
});
