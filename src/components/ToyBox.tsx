import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { NewDot } from '@/components/Chrome';
import { BRIGHT, INK, shade, SOFT } from '@/constants/artStyle';

const WOOD = '#D9935A';

/** The one button in the buddy home: a toy box that opens the drawers (care, clothes, shop, toys, buddies, paint). */
export function ToyBox({ dot, onPress }: { /** The buddy hasn't had any love today. */ dot: boolean; onPress: () => void }) {
  const o = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel="Open the toy box"
      style={({ pressed }) => [styles.box, pressed && styles.pressed]}
    >
      <Svg width={76} height={76} viewBox="0 0 100 100">
        <G>
          <Path d="M10,46 L18,14 L82,14 L90,46 Z" fill={shade(WOOD, 0.25)} {...o} />
          <Circle cx={34} cy={40} r={15} fill={BRIGHT.red} {...o} />
          <Path d="M22,36 Q34,44 46,34" fill="none" stroke={SOFT.white} strokeWidth={5} />
          <Rect x={52} y={22} width={24} height={24} rx={3} fill={BRIGHT.yellow} transform="rotate(12 64 34)" {...o} />
          <Rect x={6} y={46} width={88} height={48} rx={6} fill={WOOD} {...o} />
          <Path d="M6,62 L94,62" {...o} strokeWidth={3} />
          <Path d="M50,86 Q34,76 38,68 Q44,62 50,70 Q56,62 62,68 Q66,76 50,86 Z" fill={BRIGHT.pink} {...o} strokeWidth={3} />
        </G>
      </Svg>
      {dot ? (
        <View style={styles.dot}>
          <NewDot />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: { width: 76, height: 76 },
  dot: { position: 'absolute', right: 6, top: 6 },
  pressed: { transform: [{ scale: 0.92 }] },
});
