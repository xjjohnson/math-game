import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import Svg from 'react-native-svg';

import { eyesOf, face, HEADS } from '@/components/buddyHeads';
import type { Kit } from '@/components/kitchenDrawings';
import { useBlink } from '@/components/Motion';
import type { Mood } from '@/components/PersonFigure';
import { INK, inkWidth } from '@/constants/artStyle';

const BOX = '-4 -6 108 108';

interface Props {
  value: string;
  size: number;
  mood?: Mood;
  asleep?: boolean;
  /** Blinks now and then. */
  alive?: boolean;
}

/** One drawn head, filling a square `size` across. */
export const BuddyHead = memo(function BuddyHead({ value, size, mood = 'smile', asleep = false, alive = false }: Props) {
  const head = HEADS[value];
  const lids = useBlink(alive && !asleep, false, value);
  const blink = useAnimatedStyle(() => ({ transform: [{ scaleY: lids.value }] }));
  if (!head) return null;
  // The same line as a person this head would belong to.
  const o: Kit['o'] = { stroke: INK, strokeWidth: (Math.max(1.5, inkWidth(size * 1.5)) * 108) / size, strokeLinejoin: 'round', strokeLinecap: 'round' };
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox={BOX}>
        {head.base({ o })}
        {face(head, mood, asleep)({ o })}
        {head.nose?.({ o })}
      </Svg>
      {/* The eyes close toward their own middle. */}
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { transformOrigin: ['50%', ((head.eyes.y + 6) / 108) * size, 0] }, blink]}>
        <Svg width={size} height={size} viewBox={BOX}>
          {eyesOf(head, mood, asleep)({ o })}
        </Svg>
      </Animated.View>
    </View>
  );
});
