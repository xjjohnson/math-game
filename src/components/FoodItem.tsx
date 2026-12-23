import { View, type ViewStyle } from 'react-native';
import Svg, { Defs, G, Mask, Path, Rect } from 'react-native-svg';

import { DRAWINGS, outline } from '@/components/DrawnItem';
import { bitten, carton, glass, honeyJar, leftoverOf, mess, mixingBowl, mug, SERVED } from '@/components/kitchenDrawings';
import type { RoomThing } from '@/types';
import { BITES, BOWL, CUPS, drinkIn, FOODS, PAN } from '@/utils/kitchen';

/** Whether a thing is drawn by FoodItem: food, cups and dishes, whose look changes as they're used. */
export const isKitchenThing = (id: string): boolean => id in FOODS || id in CUPS || id === BOWL || id === PAN || id === 'plate';

/** Cooked food is a little browner; burnt food is nearly black. */
const HEAT: Record<'cooked' | 'burnt', ViewStyle> = { cooked: { filter: 'brightness(0.84)' }, burnt: { filter: 'brightness(0.3)' } };

/** A food, cup or dish as it is right now: bitten, half drunk, cooked, burnt, mixed or dirty. */
export function FoodItem({ thing, width, height }: { thing: RoomThing; width: number; height: number }) {
  const side = Math.min(width, height);
  const k = { o: outline(side) };
  const { itemId: id, bites = 0 } = thing;
  const left = 1 - bites / BITES;
  const eaten = bites >= BITES;
  const maskId = `bite-${thing.key}`;
  const art = () => {
    if (id === BOWL) return mixingBowl({ mix: thing.mix, dish: thing.dish, bites })(k);
    if (id === 'milk') return glass(drinkIn(thing), left)(k);
    if (id === 'cocoa') return mug(drinkIn(thing), left)(k);
    if (id === 'honey') return honeyJar(left)(k);
    if (id === 'juice' && !eaten) return carton(left)(k);
    if (eaten) return leftoverOf(id)?.(k);
    const food = (SERVED[id]?.food ?? DRAWINGS[id])?.(k);
    return (
      <G>
        {SERVED[id]?.dish?.(k)}
        {bites > 0 && id === 'lollipop' ? (
          // Licked smaller, so it stays on its stick.
          <G transform={`translate(50 62) scale(${1 - bites * 0.27}) translate(-50 -62)`}>{food}</G>
        ) : bites > 0 ? (
          <>
            <Defs>
              <Mask id={maskId} maskUnits="userSpaceOnUse" x={-6} y={-6} width={118} height={116}>
                <Rect x={-6} y={-6} width={118} height={116} fill="#FFFFFF" />
                <Path d={bitten(bites)} fill="#000000" />
              </Mask>
            </Defs>
            <G mask={`url(#${maskId})`}>{food}</G>
          </>
        ) : (
          food
        )}
      </G>
    );
  };
  return (
    <View
      style={[{ width, height, alignItems: 'center', justifyContent: 'flex-end' }, thing.cook && HEAT[thing.cook]]}
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      <Svg width={side} height={side} viewBox="-3 -3 106 106">
        {art()}
        {thing.dirty ? mess(k) : null}
      </Svg>
    </View>
  );
}

/** Puffs over something hot: white steam, or dark smoke from something burnt. */
export function Puffs({ size, burnt = false }: { size: number; burnt?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      {[10, 20, 30].map((x, i) => (
        <Path
          key={x}
          d={`M${x},${36 - i * 2} Q${x - 6},${28 - i * 2} ${x},${20 - i * 2} Q${x + 6},${12 - i * 2} ${x},${5 - i}`}
          fill="none"
          stroke={burnt ? '#5E5A57' : '#FFFFFF'}
          opacity={0.85}
          strokeWidth={burnt ? 6 : 4}
          strokeLinecap="round"
        />
      ))}
    </Svg>
  );
}
