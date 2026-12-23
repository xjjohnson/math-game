import { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming, type SharedValue } from 'react-native-reanimated';

import { Text } from '@/components/AppText';
import { bulbSpots, PoolBucket, Waves } from '@/components/pool/poolDrawings';
import { INK } from '@/constants/artStyle';
import type { PoolPlan } from '@/utils/pool';

/** The moving bits at the pool: splashes, scores, lights, music notes, waves and the tipping bucket. */

export const SPLASH_MS = 850;
const DROPS = [-0.95, -0.62, -0.34, -0.1, 0.14, 0.38, 0.66, 0.98];

function Drop({ t, k, i, r }: { t: SharedValue<number>; k: number; i: number; r: number }) {
  const size = r * (0.17 + (i % 3) * 0.05);
  const look = useAnimatedStyle(() => ({
    opacity: 1 - Math.max(0, t.value - 0.7) / 0.3,
    transform: [{ translateX: k * r * 1.15 * t.value - size / 2 }, { translateY: -4 * r * (1.25 - Math.abs(k) * 0.55) * t.value * (1 - t.value) - size / 2 }],
  }));
  return <Animated.View style={[styles.drop, { width: size, height: size, borderRadius: size / 2 }, look]} />;
}

/** Water flying up where someone lands; `r` is how far it goes. */
export const Splash = memo(function Splash({ x, y, r }: { x: number; y: number; r: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withTiming(1, { duration: SPLASH_MS, easing: Easing.out(Easing.quad) });
  }, [t]);
  const ring = useAnimatedStyle(() => ({ opacity: 1 - t.value, transform: [{ scaleX: 0.3 + t.value }, { scaleY: 0.3 + t.value }] }));
  return (
    <View pointerEvents="none" style={[styles.spot, { left: x, top: y }]}>
      <Animated.View style={[styles.ring, { left: -r, top: -r * 0.28, width: r * 2, height: r * 0.56, borderRadius: r }, ring]} />
      {DROPS.map((k, i) => (
        <Drop key={k} t={t} k={k} i={i} r={r} />
      ))}
    </View>
  );
});

export const SHOUT_MS = 1500;
/** A score or a shout that pops up and floats away. */
export const Shout = memo(function Shout({ x, y, size, text }: { x: number; y: number; size: number; text: string }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withTiming(1, { duration: SHOUT_MS, easing: Easing.linear });
  }, [t]);
  const look = useAnimatedStyle(() => ({ opacity: t.value > 0.75 ? (1 - t.value) * 4 : 1, transform: [{ translateY: -t.value * size }, { scale: Math.min(1, t.value * 7) }, { rotate: '-5deg' }] }));
  return (
    <Animated.View pointerEvents="none" style={[styles.shoutSpot, { left: x - 120, top: y - size }, look]}>
      <Text style={[styles.shout, { fontSize: size * 0.62, lineHeight: size * 0.8 }]}>{text}</Text>
    </Animated.View>
  );
});

/** The string of colored lights. Every other bulb takes turns while the music plays. */
export const PartyLights = memo(function PartyLights({ p, top, on, night }: { p: PoolPlan; top: number; on: boolean; night: boolean }) {
  const t = useSharedValue(1);
  useEffect(() => {
    if (!on) {
      cancelAnimation(t);
      t.value = 0.5;
      return;
    }
    t.value = 0;
    t.value = withRepeat(withSequence(withDelay(330, withTiming(1, { duration: 150 })), withDelay(330, withTiming(0, { duration: 150 }))), -1);
    return () => cancelAnimation(t);
  }, [on, t]);
  const even = useAnimatedStyle(() => ({ opacity: 0.35 + t.value * 0.65 }));
  const odd = useAnimatedStyle(() => ({ opacity: 1 - t.value * 0.65 }));
  const bulbs = bulbSpots(p, top);
  const r = Math.max(5, p.g * 0.07);
  return (
    <View pointerEvents="none" style={[styles.spot, { left: 0, top: 0 }]}>
      {[even, odd].map((look, which) => (
        <Animated.View key={which} style={[styles.spot, { left: 0, top: 0 }, look]}>
          {bulbs.map((b, i) =>
            i % 2 === which ? (
              <View key={i} style={[styles.bulb, { left: b.x - r, top: b.y - 1, width: r * 2, height: r * 2.4, borderRadius: r, backgroundColor: b.color, boxShadow: night ? `0px 0px ${r * 2}px ${b.color}` : undefined }]} />
            ) : null,
          )}
        </Animated.View>
      ))}
    </View>
  );
});

function Note({ x, y, size, delay, text }: { x: number; y: number; size: number; delay: number; text: string }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(delay, withRepeat(withTiming(1, { duration: 2400, easing: Easing.linear }), -1));
    return () => cancelAnimation(t);
  }, [t, delay]);
  const look = useAnimatedStyle(() => ({ opacity: Math.sin(Math.PI * t.value), transform: [{ translateX: Math.sin(t.value * 7) * size * 0.35 }, { translateY: -t.value * size * 3 }] }));
  return (
    <Animated.View pointerEvents="none" style={[styles.spot, { left: x, top: y }, look]}>
      <Text style={{ fontSize: size, lineHeight: size * 1.25, fontWeight: '900', color: INK }}>{text}</Text>
    </Animated.View>
  );
}

/** Notes coming out of the radio. */
export const Notes = memo(function Notes({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <>
      <Note x={x - size} y={y} size={size} delay={0} text="♪" />
      <Note x={x + size * 0.3} y={y} size={size * 0.85} delay={800} text="♫" />
      <Note x={x - size * 0.2} y={y} size={size} delay={1600} text="♪" />
    </>
  );
});

/** Waves going to and fro over the water. */
export const Water = memo(function Water({ p, moving }: { p: PoolPlan; moving: boolean }) {
  const t = useSharedValue(0);
  useEffect(() => {
    if (!moving) return;
    t.value = withRepeat(withSequence(withTiming(1, { duration: 3200, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 3200, easing: Easing.inOut(Easing.sin) })), -1);
    return () => cancelAnimation(t);
  }, [moving, t]);
  const { water, g } = p;
  const shift = g * 0.45;
  const look = useAnimatedStyle(() => ({ transform: [{ translateX: -shift * t.value }] }));
  const width = water.right - water.left;
  const height = water.bottom - water.top;
  return (
    <View pointerEvents="none" style={[styles.water, { left: water.left, top: water.top, width, height, borderRadius: g * 0.24 }]}>
      <Animated.View style={look}>
        <Waves width={width + shift} height={height} g={g} />
      </Animated.View>
    </View>
  );
});

/** How long after tipping the water lands. */
export const POUR_MS = 720;

/** The big bucket over the pool; a new `tips` turns it over. */
export const TippingBucket = memo(function TippingBucket({ p, tips }: { p: PoolPlan; tips: number }) {
  const tilt = useSharedValue(0);
  const fall = useSharedValue(0);
  useEffect(() => {
    if (!tips) return;
    tilt.value = withSequence(withTiming(-14, { duration: 160 }), withTiming(12, { duration: 160 }), withTiming(-128, { duration: 380, easing: Easing.in(Easing.quad) }), withDelay(700, withTiming(0, { duration: 700, easing: Easing.inOut(Easing.quad) })));
    fall.value = 0;
    fall.value = withDelay(480, withSequence(withTiming(1, { duration: POUR_MS - 480, easing: Easing.in(Easing.quad) }), withDelay(420, withTiming(2, { duration: 260 })), withTiming(0, { duration: 0 })));
  }, [tips, tilt, fall]);
  const { bucket, water, g } = p;
  const far = water.top + g * 0.55 - bucket.y;
  const turn = useAnimatedStyle(() => ({ transform: [{ rotate: `${tilt.value}deg` }] }));
  // Comes down from the bucket, then its top end follows.
  const pour = useAnimatedStyle(() => ({
    opacity: fall.value > 0 ? 0.92 : 0,
    transform: [{ translateY: fall.value <= 1 ? (-far * (1 - fall.value)) / 2 : (far * (fall.value - 1)) / 2 }, { scaleY: fall.value <= 1 ? fall.value : 2 - fall.value }],
  }));
  return (
    <View pointerEvents="none" style={[styles.spot, { left: bucket.x, top: bucket.y }]}>
      <Animated.View style={[styles.pour, { left: -bucket.size * 0.75, width: bucket.size * 0.8, height: far, borderRadius: bucket.size * 0.3 }, pour]} />
      <Animated.View style={[styles.spot, { left: -bucket.size / 2, top: -bucket.size * 0.24, transformOrigin: '50% 24%' }, turn]}>
        <PoolBucket size={bucket.size} />
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  spot: { position: 'absolute' },
  drop: { position: 'absolute', backgroundColor: '#E4F8FF', borderWidth: 2, borderColor: '#38AEDD' },
  ring: { position: 'absolute', borderWidth: 4, borderColor: '#FFFFFF', backgroundColor: 'rgba(228,248,255,0.6)' },
  shoutSpot: { position: 'absolute', width: 240, alignItems: 'center' },
  shout: { fontWeight: '900', color: INK, backgroundColor: '#FFE79A', borderWidth: 3, borderColor: INK, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 2, overflow: 'hidden' },
  bulb: { position: 'absolute', borderWidth: 1.5, borderColor: INK },
  water: { position: 'absolute', overflow: 'hidden' },
  pour: { position: 'absolute', top: 0, backgroundColor: '#9BE0F7', borderWidth: 3, borderColor: '#38AEDD' },
});
