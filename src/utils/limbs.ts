/** Pure numbers behind bending arms and legs, and wandering about, kept here so they can be tested. */

/** How someone holds themselves. `hang` is being carried by a finger. */
export type Pose = 'stand' | 'sit' | 'lie' | 'hang';

/**
 * How a pose bends one side's leg, in degrees: `hip` swings the thigh out to the side and `knee`
 * folds the shin back in. Sitting faces us, so the thigh is drawn short, as if it points at you.
 */
export const LEG_POSES: Record<Pose, { hip: number; knee: number; thigh: number }> = {
  stand: { hip: 0, knee: 0, thigh: 1 },
  sit: { hip: 46, knee: -42, thigh: 0.62 },
  lie: { hip: 0, knee: 0, thigh: 1 },
  hang: { hip: 13, knee: -20, thigh: 1 },
};

/** The same for an arm: how far out from the body, and how far the forearm folds in. */
export const ARM_POSES: Record<Pose, { shoulder: number; elbow: number }> = {
  stand: { shoulder: 14, elbow: -8 },
  sit: { shoulder: 24, elbow: -46 },
  lie: { shoulder: 6, elbow: 0 },
  hang: { shoulder: 40, elbow: -14 },
};

/** Where a person's hips are, up from the feet, as a share of their height. */
export const PERSON_HIPS = 0.29;
/** The same for an animal buddy, which sits on its round bottom. */
export const BUDDY_HIPS = 0.06;

/**
 * One moment of a walk. `steps` counts up by one for each step; whole numbers are both feet down.
 * `side` is -1 for the leg on the left and 1 on the right; `dir` is which way they're going.
 * Returns turns in degrees (positive swings the foot to the left of the screen).
 */
export function walkLeg(steps: number, side: number, dir: number): { hip: number; knee: number } {
  'worklet';
  const swing = Math.sin(steps * Math.PI);
  // Only the leg that's behind folds at the knee, with its foot kicking up at the back.
  const behind = Math.max(0, swing * side * dir);
  return { hip: swing * side * 24, knee: dir * (Math.abs(swing) * 8 + behind * 34) };
}

/**
 * The turn (in degrees) that points an arm from its shoulder at something `vx`, `vy` away, going
 * round the outside of the body: 0 hangs down, and it never swings across in front of the face.
 */
export function armToward(vx: number, vy: number, side: number): number {
  'worklet';
  const turn = (Math.atan2(-vx, vy) * 180) / Math.PI;
  if (side * turn > 60) return turn - side * 360;
  return turn;
}

/** How much an arm reaches (0 to 1) for something `far` away, when `reach` is as far as it bothers to. */
export function reachFor(far: number, reach: number): number {
  'worklet';
  return Math.min(1, Math.max(0, (reach - far) / (reach * 0.35)));
}

export interface StrollFrom {
  /** Where they stand now, and where they were put, across the home. */
  x: number;
  homeX: number;
  /** The room's walls. */
  left: number;
  right: number;
  /** Everyone else standing about. */
  others: number[];
  /** The room's size unit. */
  unit: number;
}

/** How far from where they were put someone wanders, in size units. */
export const STROLL_RANGE = 0.32;
const STROLL_MIN = 0.12;
/** Room to leave beside somebody else, and from the walls. */
const ELBOW_ROOM = 0.26;
const WALL_ROOM = 0.22;

/** Somewhere near to wander to, or null when there's no room. */
export function nextStroll(from: StrollFrom, rng: () => number): number | null {
  const { unit } = from;
  for (let i = 0; i < 6; i++) {
    const x = from.homeX + (rng() * 2 - 1) * STROLL_RANGE * unit;
    if (Math.abs(x - from.x) < STROLL_MIN * unit) continue;
    if (x < from.left + WALL_ROOM * unit || x > from.right - WALL_ROOM * unit) continue;
    // Not into or through anybody.
    const low = Math.min(x, from.x) - ELBOW_ROOM * unit;
    const high = Math.max(x, from.x) + ELBOW_ROOM * unit;
    if (from.others.some((o) => o > low && o < high)) continue;
    return x;
  }
  return null;
}
