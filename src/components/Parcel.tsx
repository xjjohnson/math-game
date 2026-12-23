import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { Text } from '@/components/AppText';
import { outline } from '@/components/DrawnItem';
import { Lively } from '@/components/Motion';
import { PopIn } from '@/components/PopIn';
import { BRIGHT, shade, SOFT, tint } from '@/constants/artStyle';
import { colors, radius, spacing } from '@/constants/theme';
import { useMotion } from '@/hooks/useAccessibility';
import { playSound } from '@/utils/soundEffects';

const CARD = '#D9A066';
/** Ribbon colors, so a stack of parcels looks like different ones. */
const RIBBONS = [BRIGHT.red, BRIGHT.blue, BRIGHT.purple];
/** How long a tapped parcel shakes before it opens. */
const SHAKE_MS = 550;
/** Parcels drawn in the stack; more than this still wait their turn. */
const STACK = 3;

/** One wrapped parcel with a ribbon and a bow. */
export function ParcelBox({ size, ribbon = 0 }: { size: number; ribbon?: number }) {
  const o = outline(size);
  const color = RIBBONS[ribbon % RIBBONS.length];
  return (
    <Svg width={size} height={size} viewBox="-3 -3 106 106">
      <Rect x={8} y={36} width={84} height={61} rx={5} fill={CARD} {...o} />
      <Rect x={4} y={26} width={92} height={18} rx={4} fill={tint(CARD, 0.2)} {...o} />
      <Rect x={42} y={26} width={16} height={71} fill={color} {...o} />
      <Path d="M50,26 Q20,24 24,10 Q34,-2 50,26 Q66,-2 76,10 Q80,24 50,26 Z" fill={color} {...o} />
      <Rect x={16} y={72} width={18} height={14} rx={2} fill={SOFT.white} {...o} strokeWidth={o.strokeWidth * 0.7} />
      <Path d="M20,79 L30,79" stroke={shade(CARD, 0.3)} strokeWidth={3} strokeLinecap="round" />
    </Svg>
  );
}

/** The parcels waiting at the front door. A tap shakes the top one, then `onOpen` unwraps it. */
export function ParcelStack({ count, size, left, bottom, onOpen }: { count: number; size: number; left: number; bottom: number; onOpen: () => void }) {
  const [shakes, setShakes] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(onOpen);
  latest.current = onOpen;
  const { animate } = useMotion();
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const shown = Math.min(STACK, count);
  const step = size * 0.68;
  const height = size + step * (shown - 1);
  const press = () => {
    if (timer.current) return;
    playSound('rustle');
    setShakes((n) => n + 1);
    timer.current = setTimeout(
      () => {
        timer.current = null;
        latest.current();
      },
      animate ? SHAKE_MS : 0,
    );
  };
  return (
    <Pressable
      onPress={press}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={count === 1 ? 'Open the parcel' : `Open a parcel. ${count} waiting`}
      style={{ position: 'absolute', left, top: bottom - height, width: size, height }}
    >
      {Array.from({ length: shown }, (_, i) => {
        const top = i === shown - 1;
        const box = <ParcelBox size={size} ribbon={count - shown + i} />;
        return (
          <View key={i} style={{ position: 'absolute', bottom: step * i, left: top ? 0 : (i % 2 ? 1 : -1) * size * 0.05 }}>
            {top ? (
              <Lively height={size} seed="parcel" breathe bounce={shakes} bounceKind="shake">
                {box}
              </Lively>
            ) : (
              box
            )}
          </View>
        );
      })}
    </Pressable>
  );
}

/** At the end of a round: a parcel has come. `names` are the players who got one, when several shared the device. */
export function ParcelNote({ hasBuddy, names }: { hasBuddy: boolean; names?: string[] }) {
  const words = names
    ? names.length > 1
      ? `Parcels came for ${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}!`
      : `A parcel came for ${names[0]}!`
    : hasBuddy
      ? 'A parcel came! Tap to open it at home.'
      : 'A parcel came! It waits until you have a buddy to open it with.';
  const open = !names && hasBuddy;
  return (
    <PopIn delay={700} damping={9}>
      <Pressable
        onPress={() => router.push('/buddy')}
        disabled={!open}
        accessibilityRole={open ? 'button' : 'text'}
        accessibilityLabel={words}
        style={({ pressed }) => [styles.note, pressed && styles.pressed]}
      >
        <ParcelBox size={64} />
        <Text style={styles.words}>{words}</Text>
      </Pressable>
    </PopIn>
  );
}

const styles = StyleSheet.create({
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 3,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    maxWidth: 420,
  },
  words: { flexShrink: 1, fontSize: 18, fontWeight: '800', color: colors.text },
  pressed: { transform: [{ scale: 0.97 }] },
});
