import { APPLIANCES, BUILT_IN_SEATS, CUPBOARDS, findRoomItem, GADGETS, HOME_AREAS, MONTH_NAMES, ROOM_SPAN, seasonOf, SURFACES } from '@/constants/room';
import { makeProfile } from '@/test/fixtures';
import type { HouseRoom, Profile, RoomThing } from '@/types';
import { dropBuddy, dropThing, fixtureBox, gadgetBox, homeSize, layoutHome, pieceAt, ridersOf, seatLine, shelvesOf, slideTrip, surfaceLine, type Piece } from '@/utils/home';
import { BUDDY_HIPS, PERSON_HIPS } from '@/utils/limbs';
import { BUDDY_KEY, buddiesHome, buyRoomItem, FIXTURE_KEY, placeBuddy, placeThing, setBuddyHome, setPlaced } from '@/utils/room';

const NOVEMBER = 10;
const MARCH = 2;
/** A home with a room of every look, in the order they're written. */
const ALL: HouseRoom[] = HOME_AREAS.map((a) => ({ id: a.id, look: a.id }));
/** A phone held upright. */
const size = homeSize(400, 760, ALL);
/** The spots below were written as shares of all the rooms; spots are now in rooms across the home. */
const ROOMS = ALL.length;

function withThings(things: Omit<RoomThing, 'placed'>[], companion = 'puppy'): Profile {
  const p = makeProfile({ equipped: { ...makeProfile().equipped, companion }, house: ALL });
  return { ...p, room: { ...p.room, things: things.map((t) => ({ ...t, x: t.in ? t.x : t.x * ROOMS, placed: true })) } };
}

function layout(p: Profile, open: string[] = []): Piece[] {
  return layoutHome(p.room, buddiesHome(p), size, new Set(open));
}

const piece = (pieces: Piece[], key: string) => {
  const found = pieces.find((p) => p.key === key);
  if (!found) throw new Error(`no piece ${key}`);
  return found;
};

/** How far to drag a piece so its bottom middle lands on `x`, `y` (pixels). */
const to = (p: Piece, x: number, y: number) => [x - p.x, y - p.y] as const;

describe('home layout', () => {
  it('keeps its shape on a wide tablet instead of stretching sideways', () => {
    const wide = homeSize(1280, 730);
    expect(wide.screen).toBe(Math.round(wide.unit * 1.05));
    expect(wide.screen).toBeLessThan(1280);
    // Still far wider than the screen, so it scrolls.
    expect(wide.areaWidth).toBeGreaterThan(1280);
  });

  it('fills a tall phone screen, with rooms a few screens wide', () => {
    expect(size.height).toBe(760);
    expect(size.screen).toBeGreaterThanOrEqual(400);
    expect(size.areaWidth).toBe(Math.round(size.screen * ROOM_SPAN));
    expect(size.width).toBe(size.areaWidth * HOME_AREAS.length);
    expect(size.unit).toBeLessThanOrEqual(760);
  });

  it('keeps every built-in inside its own room', () => {
    for (const f of [...CUPBOARDS, ...SURFACES, ...APPLIANCES]) {
      expect(f.left).toBeGreaterThanOrEqual(0);
      expect(f.left + f.width).toBeLessThanOrEqual(ROOM_SPAN);
    }
    for (const g of GADGETS) {
      const box = gadgetBox(g, size);
      const area = HOME_AREAS.findIndex((a) => a.id === g.area);
      expect(box.left).toBeGreaterThanOrEqual(area * size.areaWidth);
      expect(box.left + box.width).toBeLessThanOrEqual((area + 1) * size.areaWidth);
      expect(box.top).toBeGreaterThan(0);
    }
  });

  it('keeps cupboards and appliances from overlapping', () => {
    const fixtures = [...CUPBOARDS, ...APPLIANCES];
    for (const a of fixtures) {
      for (const b of fixtures) {
        if (a === b || a.area !== b.area) continue;
        const across = a.left < b.left + b.width && b.left < a.left + a.width;
        const up = a.bottom < b.bottom + b.height && b.bottom < a.bottom + a.height;
        expect(across && up ? `${a.id} overlaps ${b.id}` : 'clear').toBe('clear');
      }
    }
  });

  it('finds the piece under a finger, the one on top first', () => {
    const p = withThings([
      { key: 'table', itemId: 'table', x: 0.05, y: 0.9 },
      { key: 'cup', itemId: 'milk', x: 0.05, y: 0, on: 'table' },
    ]);
    const pieces = layoutHome(p.room, [], size, new Set());
    const cup = pieces.find((q) => q.key === 'cup')!;
    expect(pieceAt(pieces, cup.x, cup.y - 2)?.key).toBe('cup');
    expect(pieceAt(pieces, 1, 1)).toBeNull();
  });

  it('lets a finger get to small food: next to a person, and with a near miss', () => {
    const phone = homeSize(360, 740);
    const p = withThings([{ key: 'cup', itemId: 'milk', x: 0.1, y: 0.8 }]);
    const [cup] = layoutHome(p.room, [], phone, new Set());
    const beside = { ...cup, key: 'dad', buddyId: 'dad', thing: undefined, width: 157, height: 157, x: cup.x + 60, y: cup.y + 10 };
    // The person's box covers the cup, but the person doesn't.
    expect(pieceAt([cup, beside], cup.x, cup.y - 10)?.key).toBe('cup');
    expect(pieceAt([cup, beside], beside.x, beside.y - 60)?.key).toBe('dad');
    expect(pieceAt([cup], cup.x + cup.width / 2 + 5, cup.y - 10)?.key).toBe('cup');
    // Just off the cup on a table, it's still the cup.
    const table = { ...cup, key: 'table', width: 200, height: 90, y: cup.y + 60 };
    expect(pieceAt([table, cup], cup.x + cup.width / 2 + 5, cup.y - 5)?.key).toBe('cup');
    expect(pieceAt([table, cup], cup.x + 80, cup.y + 30)?.key).toBe('table');
  });

  it('keeps things in shut cupboards hidden and shows them where they were put on the shelf', () => {
    const p = withThings([
      { key: 'a', itemId: 'milk', x: 0.2, y: 0, in: 'fridge', shelf: 1 },
      { key: 'b', itemId: 'apples', x: 0.8, y: 0, in: 'fridge', shelf: 1 },
    ]);
    expect(layout(p).some((x) => x.key === 'a')).toBe(false);
    const open = layout(p, ['fridge']);
    const a = piece(open, 'a');
    const b = piece(open, 'b');
    expect(a.stored).toBe(true);
    expect(a.y).toBeCloseTo(b.y);
    expect(b.x).toBeGreaterThan(a.x);
    const { inner, row } = shelvesOf(CUPBOARDS.find((c) => c.id === 'fridge')!, size);
    expect(b.x).toBeGreaterThan(row.left + row.width / 2);
    expect(a.y).toBeLessThanOrEqual(inner.top + inner.height);
    expect(a.y).toBeGreaterThan(inner.top + inner.height / 2);
  });

  it('sets things on tables and seats, and buddies on seats, riding along', () => {
    const p = withThings([
      { key: 'table', itemId: 'table', x: 0.15, y: 0.9 },
      { key: 'pie', itemId: 'pie', x: 0.15, y: 0.5, on: 'table' },
    ]);
    const pieces = layout(p);
    const table = piece(pieces, 'table');
    const pie = piece(pieces, 'pie');
    expect(pie.y).toBeCloseTo(table.y - table.height);
    expect(pie.parent).toBe('table');
    expect([...ridersOf(pieces, 'table')].sort()).toEqual(['pie', 'table']);
    // The pie is drawn after the table.
    expect(pieces.indexOf(pie)).toBeGreaterThan(pieces.indexOf(table));
  });

  it('puts held things at the buddy’s side, smaller than the buddy', () => {
    const p = withThings([{ key: 'ball', itemId: 'ball', x: 0, y: 0, on: `${BUDDY_KEY}puppy` }]);
    const pieces = layout(p);
    const buddy = piece(pieces, `${BUDDY_KEY}puppy`);
    const ball = piece(pieces, 'ball');
    expect(ball.x).toBeGreaterThan(buddy.x);
    expect(ball.height).toBeLessThanOrEqual(buddy.height / 2);
    expect(ball.parent).toBe(`${BUDDY_KEY}puppy`);
  });
});

describe('dropping things', () => {
  it('drops small things into an open cupboard, on the shelf under them', () => {
    const p = withThings([{ key: 'milk', itemId: 'milk', x: 0.5, y: 0.9 }]);
    const pieces = layout(p, ['fridge']);
    const milk = piece(pieces, 'milk');
    const { inner, band } = shelvesOf(CUPBOARDS.find((c) => c.id === 'fridge')!, size);
    const [dx, dy] = to(milk, inner.left + inner.width / 2, inner.top + band * 2 - 4);
    const kept = dropThing(pieces, milk, dx, dy, size, new Set(['fridge']));
    expect(kept).toMatchObject({ in: 'fridge', shelf: 1 });
    expect(kept.x).toBeCloseTo((inner.left + inner.width / 2 - shelvesOf(CUPBOARDS.find((c) => c.id === 'fridge')!, size).row.left) / shelvesOf(CUPBOARDS.find((c) => c.id === 'fridge')!, size).row.width);
    // A shut fridge takes nothing.
    expect(dropThing(pieces, milk, dx, dy, size, new Set()).in).toBeUndefined();
  });

  it('gives small things to a buddy to hold, but not furniture', () => {
    const p = withThings([
      { key: 'teddy', itemId: 'teddy', x: 0.05, y: 0.9 },
      { key: 'table', itemId: 'table', x: 0.05, y: 0.9 },
    ]);
    const pieces = layout(p);
    const buddy = piece(pieces, `${BUDDY_KEY}puppy`);
    const teddy = piece(pieces, 'teddy');
    const [dx, dy] = to(teddy, buddy.x, buddy.y - buddy.height * 0.2);
    expect(dropThing(pieces, teddy, dx, dy, size, new Set()).on).toBe(`${BUDDY_KEY}puppy`);
    const table = piece(pieces, 'table');
    const [tx, ty] = to(table, buddy.x, buddy.y - buddy.height * 0.2);
    expect(dropThing(pieces, table, tx, ty, size, new Set()).on).toBeUndefined();
  });

  it('sets things on a table top and on the kitchen counter', () => {
    const p = withThings([
      { key: 'table', itemId: 'table', x: 0.28, y: 0.95 },
      { key: 'cake', itemId: 'cake', x: 0.3, y: 0.9 },
    ]);
    const pieces = layout(p);
    const table = piece(pieces, 'table');
    const cake = piece(pieces, 'cake');
    const [dx, dy] = to(cake, table.x, table.y - table.height - 5);
    expect(dropThing(pieces, cake, dx, dy, size, new Set())).toMatchObject({ on: 'table' });

    const counter = surfaceLine(SURFACES.find((s) => s.id === 'counter')!, size);
    const [cx, cy] = to(cake, (counter.left + counter.right) / 2, counter.y + 10);
    const onCounter = dropThing(pieces, cake, cx, cy, size, new Set());
    expect(onCounter.on).toBe(`${FIXTURE_KEY}counter`);
    expect(onCounter.y * size.height).toBeCloseTo(counter.y);
  });

  it('sits a buddy on a couch, and leaves it standing on the open floor', () => {
    const p = withThings([{ key: 'couch', itemId: 'couch', x: 0.2, y: 0.95 }]);
    const pieces = layout(p);
    const couch = piece(pieces, 'couch');
    const buddy = piece(pieces, `${BUDDY_KEY}puppy`);
    const [dx, dy] = to(buddy, couch.x, couch.y - couch.height * 0.4);
    expect(dropBuddy(pieces, buddy, dx, dy, size).on).toBe('couch');
    const [fx, fy] = to(buddy, couch.x + size.areaWidth * 0.5, couch.y);
    expect(dropBuddy(pieces, buddy, fx, fy, size).on).toBeUndefined();
  });

  it('drops a buddy let go over the wall down onto the floor, and keeps one let go on the floor', () => {
    const pieces = layout(withThings([]));
    const buddy = piece(pieces, `${BUDDY_KEY}puppy`);
    const x = buddy.x + size.areaWidth * 0.3;
    const [ax, ay] = to(buddy, x, size.floorY - size.unit * 0.8);
    const fell = dropBuddy(pieces, buddy, ax, ay, size);
    expect(fell.on).toBeUndefined();
    expect(fell.y * size.height).toBeGreaterThan(size.floorY);
    expect(fell.x * size.areaWidth).toBeCloseTo(x);
    const low = size.floorY + (size.height - size.floorY) * 0.6;
    const [fx, fy] = to(buddy, x, low);
    expect(dropBuddy(pieces, buddy, fx, fy, size).y * size.height).toBeCloseTo(low);
  });

  it('puts a buddy in the bathtub, behind its front, and on the toilet', () => {
    const p = withThings([]);
    const pieces = layout(p);
    const buddy = piece(pieces, `${BUDDY_KEY}puppy`);
    for (const seat of BUILT_IN_SEATS) {
      const line = seatLine(seat, size);
      const [dx, dy] = to(buddy, (line.left + line.right) / 2, line.rimY - size.unit * 0.1);
      const place = dropBuddy(pieces, buddy, dx, dy, size);
      expect(place.on).toBe(FIXTURE_KEY + seat.id);
      const sitting = piece(layout(placeBuddy(p, 'puppy', place)), `${BUDDY_KEY}puppy`);
      // On a swing their bottom is on the seat, so their feet hang below it.
      expect(sitting.y).toBeCloseTo(line.y + (seat.pivot === undefined ? 0 : sitting.height * BUDDY_HIPS));
      expect(sitting.builtIn).toBe(seat.id);
      expect(sitting.sunk ?? 0).toBeCloseTo(line.y - line.rimY);
    }
    expect(BUILT_IN_SEATS.find((s) => s.id === 'inTub')?.rim).toBeGreaterThan(0);
  });
});

describe('the backyard and the bought rooms', () => {
  const seat = (id: string) => BUILT_IN_SEATS.find((s) => s.id === id)!;
  const yard = HOME_AREAS.findIndex((a) => a.id === 'backyard');

  it('gives every bought room built-in things to play with', () => {
    for (const area of HOME_AREAS.filter((a) => !['living', 'kitchen', 'bedroom', 'bathroom', 'playroom'].includes(a.id))) {
      expect(APPLIANCES.some((a) => a.area === area.id)).toBe(true);
    }
    expect(APPLIANCES.map((a) => a.kind)).toEqual(expect.arrayContaining(['treeHouse', 'swingSet', 'playScape', 'trampoline']));
  });

  it('draws buddies in the tree house small enough to look out of its window', () => {
    const p = withThings([]);
    const line = seatLine(seat('inTreeHouse'), size);
    const buddy = piece(layout(p), `${BUDDY_KEY}puppy`);
    const [dx, dy] = to(buddy, (line.left + line.right) / 2, size.floorY - 4);
    const place = dropBuddy(layout(p), buddy, dx, dy, size);
    expect(place.on).toBe(FIXTURE_KEY + 'inTreeHouse');
    const up = piece(layout(placeBuddy(p, 'puppy', place)), `${BUDDY_KEY}puppy`);
    expect(up.height).toBeCloseTo(buddy.height * 0.55);
    // Its head stays under the tree house roof.
    const tree = fixtureBox(APPLIANCES.find((a) => a.id === 'treeHouse')!, size);
    expect(up.y - up.height).toBeGreaterThan(tree.top);
  });

  it('lets only one buddy on each swing', () => {
    const p = withThings([]);
    const pieces = layout(p);
    const buddy = piece(pieces, `${BUDDY_KEY}puppy`);
    const line = seatLine(seat('onSwing1'), size);
    const other: Piece = { ...buddy, key: `${BUDDY_KEY}kitty`, buddyId: 'kitty', builtIn: 'onSwing1', x: (line.left + line.right) / 2, y: line.y };
    const [dx, dy] = to(buddy, (line.left + line.right) / 2, line.y);
    expect(dropBuddy(pieces, buddy, dx, dy, size).on).toBe(FIXTURE_KEY + 'onSwing1');
    expect(dropBuddy([...pieces, other], buddy, dx, dy, size).on).not.toBe(FIXTURE_KEY + 'onSwing1');
  });

  it('picks the top or bottom bunk by how high the buddy is dropped', () => {
    const p = withThings([]);
    const pieces = layout(p);
    const buddy = piece(pieces, `${BUDDY_KEY}puppy`);
    const top = seatLine(seat('bunkTop'), size);
    const bottom = seatLine(seat('bunkBottom'), size);
    const mid = (top.left + top.right) / 2;
    expect(dropBuddy(pieces, buddy, ...to(buddy, mid, top.rimY - 10), size).on).toBe(FIXTURE_KEY + 'bunkTop');
    expect(dropBuddy(pieces, buddy, ...to(buddy, mid, bottom.rimY), size).on).toBe(FIXTURE_KEY + 'bunkBottom');
  });

  it('slides from the fort down to the grass, still in the backyard', () => {
    const trip = slideTrip(size);
    const fort = seatLine(seat('onFort'), size);
    expect(trip.top.y).toBeCloseTo(fort.y);
    expect(trip.foot.y).toBe(size.floorY);
    expect(trip.foot.x).toBeGreaterThan(trip.top.x);
    expect(trip.off.y).toBeGreaterThan(size.floorY);
    expect(trip.off.x).toBeLessThan((yard + 1) * size.areaWidth);
  });
});

describe('placing in the home', () => {
  it('moves what rests on a table with it', () => {
    const p = withThings([
      { key: 'table', itemId: 'table', x: 0.1, y: 0.9 },
      { key: 'pie', itemId: 'pie', x: 0.1, y: 0.7, on: 'table' },
    ]);
    const moved = placeThing(p, 'table', { x: 0.3, y: 0.9 });
    expect(moved.room.things.find((t) => t.key === 'pie')).toMatchObject({ on: 'table' });
    expect(moved.room.things.find((t) => t.key === 'pie')?.x).toBeCloseTo(0.3);
  });

  it('lets a buddy hold one thing at a time', () => {
    const p = withThings([
      { key: 'ball', itemId: 'ball', x: 0.1, y: 0.9 },
      { key: 'duck', itemId: 'duck', x: 0.1, y: 0.9 },
    ]);
    const one = placeThing(p, 'ball', { x: 0.1, y: 0.8, on: `${BUDDY_KEY}puppy` });
    const two = placeThing(one, 'duck', { x: 0.1, y: 0.8, on: `${BUDDY_KEY}puppy` });
    expect(two.room.things.find((t) => t.key === 'ball')?.on).toBeUndefined();
    expect(two.room.things.find((t) => t.key === 'duck')?.on).toBe(`${BUDDY_KEY}puppy`);
  });

  it('puts what a person holds into their hand, in front of them', () => {
    const p = withThings([{ key: 'leg', itemId: 'ball', x: 0.1, y: 0.9, on: `${BUDDY_KEY}puppy` }]);
    const [buddy] = layoutHome(p.room, [{ id: 'puppy', spot: { x: 0.5, y: 0.9 }, personHeight: 1 }], size, new Set()).filter((q) => q.buddyId);
    const held = layoutHome(p.room, [{ id: 'puppy', spot: { x: 0.5, y: 0.9 }, personHeight: 1 }], size, new Set()).find((q) => q.key === 'leg')!;
    expect(held.x).toBeGreaterThan(buddy.x);
    expect(held.x).toBeLessThan(buddy.x + buddy.width / 2);
    expect(held.y).toBeLessThan(buddy.y);
    expect(held.y).toBeGreaterThan(buddy.y - buddy.height * 0.6);
    expect(held.height).toBeLessThanOrEqual(buddy.height * 0.33);
    expect(held.depth).toBeGreaterThan(buddy.depth);
  });

  it('keeps things in cupboards, and takes them out loose', () => {
    const p = withThings([{ key: 'milk', itemId: 'milk', x: 0.5, y: 0.9 }]);
    const kept = placeThing(p, 'milk', { x: 0.6, y: 0, in: 'fridge', shelf: 1 });
    expect(kept.room.things[0].x).toBe(0.6);
    expect(kept.room.things[0]).toMatchObject({ in: 'fridge', shelf: 1, y: 0.9 });
    const out = placeThing(kept, 'milk', { x: 0.4, y: 0.92 });
    expect(out.room.things[0].in).toBeUndefined();
    expect(out.room.things[0].shelf).toBeUndefined();
  });

  it('drops riders when a seat goes in the toy box or a buddy naps', () => {
    let p = withThings([
      { key: 'couch', itemId: 'couch', x: 0.2, y: 0.95 },
      { key: 'teddy', itemId: 'teddy', x: 0.2, y: 0.8, on: 'couch' },
    ]);
    p = setBuddyHome(p, 'kitty', true);
    p = placeBuddy(p, 'kitty', { x: 0.2, y: 0.8, on: 'couch' });
    p = placeThing(p, 'teddy', { x: 0.2, y: 0.8, on: `${BUDDY_KEY}kitty` });
    expect(p.room.buddies.kitty.on).toBe('couch');
    const away = setPlaced(p, 'couch', false);
    expect(away.room.buddies.kitty.on).toBeUndefined();
    expect(away.room.buddies.kitty.y).toBe(0.95);
    const napped = setBuddyHome(p, 'kitty', false);
    expect(napped.room.things.find((t) => t.key === 'teddy')?.on).toBeUndefined();
  });

  it('moving a buddy on a seat off it stands it up', () => {
    let p = withThings([{ key: 'chair', itemId: 'chair', x: 0.2, y: 0.95 }]);
    p = placeBuddy(p, 'puppy', { x: 0.2, y: 0.8, on: 'chair' });
    expect(p.room.buddies.puppy.on).toBe('chair');
    p = placeBuddy(p, 'puppy', { x: 0.25, y: 0.9 });
    expect(p.room.buddies.puppy).toEqual({ x: 0.25, y: 0.9 });
  });
});

describe('Thanksgiving', () => {
  it('sells Thanksgiving things in November only', () => {
    expect(seasonOf(NOVEMBER)).toBe('thanksgiving');
    expect(seasonOf(9)).toBe('halloween');
    expect(seasonOf(MARCH)).toBeNull();
    expect(MONTH_NAMES[findRoomItem('turkey')!.month!]).toBe('November');
    expect(buyRoomItem(makeProfile({ coins: 50 }), 'turkey', 'k', 0, MARCH)).toEqual({ ok: false, reason: 'season' });
    expect(buyRoomItem(makeProfile({ coins: 50 }), 'turkey', 'k', 0, NOVEMBER).ok).toBe(true);
  });
});

describe('sitting and lying down', () => {
  const at = (things: Omit<RoomThing, 'placed'>[], who: { id: string; on: string; personHeight?: number }[]) =>
    layoutHome({ ...withThings(things).room, buddies: {} }, who.map((b) => ({ id: b.id, personHeight: b.personHeight, spot: { x: things[0].x * ROOMS, y: 0.8, on: b.on } })), size, new Set());

  it('puts hips on the seat with legs in front, above the floor', () => {
    const pieces = at([{ key: 'c', itemId: 'couch', x: 0.02, y: 0.9 }], [{ id: 'dad', on: 'c', personHeight: 1 }]);
    const couch = piece(pieces, 'c');
    const dad = piece(pieces, `${BUDDY_KEY}dad`);
    expect(dad.pose).toBe('sit');
    expect(dad.y - dad.height * PERSON_HIPS).toBeCloseTo(couch.y - couch.height * 0.45);
    expect(dad.y).toBeLessThan(couch.y);
  });

  it('lies the first one down and lets the next sit on the edge', () => {
    const pieces = at([{ key: 'b', itemId: 'bed', x: 0.02, y: 0.9 }], [{ id: 'mom', on: 'b', personHeight: 1 }, { id: 'kid', on: 'b', personHeight: 0.8 }]);
    expect(piece(pieces, `${BUDDY_KEY}mom`).pose).toBe('lie');
    expect(piece(pieces, `${BUDDY_KEY}kid`).pose).toBe('sit');
  });
});
