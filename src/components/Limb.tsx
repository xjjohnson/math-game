import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSequence, withTiming, type AnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { StepsContext, useReplay } from '@/components/Motion';
import { INK } from '@/constants/artStyle';
import { useMotion } from '@/hooks/useAccessibility';
import { ARM_POSES, armToward, LEG_POSES, reachFor, walkLeg, type Pose } from '@/utils/limbs';

/** What a finger is carrying about the room, for everyone else to look at. Positions are across the home. */
export interface Focus {
  x: SharedValue<number>;
  y: SharedValue<number>;
  /** 0 to 1: something is being carried. */
  on: SharedValue<number>;
  /** 0 to 1: and it's food. */
  food: SharedValue<number>;
}
/** Shared by everyone in a room, so moving a finger redraws nobody: eyes and arms follow by themselves. */
export const FocusContext = createContext<Focus | null>(null);

/** Where a figure stands (the middle of its feet), so it can tell which way to look. */
export interface Watching {
  x: number;
  y: number;
}

const BEND = { duration: 170, easing: Easing.out(Easing.quad) };

/** Follows a number that changes with a pose, bending there instead of jumping. */
function useBend(to: number): SharedValue<number> {
  const { animate } = useMotion();
  const v = useSharedValue(to);
  useEffect(() => {
    v.value = animate ? withTiming(to, BEND) : to;
  }, [to, animate, v]);
  return v;
}

type Bend = { upper: AnimatedStyle<ViewStyle>; lower: AnimatedStyle<ViewStyle> };

/** A leg that bends for its pose and steps while its figure walks (inside a `Glide`). */
export function useLeg(side: -1 | 1, pose: Pose): Bend {
  const walk = useContext(StepsContext);
  const hip = useBend(LEG_POSES[pose].hip);
  const knee = useBend(LEG_POSES[pose].knee);
  const steps = walk?.steps;
  const dir = walk?.dir;
  const upper = useAnimatedStyle(() => {
    const w = steps && dir ? walkLeg(steps.value, side, dir.value) : { hip: 0, knee: 0 };
    return { transform: [{ rotate: `${-side * hip.value + w.hip}deg` }] };
  });
  const lower = useAnimatedStyle(() => {
    const w = steps && dir ? walkLeg(steps.value, side, dir.value) : { hip: 0, knee: 0 };
    return { transform: [{ rotate: `${-side * knee.value + w.knee}deg` }] };
  });
  return { upper, lower };
}

/**
 * An arm that bends for its pose, swings while walking, waves when `wave` changes, and reaches
 * for food carried near. `shoulder` is from the middle of the figure's feet; `reach` is how close
 * the food has to come.
 */
export function useArm(
  side: -1 | 1,
  pose: Pose,
  wave: number | undefined,
  watching: Watching | undefined,
  shoulder: { x: number; y: number },
  reach: number,
): Bend {
  const { animate } = useMotion();
  const walk = useContext(StepsContext);
  const focus = useContext(FocusContext);
  const out = useBend(ARM_POSES[pose].shoulder);
  const fold = useBend(ARM_POSES[pose].elbow);
  const up = useSharedValue(0);
  const flap = useSharedValue(0);

  useReplay(wave, () => {
    if (!animate) return;
    const tick = { duration: 160, easing: Easing.inOut(Easing.sin) };
    up.value = withSequence(
      withTiming(1, { duration: 240, easing: Easing.out(Easing.quad) }),
      withTiming(1, { duration: 640 }),
      withTiming(0, { duration: 260, easing: Easing.in(Easing.quad) }),
    );
    flap.value = withSequence(withTiming(10, { duration: 240 }), withTiming(48, tick), withTiming(0, tick), withTiming(48, tick), withTiming(0, tick), withTiming(0, { duration: 260 }));
  });

  const steps = walk?.steps;
  const live = watching && focus && pose !== 'lie' && pose !== 'hang' ? focus : null;
  const fx = live?.x;
  const fy = live?.y;
  const on = live?.on;
  const food = live?.food;
  const sx = (watching?.x ?? 0) + shoulder.x;
  const sy = (watching?.y ?? 0) + shoulder.y;

  /** How far it is into a reach, and the turn that points at the food. */
  const reaching = () => {
    'worklet';
    if (!fx || !fy || !on || !food || food.value === 0 || on.value === 0) return { by: 0, turn: 0 };
    const vx = fx.value - sx;
    const vy = fy.value - sy;
    // Food well over on the other side is for the other arm.
    if (side * vx < -reach * 0.25) return { by: 0, turn: 0 };
    return { by: reachFor(Math.hypot(vx, vy), reach) * food.value * on.value, turn: armToward(vx, vy, side) };
  };

  const upper = useAnimatedStyle(() => {
    const swing = steps ? Math.sin(steps.value * Math.PI) * -side * 14 : 0;
    const rest = -side * (out.value + (118 - out.value) * up.value) + swing;
    const r = reaching();
    return { transform: [{ rotate: `${rest + (r.turn - rest) * r.by}deg` }] };
  });
  const lower = useAnimatedStyle(() => {
    const rest = -side * (fold.value * (1 - up.value) + flap.value * up.value);
    return { transform: [{ rotate: `${rest * (1 - reaching().by)}deg` }] };
  });
  return { upper, lower };
}

/** Eyes (or a whole head) turning a little toward what's being carried. `far` is how much, in points. */
export function useLook(watching: Watching | undefined, eyeUp: number, far: number, lids?: SharedValue<number>, tilt = 0) {
  const focus = useContext(FocusContext);
  const live = watching ? focus : null;
  const fx = live?.x;
  const fy = live?.y;
  const on = live?.on;
  const ex = watching?.x ?? 0;
  const ey = (watching?.y ?? 0) - eyeUp;
  return useAnimatedStyle(() => {
    let dx = 0;
    let dy = 0;
    if (fx && fy && on && on.value > 0) {
      const vx = fx.value - ex;
      const vy = fy.value - ey;
      const k = (on.value * far) / Math.max(eyeUp * 0.4, Math.hypot(vx, vy));
      dx = vx * k;
      dy = vy * k;
    }
    return {
      transform: [{ translateX: dx }, { translateY: dy * 0.8 }, { rotate: `${far ? (dx / far) * tilt : 0}deg` }, { scaleY: lids ? lids.value : 1 }],
    };
  });
}

/** Clothing over the top part of an arm or leg, down to `to` points from the joint. */
export interface Cover {
  color: string;
  to: number;
}

interface LimbProps {
  /** The shoulder or hip, in the figure. */
  x: number;
  y: number;
  /** Lengths from joint to joint, and how thick it is, outline and all. */
  upper: number;
  lower: number;
  width: number;
  line: number;
  skin: string;
  cover?: Cover | null;
  bend: Bend;
  /** The hand or shoe, drawn from the wrist or ankle. */
  children?: ReactNode;
}

/**
 * An arm or leg in two parts that turn at the shoulder (or hip) and the elbow (or knee). Drawn
 * twice, first a little fatter in ink and then in color on top, so the joint has no line across it.
 */
export function Limb({ x, y, upper, lower, width: w, line, skin, cover, bend, children }: LimbProps) {
  const part = (length: number, inset: number, color: string): ViewStyle => ({
    position: 'absolute',
    left: inset,
    top: -w / 2 + inset,
    width: w - inset * 2,
    height: length + w - inset * 2,
    borderRadius: w / 2,
    backgroundColor: color,
  });
  const cloth = (length: number, to: number): ReactNode => {
    // Past the joint, the whole part is cloth (see `fill`); before it, a sleeve or shorts with a hem.
    if (!cover || to <= 0 || to >= length) return null;
    return (
      <View
        style={{
          position: 'absolute',
          left: line,
          top: -w / 2 + line,
          width: w - line * 2,
          height: to + w / 2 - line,
          borderTopLeftRadius: w / 2,
          borderTopRightRadius: w / 2,
          borderBottomWidth: line,
          borderColor: INK,
          backgroundColor: cover.color,
        }}
      />
    );
  };
  /** Skin, or all cloth: one color with nothing under it, so no edge of skin shows around it. */
  const fill = (length: number, to: number) => (cover && to >= length ? cover.color : skin);
  const over = cover?.to ?? 0;
  const joint: ViewStyle = { position: 'absolute', left: 0, top: upper, width: w, height: lower, transformOrigin: 'top' };
  return (
    <Animated.View style={[{ position: 'absolute', left: x - w / 2, top: y, width: w, height: upper, transformOrigin: 'top' }, bend.upper]}>
      <View style={part(upper, 0, INK)} />
      <Animated.View style={[joint, bend.lower]}>
        <View style={part(lower, 0, INK)} />
      </Animated.View>
      <View style={part(upper, line, fill(upper, over))} />
      {cloth(upper, over)}
      <Animated.View style={[joint, bend.lower]}>
        <View style={part(lower, line, fill(lower, over - upper))} />
        {cloth(lower, over - upper)}
        <View style={[styles.end, { left: w / 2, top: lower }]}>{children}</View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  end: { position: 'absolute', width: 0, height: 0, overflow: 'visible' },
});
