import { TOWN_DRAWINGS } from '@/components/townDrawings';
import { findRoomItem, isSmall, PICTURE_ITEM } from '@/constants/room';
import { homeIdOf, townEmoji } from '@/constants/townItems';
import { makeProfile } from '@/test/fixtures';
import type { Profile, RoomThing } from '@/types';
import { BAG_SIZE, bagThings, borrowThing, canPack, MAX_BORROWED, packThing, returnBorrowed } from '@/utils/backpack';
import { RESULTS } from '@/utils/bakery';
import { restock } from '@/utils/kitchen';
import { PLACE_PROPS } from '@/utils/multiplayer/placeProps';
import { openParcel } from '@/utils/parcels';
import { BUDDY_KEY, setPlaced } from '@/utils/room';
import { createRng } from '@/utils/seededRandom';

const DAY = '2026-12-23';
const NEXT = '2026-12-24';
const thing = (key: string, itemId: string, more: Partial<RoomThing> = {}): RoomThing => ({ key, itemId, placed: true, x: 0.3, y: 0.8, ...more });
const home = (...things: RoomThing[]): Profile => {
  const p = makeProfile();
  return { ...p, room: { ...p.room, things } };
};
const packed = (p: Profile, key: string): Profile => {
  const r = packThing(p, key);
  if (!r.ok) throw new Error(r.reason);
  return r.profile;
};
const borrowed = (p: Profile, emoji: string, key: string, day = DAY): Profile => {
  const r = borrowThing(p, emoji, key, day);
  if (!r.ok) throw new Error(r.reason);
  return r.profile;
};
const get = (p: Profile, key: string) => p.room.things.find((t) => t.key === key);

describe('packing things from home', () => {
  it('takes a thing off the shelf or out of a hand, and keeps it owned', () => {
    const p = packed(home(thing('a', 'teddy', { on: `${BUDDY_KEY}x` }), thing('b', 'ball')), 'a');
    expect(bagThings(p).map((t) => t.key)).toEqual(['a']);
    expect(get(p, 'a')).toMatchObject({ placed: false, packed: true });
    expect(get(p, 'a')?.on).toBeUndefined();
    expect(p.room.things).toHaveLength(2);
  });

  it('takes it out again into the room', () => {
    const p = setPlaced(packed(home(thing('a', 'teddy')), 'a'), 'a', true, 0);
    expect(bagThings(p)).toHaveLength(0);
    expect(get(p, 'a')?.placed).toBe(true);
  });

  it('is for small things, and only so many', () => {
    expect(canPack('couch')).toBe(false);
    expect(canPack(PICTURE_ITEM)).toBe(false);
    expect(packThing(home(thing('a', 'couch')), 'a')).toEqual({ ok: false, reason: 'big' });
    let p = home(...Array.from({ length: BAG_SIZE + 1 }, (_, i) => thing(`t${i}`, 'ball')));
    for (let i = 0; i < BAG_SIZE; i++) p = packed(p, `t${i}`);
    expect(packThing(p, `t${BAG_SIZE}`)).toEqual({ ok: false, reason: 'full' });
    // Dropping something that is in there already changes nothing.
    expect(packThing(p, 't0')).toEqual({ ok: true, profile: p });
  });

  it('keeps finished food in the bag, fresh again', () => {
    const p = restock(packed(home(thing('a', 'apples', { bites: 3 })), 'a'));
    expect(get(p, 'a')).toMatchObject({ packed: true, placed: false });
    expect(get(p, 'a')?.bites).toBeUndefined();
  });
});

describe('borrowing from town', () => {
  it('goes back overnight, wherever it was left, and anything standing on it stays', () => {
    let p = borrowed(borrowed(home(thing('mine', 'teddy')), '🥕', 'c'), '🍯', 'h');
    p = setPlaced(p, 'c', true, 0);
    p = { ...p, room: { ...p.room, things: p.room.things.map((t) => (t.key === 'mine' ? { ...t, on: 'c' } : t)) } };
    expect(returnBorrowed(p, DAY)).toBe(p);
    const after = returnBorrowed(p, NEXT);
    expect(after.room.things.map((t) => t.key)).toEqual(['mine']);
    expect(get(after, 'mine')?.on).toBeUndefined();
    expect(get(after, 'mine')?.placed).toBe(true);
  });

  it('goes back even after it was eaten at home', () => {
    let p = setPlaced(borrowed(home(), '🍯', 'h'), 'h', true, 0);
    p = { ...p, room: { ...p.room, things: p.room.things.map((t) => ({ ...t, bites: 3 })) } };
    expect(returnBorrowed(restock(p), NEXT).room.things).toHaveLength(0);
  });

  it('has a limit, so a house can not fill up with it', () => {
    let p = home();
    for (let i = 0; i < MAX_BORROWED; i++) p = setPlaced(borrowed(p, '🍎', `a${i}`), `a${i}`, true, 0);
    expect(borrowThing(p, '🍎', 'more', DAY)).toEqual({ ok: false, reason: 'home' });
  });

  it('does not cost coins or stand in for something owned', () => {
    const p = { ...borrowed(home(thing('a', 'apples')), '⚽', 't'), parcels: { day: DAY, earned: 1, waiting: 1 } };
    expect(p.coins).toBe(home().coins);
    // A parcel still counts the ball as new.
    const kinds = Array.from({ length: 300 }, (_, i) => openParcel(p, 'g', { x: 0, y: 0 }, 11, createRng(i))).map((r) => (r.ok && r.gift.kind === 'thing' ? r.gift.itemId : ''));
    expect(kinds).toContain('ball');
  });

  it('leaves animals and carts in town', () => {
    for (const e of ['🐕', '🐎', '🦋', '🛒', '🚜']) expect(homeIdOf(e)).toBeNull();
  });

  const loose = Object.values(PLACE_PROPS)
    .flat()
    .filter((p) => !p.says && !p.big && !p.bowl && !p.eggBasket)
    .flatMap((p) => (p.bakeTo ? [p.emoji, p.bakeTo] : [p.emoji]));
  const ANIMALS = ['🦀', '🦆', '🐸', '🐿️', '🐦', '🐕', '🦋', '🐝', '🚜'];
  it.each([...new Set([...loose, ...RESULTS.map((r) => r.emoji)])].filter((e) => !ANIMALS.includes(e)))('%s can come home, small and drawn', (emoji) => {
    const id = homeIdOf(emoji);
    const item = id ? findRoomItem(id) : undefined;
    expect(item && isSmall(item)).toBe(true);
    if (townEmoji(id!)) expect(TOWN_DRAWINGS[emoji]).toBeDefined();
  });
});
