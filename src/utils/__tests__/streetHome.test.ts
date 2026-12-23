import { itemsIn } from '@/constants/shop';
import { makeProfile } from '@/test/fixtures';
import { goingTo, onStreet, planStreet, streetBuddies, usesSimpleHome } from '@/utils/streetHome';

describe('which first screen', () => {
  it('is the street up to 5th grade and the simple one after, until it is picked', () => {
    expect(usesSimpleHome({ grade: 0 })).toBe(false);
    expect(usesSimpleHome({ grade: 5 })).toBe(false);
    expect(usesSimpleHome({ grade: 6 })).toBe(true);
    expect(usesSimpleHome({ grade: 6, simpleHome: false })).toBe(false);
    expect(usesSimpleHome({ grade: 1, simpleHome: true })).toBe(true);
  });
});

describe('who is outside', () => {
  const all = itemsIn('companion').map((i) => i.id);
  it('puts the buddy in use first and limits how many there are', () => {
    const last = all[all.length - 1];
    const p = makeProfile({ unlocks: all, equipped: { ...makeProfile().equipped, companion: last } });
    expect(streetBuddies(p, true)[0]).toBe(last);
    expect(streetBuddies(p, true)).toHaveLength(4);
    expect(streetBuddies(p, false)).toHaveLength(3);
  });
  it('is just the player before the first buddy', () => {
    expect(streetBuddies(makeProfile({ unlocks: [] }), true)).toEqual([]);
  });
});

describe.each([
  ['small phone', 320, 520, 150, 4],
  ['phone', 390, 770, 136, 4],
  ['phone on its side', 844, 320, 80, 4],
  ['tablet', 1280, 726, 80, 5],
  ['tablet upright', 800, 1200, 136, 5],
  ['new player', 390, 770, 136, 1],
])('the street on a %s', (_name, w, h, buttons, people) => {
  const plan = planStreet(w, h, buttons, people);
  it('keeps everyone on the grass, apart, and clear of the car', () => {
    expect(plan.width).toBeGreaterThanOrEqual(w);
    expect(plan.spots).toHaveLength(people);
    for (const s of plan.spots) {
      expect(onStreet(s, plan)).toEqual(s);
      expect(s.x).toBeLessThan(plan.car.left);
      expect(goingTo(s, plan.grownUp, plan)).toBeNull();
    }
    const xs = plan.spots.map((s) => s.x);
    for (let i = 1; i < xs.length; i++) expect(xs[i] - xs[i - 1]).toBeGreaterThan(plan.grownUp * 0.3);
  });
  it('keeps the house on the screen, with the player on the first one', () => {
    expect(plan.house.top).toBeGreaterThanOrEqual(0);
    expect(plan.house.left + plan.door.width).toBeLessThan(w);
    expect(plan.spots[0].x).toBeLessThan(w);
    expect(plan.road).toBeLessThan(h - buttons);
  });
  it('goes in at the door and off in the car', () => {
    const tall = plan.grownUp;
    const middle = (b: typeof plan.door) => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 + tall / 2 });
    expect(goingTo(middle(plan.door), tall, plan)).toBe('home');
    expect(goingTo(middle(plan.car), tall, plan)).toBe('town');
  });
});

it('shows the house and the car together on a wide tablet', () => {
  expect(planStreet(1280, 726, 80, 5).width).toBe(1280);
});
