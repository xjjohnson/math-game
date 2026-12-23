import { boardTrip, cuesOf, floatNear, goingOn, goTo, inWater, planPool, settle, slideTrip, TRICKS, tripAt, tripMs, type Leg } from '@/utils/pool';

const screens: [string, number, number, number][] = [
  ['small phone', 360, 610, 62],
  ['phone on its side', 740, 350, 10],
  ['tablet', 1280, 660, 62],
  ['tablet upright', 800, 1140, 62],
];

describe.each(screens)('the pool on a %s', (_n, sw, h, top) => {
  const p = planPool(sw, h, top);

  it('fits, with room to swim', () => {
    expect(p.w).toBeGreaterThanOrEqual(sw);
    expect(p.hut.top).toBeGreaterThanOrEqual(0);
    expect(p.slide.top.y - p.g).toBeGreaterThan(-p.g * 0.7);
    expect(p.water.bottom - p.water.top).toBeGreaterThan(p.g * 1.1);
    expect(p.board.tip.x).toBeLessThan(p.water.right);
    expect(p.board.top.y).toBeLessThan(p.board.foot.y - p.g * 0.3);
    for (const s of [p.slide.end, p.board.land]) expect(inWater(s, p)).toBe(true);
    for (const s of [p.slide.foot, p.board.foot, p.door]) expect(inWater(s, p)).toBe(false);
  });

  it('knows the slide, the board and the way out', () => {
    expect(goingOn(p.slide.top, p)).toBe('slide');
    expect(goingOn(p.slide.foot, p)).toBe('slide');
    expect(goingOn(p.board.top, p)).toBe('board');
    expect(goingOn(p.board.foot, p)).toBe('board');
    expect(goingOn({ x: p.door.x, y: p.fence }, p)).toBe('out');
    expect(goingOn(p.door, p)).toBeNull();
    expect(goingOn({ x: p.w * 0.4, y: p.water.bottom - 20 }, p)).toBeNull();
  });

  it('ends every trip in the water, upright', () => {
    for (const from of [p.door, p.board.foot, { x: p.w * 0.3, y: p.water.bottom - 10 }]) {
      const wet = inWater(from, p);
      for (const legs of [slideTrip(from, wet, p), ...TRICKS.map((t) => boardTrip(from, wet, t, p))]) {
        const end = tripAt(from, legs, tripMs(legs));
        expect(inWater(end, p)).toBe(true);
        expect(end.turn).toBe(0);
        expect(tripMs(legs)).toBeLessThan(14000);
        expect(cuesOf(legs).some((c) => c.cue === 'splash' || c.cue === 'bigSplash')).toBe(true);
      }
    }
  });

  it('never jumps from one place to another on the way', () => {
    for (const legs of [slideTrip(p.door, false, p), boardTrip(p.door, false, 'twoFlips', p)]) {
      let last = tripAt(p.door, legs, 0);
      for (let t = 10; t <= tripMs(legs); t += 10) {
        const now = tripAt(p.door, legs, t);
        expect(Math.hypot(now.x - last.x, now.y - last.y)).toBeLessThan(p.g * 0.12);
        last = now;
      }
    }
  });

  it('hops in over the edge and climbs back out', () => {
    const swimTo = { x: p.w * 0.4, y: p.water.bottom - p.g * 0.3 };
    const into = goTo(p.door, false, swimTo, p);
    expect(into.wet).toBe(true);
    expect(cuesOf(into.legs).map((c) => c.cue)).toEqual(['splash']);
    const out = goTo(swimTo, true, p.lounge, p);
    expect(out.wet).toBe(false);
    expect(cuesOf(out.legs).map((c) => c.cue)).toEqual(['climbOut']);
    expect(goTo(p.door, false, p.lounge, p).legs).toHaveLength(1);
  });

  it('keeps everyone on the deck or in the water', () => {
    for (const x of [-50, p.w * 0.5, p.w + 50])
      for (const y of [0, p.water.top, p.h + 50]) {
        const { spot, wet } = settle({ x, y }, p);
        expect(spot.x).toBeGreaterThan(0);
        expect(spot.x).toBeLessThan(p.w);
        expect(spot.y).toBeLessThanOrEqual(p.water.bottom);
        expect(inWater(spot, p)).toBe(wet);
      }
  });
});

it('climbs into the nearest free float', () => {
  const floats = [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 40, y: 0 }];
  expect(floatNear({ x: 10, y: 0 }, floats, [], 100)).toBe('a');
  expect(floatNear({ x: 10, y: 0 }, floats, ['a'], 100)).toBe('b');
  expect(floatNear({ x: 400, y: 0 }, floats, [], 100)).toBeNull();
});

it('goes over an arch and does not lean at the end of a whole turn', () => {
  const legs: Leg[] = [{ to: { x: 100, y: 0 }, ms: 100, hop: 50, turn: -360 }];
  expect(tripAt({ x: 0, y: 0 }, legs, 50)).toEqual({ x: 50, y: -50, turn: -180 });
  expect(tripAt({ x: 0, y: 0 }, legs, 100)).toEqual({ x: 100, y: 0, turn: 0 });
});
