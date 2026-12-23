import { armToward, nextStroll, reachFor, STROLL_RANGE, walkLeg } from '@/utils/limbs';
import { createRng } from '@/utils/seededRandom';

describe('walking legs', () => {
  it('has both feet down on whole steps and legs apart between them', () => {
    expect(walkLeg(3, 1, 1).hip).toBeCloseTo(0);
    expect(walkLeg(3, 1, 1).knee).toBeCloseTo(0);
    expect(walkLeg(0.5, 1, 1).hip).toBeCloseTo(-walkLeg(0.5, -1, 1).hip);
  });

  it('folds the knee of the leg behind, whichever way they go', () => {
    for (const dir of [1, -1]) {
      for (const steps of [0.5, 1.5]) {
        const [a, b] = [walkLeg(steps, -1, dir), walkLeg(steps, 1, dir)];
        // A positive turn moves the foot left: the one behind is the one turned away from where they're going.
        const back = a.hip * dir > 0 ? a : b;
        const front = back === a ? b : a;
        expect(Math.abs(back.knee)).toBeGreaterThan(Math.abs(front.knee));
      }
    }
  });
});

describe('reaching', () => {
  it('points at the food, round the outside of the body', () => {
    expect(armToward(0, 1, 1)).toBeCloseTo(0);
    expect(armToward(1, 0, 1)).toBeCloseTo(-90);
    expect(armToward(-1, 0, -1)).toBeCloseTo(90);
    // Up and a little across: still goes up the outside.
    expect(armToward(-0.1, -1, 1)).toBeLessThan(-180);
  });

  it('only bothers when it is near', () => {
    expect(reachFor(200, 100)).toBe(0);
    expect(reachFor(10, 100)).toBe(1);
  });
});

describe('wandering', () => {
  const base = { x: 500, homeX: 500, left: 0, right: 2000, others: [] as number[], unit: 400 };
  it('stays near where they were put, however long they are left', () => {
    const rng = createRng(4);
    let x = 500;
    for (let i = 0; i < 200; i++) {
      x = nextStroll({ ...base, x }, rng) ?? x;
      expect(Math.abs(x - 500)).toBeLessThanOrEqual(STROLL_RANGE * 400);
    }
    expect(x).not.toBe(500);
  });

  it('never walks into someone or through a wall', () => {
    const rng = createRng(9);
    for (let i = 0; i < 100; i++) {
      const x = nextStroll({ ...base, others: [640] }, rng);
      if (x !== null) expect(x).toBeLessThan(640 - 90);
      const y = nextStroll({ ...base, x: 100, homeX: 100 }, rng);
      if (y !== null) expect(y).toBeGreaterThanOrEqual(88);
    }
    expect(nextStroll({ ...base, others: [450, 550] }, rng)).toBeNull();
  });
});
