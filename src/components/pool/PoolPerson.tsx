import { memo, useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { Figure } from '@/components/Figure';
import { GroundShadow } from '@/components/GroundShadow';
import { Lively } from '@/components/Motion';
import { NameTag } from '@/components/NameTag';
import { useMotion } from '@/hooks/useAccessibility';
import type { FigureLook } from '@/utils/figures';
import { tripAt, tripMs, type Leg, type Spot } from '@/utils/pool';

/** A way from one place to another; a new `n` sets off on it. */
export interface Trip {
  n: number;
  from: Spot;
  legs: Leg[];
}

interface Props {
  id: string;
  name: string;
  figure: FigureLook;
  size: number;
  trip: Trip;
  /** Where the finger carrying them is. */
  heldX?: number;
  heldY?: number;
  /** In the water: only the top half shows, bobbing. */
  wet: boolean;
  /** Sitting in a float, which makes its own ripples. */
  riding: boolean;
  hops?: number;
  /** How near they are; nearer is drawn on top. */
  z: number;
  /** A friend's name, over their head. Friends can't be dragged from here. */
  tag?: string;
  friend?: boolean;
}

/** How much of someone stays above the water, swimming and sitting in a float. */
export const ABOVE = { swim: 0.6, float: 0.76 };

/** Someone at the pool. The whole trip (up the ladder, down the slide) runs on the drawing thread. */
export const PoolPerson = memo(function PoolPerson({ id, name, figure, size, trip, heldX, heldY, wet, riding, hops, z, tag, friend }: Props) {
  const { animate } = useMotion();
  const held = heldX !== undefined && heldY !== undefined;
  const clock = useSharedValue(0);
  const way = useSharedValue<{ from: Spot; legs: Leg[] }>({ from: trip.from, legs: trip.legs });
  const hx = useSharedValue(0);
  const hy = useSharedValue(0);
  const carried = useSharedValue(false);
  const swing = useSharedValue(0);
  const bob = useSharedValue(0);
  const lastX = useRef(0);

  useEffect(() => {
    const ms = tripMs(trip.legs);
    cancelAnimation(clock);
    way.value = { from: trip.from, legs: trip.legs };
    clock.value = animate ? 0 : ms;
    if (animate) clock.value = withTiming(ms, { duration: ms, easing: Easing.linear });
    // Only a new trip sets off.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trip.n, animate]);

  useEffect(() => {
    carried.value = held;
    if (!held) {
      swing.value = withSpring(0);
      return;
    }
    hx.value = heldX;
    hy.value = heldY;
    const dx = heldX - lastX.current;
    lastX.current = heldX;
    if (animate && Math.abs(dx) > 0.5 && Math.abs(dx) < 80) swing.value = withSequence(withTiming(Math.max(-18, Math.min(18, dx * -1.6)), { duration: 90 }), withSpring(0, { damping: 3.2, stiffness: 70, mass: 0.8 }));
  }, [held, heldX, heldY, animate, carried, hx, hy, swing]);

  useEffect(() => {
    if (!wet || !animate) {
      cancelAnimation(bob);
      bob.value = 0;
      return;
    }
    const half = 850 + (id.length % 4) * 90;
    bob.value = withRepeat(withSequence(withTiming(1, { duration: half, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: half, easing: Easing.inOut(Easing.sin) })), -1);
    return () => cancelAnimation(bob);
  }, [wet, animate, bob, id]);

  const show = wet && !held ? size * (riding ? ABOVE.float : ABOVE.swim) : size;
  const look = useAnimatedStyle(() => {
    const at = carried.value ? { x: hx.value, y: hy.value, turn: swing.value } : tripAt(way.value.from, way.value.legs, clock.value);
    return { transform: [{ translateX: at.x - size / 2 }, { translateY: at.y - show + bob.value * size * 0.035 }, { rotate: `${wet && !carried.value ? 0 : at.turn}deg` }] };
  });
  const body = useMemo(() => <Figure figure={figure} size={size} wave={hops} happy={held || wet} />, [figure, size, hops, held, wet]);

  return (
    <Animated.View style={[styles.spot, { zIndex: z, width: size, height: show, transformOrigin: held ? '50% 0%' : '50% 50%' }, look]} accessible accessibilityLabel={friend ? name : `${name}. Drag to move`}>
      {wet || held ? null : <GroundShadow width={size * 0.42} style={{ left: size * 0.29, bottom: -size * 0.035 }} />}
      {/* The water hides everything below the clip. */}
      <View style={[{ width: size, height: show }, wet && !held && styles.clip]}>
        <Lively height={size} seed={id} breathe={!held} bounce={hops} bounceKind="hop">
          {body}
        </Lively>
      </View>
      {tag ? <NameTag name={tag} size={size} /> : null}
      {wet && !held && !riding ? <View style={[styles.ripple, { left: size * 0.14, width: size * 0.72, height: size * 0.13, bottom: -size * 0.065, borderRadius: size * 0.36 }]} /> : null}
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  spot: { position: 'absolute', left: 0, top: 0 },
  clip: { overflow: 'hidden' },
  ripple: { position: 'absolute', borderWidth: 3, borderColor: '#E4F8FF', backgroundColor: 'rgba(92,200,240,0.75)', zIndex: -1 },
});
