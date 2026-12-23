import { memo } from 'react';
import { View } from 'react-native';
import Svg from 'react-native-svg';

import { Text } from '@/components/AppText';
import { outline } from '@/components/DrawnItem';
import type { Draw } from '@/components/kitchenDrawings';
import { HAY, TOWN_DRAWINGS } from '@/components/townDrawings';

/** One drawing in a square box, standing on its bottom edge. Kept as it is while things around it are dragged. */
export const Drawing = memo(function Drawing({ draw, size }: { draw: Draw; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="-3 -3 106 106">
      {draw({ o: outline(size) })}
    </Svg>
  );
});

/** A thing in a town building; anything without a drawing yet shows its emoji. */
export const TownThing = memo(function TownThing({ value, size, hay = false }: { value: string; size: number; hay?: boolean }) {
  const draw = hay && value === '🌾' ? HAY : TOWN_DRAWINGS[value];
  if (draw) return <Drawing draw={draw} size={size} />;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: size * 0.8, lineHeight: size }}>{value}</Text>
    </View>
  );
});
