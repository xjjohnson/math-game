import type { ReactNode } from 'react';
import { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg';

import { BRIGHT, shade, SHINE, SOFT, tint } from '@/constants/artStyle';
import { DISHES, FOODS, type DishId, type Leftover } from '@/utils/kitchen';
import type { Drink } from '@/types';

/**
 * The kitchen's food and dishes, in the same outlined 100 x 100 boxes as DrawnItem. Food that
 * comes on a dish is drawn in two parts, so bites come out of the food and not the plate.
 */

/** What every drawing gets: the outline props, ready to spread. */
export interface Kit {
  /** Outline: INK at the right width for this size. */
  o: { stroke: string; strokeWidth: number; strokeLinejoin: 'round'; strokeLinecap: 'round' };
}
export type Draw = (k: Kit) => ReactNode;

const CRUST = '#E3A857';
const GLASS = '#DCEFFB';
const shine = (cx: number, cy: number, r: number) => <Ellipse cx={cx} cy={cy} rx={r} ry={r * 0.7} fill={SHINE} opacity={0.75} />;

const plate: Draw = ({ o }) => (
  <G>
    <Ellipse cx={50} cy={87} rx={47} ry={10} fill={SOFT.white} {...o} />
    <Ellipse cx={50} cy={85} rx={31} ry={5.5} fill={shade(SOFT.white, 0.08)} />
  </G>
);

const glassBowl: Draw = ({ o }) => (
  <G>
    <Path d="M12,52 Q16,82 42,84 L40,92 L28,96 L72,96 L60,92 L58,84 Q84,82 88,52 Z" fill={GLASS} {...o} />
    <Path d="M22,60 Q26,74 36,78" fill="none" stroke={SHINE} strokeWidth={4} strokeLinecap="round" />
  </G>
);

const jar =
  (level: number): Draw =>
  ({ o }) => (
    <G>
      <Path d="M22,40 Q22,32 30,32 L70,32 Q78,32 78,40 L78,86 Q78,96 68,96 L32,96 Q22,96 22,86 Z" fill={GLASS} {...o} />
      {level > 0 ? <Path d={`M26,${92 - 50 * level} L74,${92 - 50 * level} L74,84 Q74,92 66,92 L34,92 Q26,92 26,84 Z`} fill="#F2A81D" /> : null}
      <Rect x={20} y={20} width={60} height={14} rx={4} fill={BRIGHT.yellow} {...o} />
      <Rect x={34} y={56} width={32} height={20} rx={4} fill={SOFT.white} {...o} />
      <Path d="M42,68 Q46,60 50,68 Q54,60 58,68" fill="none" {...o} />
      {shine(32, 46, 4)}
    </G>
  );

/** What's left when a food is all gone. */
export const LEFTOVERS: Record<Leftover, Draw> = {
  plate,
  glassBowl,
  jar: jar(0),
  crumbs: ({ o }) => (
    <G>
      {[
        [24, 92, 4],
        [36, 94, 6],
        [50, 90, 5],
        [62, 94, 7],
        [76, 92, 4],
      ].map(([x, y, r]) => (
        <Circle key={x} cx={x} cy={y} r={r} fill={CRUST} {...o} strokeWidth={o.strokeWidth * 0.6} />
      ))}
    </G>
  ),
  core: ({ o }) => (
    <G>
      <Path d="M50,34 Q50,24 57,20" fill="none" {...o} />
      <Path d="M34,38 Q50,30 66,38 Q54,54 56,66 Q58,80 68,92 Q50,99 32,92 Q42,80 44,66 Q46,54 34,38 Z" fill={SOFT.cream} {...o} />
      <Path d="M34,38 Q50,30 66,38 Q60,45 50,44 Q40,45 34,38 Z" fill={BRIGHT.red} {...o} />
      <Ellipse cx={50} cy={66} rx={2.5} ry={4.5} fill="#5B3A26" />
    </G>
  ),
  bone: ({ o }) => (
    <G transform="rotate(-20 50 84)">
      <Path d="M24,78 Q14,72 14,82 Q8,90 18,92 Q24,96 28,90 L72,90 Q76,96 82,92 Q92,90 86,82 Q86,72 76,78 Z" fill={SOFT.white} {...o} />
    </G>
  ),
  cob: ({ o }) => (
    <G transform="rotate(-12 50 84)">
      <Rect x={14} y={76} width={70} height={18} rx={9} fill={SOFT.butter} {...o} />
      {[26, 38, 50, 62, 74].map((x) => (
        <Line key={x} x1={x} y1={80} x2={x} y2={90} stroke={shade(SOFT.butter, 0.25)} strokeWidth={2.5} />
      ))}
    </G>
  ),
  carton: ({ o }) => (
    <G>
      <Path d="M24,66 L40,58 L50,64 L62,57 L76,66 L72,78 L78,96 L24,96 L29,80 Z" fill={BRIGHT.orange} {...o} />
      <Path d="M34,76 L64,72 M38,88 L66,84" fill="none" {...o} strokeWidth={o.strokeWidth * 0.7} />
      <Path d="M58,58 L66,44 L78,42" fill="none" stroke={SOFT.white} strokeWidth={5} strokeLinecap="round" />
    </G>
  ),
  stick: ({ o }) => <Rect x={16} y={87} width={68} height={8} rx={4} fill={SOFT.white} transform="rotate(-6 50 91)" {...o} />,
  wrapper: ({ o }) => (
    <Path d="M14,80 L30,86 Q40,74 52,84 Q62,74 70,86 L88,78 L82,96 L68,92 Q50,99 32,92 L18,97 Z" fill={BRIGHT.pink} {...o} />
  ),
};

/** Food served on or in something: the dish, then the food. */
export const SERVED: Record<string, { dish?: Draw; food: Draw }> = {
  pizza: {
    dish: plate,
    food: ({ o }) => (
      <G>
        <Path d="M12,40 Q50,22 88,40 L52,84 Q50,87 48,84 Z" fill="#FFD35C" {...o} />
        <Path d="M8,42 Q50,14 92,42 Q92,50 84,48 Q50,30 16,48 Q8,50 8,42 Z" fill={CRUST} {...o} />
        {[
          [38, 50],
          [62, 50],
          [50, 66],
        ].map(([x, y]) => (
          <Circle key={`${x}${y}`} cx={x} cy={y} r={6.5} fill={BRIGHT.red} {...o} />
        ))}
      </G>
    ),
  },
  cake: {
    dish: plate,
    food: ({ o }) => (
      <G>
        <Rect x={16} y={46} width={68} height={38} rx={6} fill="#F6C9D4" {...o} />
        <Path d="M16,52 Q16,40 26,40 L74,40 Q84,40 84,52 Q80,62 74,54 Q68,64 60,55 Q52,66 44,55 Q36,64 30,54 Q22,62 16,52 Z" fill={SOFT.white} {...o} />
        <Line x1={18} y1={72} x2={82} y2={72} stroke={BRIGHT.pink} strokeWidth={4} />
        {[32, 50, 68].map((x, i) => (
          <G key={x}>
            <Rect x={x - 3} y={24} width={6} height={17} fill={[BRIGHT.blue, BRIGHT.yellow, BRIGHT.green][i]} {...o} />
            <Path d={`M${x},10 Q${x + 6},18 ${x},22 Q${x - 6},18 ${x},10 Z`} fill={BRIGHT.orange} />
          </G>
        ))}
      </G>
    ),
  },
  pie: {
    dish: plate,
    food: ({ o }) => (
      <G>
        <Path d="M10,60 L90,60 L78,86 L22,86 Z" fill={SOFT.stone} {...o} />
        <Path d="M8,60 Q50,22 92,60 Q86,66 80,61 Q74,67 68,61 Q62,67 56,61 Q50,67 44,61 Q38,67 32,61 Q26,67 20,61 Q14,66 8,60 Z" fill={CRUST} {...o} />
        {[36, 50, 64].map((x) => (
          <Path key={x} d={`M${x - 3},52 L${x + 3},44`} fill="none" {...o} />
        ))}
      </G>
    ),
  },
  iceCream: {
    dish: glassBowl,
    food: ({ o }) => (
      <G>
        <Circle cx={32} cy={42} r={18} fill={SOFT.blush} {...o} />
        <Circle cx={68} cy={42} r={18} fill={SOFT.mint} {...o} />
        <Circle cx={50} cy={30} r={19} fill={SOFT.cream} {...o} />
        <Circle cx={50} cy={9} r={6} fill={BRIGHT.red} {...o} />
        {shine(43, 23, 4)}
      </G>
    ),
  },
  corn: {
    food: ({ o }) => (
      <G transform="rotate(20 50 60)">
        <Path d="M50,12 Q72,18 70,56 Q68,88 50,92 Q32,88 30,56 Q28,18 50,12 Z" fill={BRIGHT.yellow} {...o} />
        {[24, 36, 48, 60].map((y) => (
          <Path key={y} d={`M33,${y} Q50,${y + 6} 67,${y}`} fill="none" stroke={shade(BRIGHT.yellow, 0.22)} strokeWidth={2.5} />
        ))}
        {[42, 50, 58].map((x) => (
          <Line key={x} x1={x} y1={18} x2={x} y2={70} stroke={shade(BRIGHT.yellow, 0.22)} strokeWidth={2} />
        ))}
        <Path d="M50,94 Q24,88 22,50 Q38,62 50,94 Q62,62 78,50 Q76,88 50,94 Z" fill={BRIGHT.green} {...o} />
      </G>
    ),
  },
  sweetPotato: {
    food: ({ o }) => (
      <G>
        <Path d="M8,76 Q18,48 52,50 Q84,50 94,70 Q88,94 50,95 Q16,96 8,76 Z" fill="#B5583A" {...o} />
        <Path d="M24,68 Q50,54 78,66 Q72,80 50,80 Q30,80 24,68 Z" fill={BRIGHT.orange} {...o} />
        {shine(42, 66, 4)}
      </G>
    ),
  },
  drumstick: {
    food: ({ o }) => (
      <G>
        <Path d="M56,72 L76,88 Q74,97 82,95 Q86,98 89,92 Q96,88 90,84 Q90,76 82,80 L66,62 Z" fill={SOFT.white} {...o} />
        <Path d="M12,48 Q12,20 42,20 Q74,22 76,52 Q76,72 58,76 Q14,84 12,48 Z" fill="#B8672E" {...o} />
        {shine(32, 36, 7)}
      </G>
    ),
  },
  candy: {
    food: ({ o }) => (
      <G>
        <Path d="M30,66 L8,50 L12,68 L8,88 Z" fill={BRIGHT.pink} {...o} />
        <Path d="M70,66 L92,50 L88,68 L92,88 Z" fill={BRIGHT.pink} {...o} />
        <Circle cx={50} cy={68} r={25} fill={BRIGHT.pink} {...o} />
        <Path d="M38,50 Q46,68 38,87 M58,45 Q68,68 58,91" fill="none" stroke={SOFT.white} strokeWidth={6} strokeLinecap="round" />
        {shine(46, 56, 4)}
      </G>
    ),
  },
  lollipop: {
    dish: ({ o }) => <Rect x={46} y={58} width={8} height={39} rx={3} fill={SOFT.white} {...o} />,
    food: ({ o }) => (
      <G>
        <Circle cx={50} cy={34} r={30} fill={BRIGHT.purple} {...o} />
        <Path d="M50,34 Q58,30 56,40 Q48,48 40,38 Q36,22 52,18 Q70,20 70,38" fill="none" stroke={SOFT.white} strokeWidth={5} strokeLinecap="round" />
      </G>
    ),
  },
};

/** How a cup's drink looks. */
const DRINK_COLOR: Record<Drink, string> = { milk: SOFT.white, cocoa: '#7A4A30', water: '#7CC4F0', tea: '#C98A3C' };

/** A tall glass, filled to `level` (0 to 1). */
export const glass =
  (drink: Drink | null, level: number): Draw =>
  ({ o }) => {
    const top = 94 - 60 * level;
    const inset = ((top - 14) * 8) / 82 + 2;
    return (
      <G>
        <Path d="M28,14 L36,96 L64,96 L72,14 Z" fill={GLASS} {...o} />
        {drink && level > 0 ? (
          <>
            <Path d={`M${28 + inset},${top} L37.5,94 L62.5,94 L${72 - inset},${top} Z`} fill={DRINK_COLOR[drink]} />
            <Line x1={28 + inset} y1={top} x2={72 - inset} y2={top} {...o} strokeWidth={o.strokeWidth * 0.7} />
          </>
        ) : null}
        <Path d="M28,14 L36,96 L64,96 L72,14 Z" fill="none" {...o} />
        <Path d="M38,26 L42,84" fill="none" stroke={SHINE} opacity={0.6} strokeWidth={4} strokeLinecap="round" />
      </G>
    );
  };

/** A red mug; the drink sinks lower in it as it's sipped. */
export const mug =
  (drink: Drink | null, level: number): Draw =>
  ({ o }) => (
    <G>
      <Path d="M72,50 Q92,50 90,66 Q88,80 70,78" fill="none" {...o} strokeWidth={o.strokeWidth * 2.6} />
      <Path d="M72,50 Q92,50 90,66 Q88,80 70,78" fill="none" stroke={BRIGHT.red} strokeWidth={o.strokeWidth * 1.2} strokeLinecap="round" />
      <Rect x={18} y={34} width={56} height={62} rx={10} fill={BRIGHT.red} {...o} />
      <Ellipse cx={46} cy={36} rx={26} ry={8} fill={shade(BRIGHT.red, 0.35)} {...o} />
      {drink && level > 0 ? <Ellipse cx={46} cy={38.5 - 2.5 * level} rx={15 + 9 * level} ry={3 + 3.5 * level} fill={DRINK_COLOR[drink]} /> : null}
      {drink === 'cocoa' && level === 1 ? (
        <>
          <Rect x={34} y={30} width={8} height={7} rx={2} fill={SOFT.white} {...o} />
          <Rect x={48} y={31} width={8} height={7} rx={2} fill={SOFT.white} {...o} />
        </>
      ) : null}
      <Circle cx={46} cy={66} r={9} fill={SOFT.white} opacity={0.85} />
    </G>
  );

export const honeyJar = jar;

/** A juice carton, squeezed flatter with every sip. */
export const carton =
  (level: number): Draw =>
  ({ o }) => (
    <G transform={`translate(0 97) scale(1 ${0.72 + 0.28 * level}) translate(0 -97)`}>
      <Path d="M56,24 L64,6 L78,4" fill="none" {...o} strokeWidth={o.strokeWidth * 2.4} />
      <Path d="M56,24 L64,6 L78,4" fill="none" stroke={SOFT.white} strokeWidth={4} strokeLinecap="round" />
      <Rect x={24} y={24} width={52} height={72} rx={5} fill={BRIGHT.orange} {...o} />
      <Rect x={24} y={24} width={52} height={14} rx={4} fill={tint(BRIGHT.orange, 0.35)} {...o} />
      <Circle cx={50} cy={66} r={15} fill={BRIGHT.yellow} {...o} />
      <Path d="M50,51 Q54,44 62,46" fill="none" stroke={BRIGHT.green} strokeWidth={5} strokeLinecap="round" />
    </G>
  );

/** What each ingredient looks like poking out of the bowl. */
const MIX_COLOR: Record<string, string> = {
  bread: CRUST, apples: BRIGHT.red, pizza: '#FFD35C', cookies: '#C98A4B', cupcake: BRIGHT.pink, cake: '#F6C9D4', honey: '#F2A81D', iceCream: SOFT.mint,
  juice: BRIGHT.orange, pie: CRUST, corn: BRIGHT.yellow, sweetPotato: '#E07B39', drumstick: '#B8672E', candy: BRIGHT.pink, lollipop: BRIGHT.purple, ...DRINK_COLOR,
};

const BOWL_BLUE = '#6FA8DC';

/** The mixing bowl: empty, with foods in it, or with what stirring them made. */
export const mixingBowl =
  ({ mix = [], dish, bites = 0 }: { mix?: string[]; dish?: DishId; bites?: number }): Draw =>
  ({ o }) => {
    const food = dish ? DISHES[dish] : null;
    const heap = 1 - bites / 3;
    return (
      <G>
        <Ellipse cx={50} cy={48} rx={42} ry={11} fill={shade(BOWL_BLUE, 0.3)} {...o} />
        {food ? (
          <>
            <Path d={`M${50 - 36 * (0.55 + 0.45 * heap)},52 Q50,${46 - 38 * heap} ${50 + 36 * (0.55 + 0.45 * heap)},52 Z`} fill={food.color} {...o} />
            {[-20, -9, 3, 14, 23].slice(0, bites ? 5 - bites : 5).map((x, i) => (
              <Circle key={x} cx={50 + x} cy={47 - (14 - Math.abs(x) * 0.4) * heap} r={4.5} fill={food.bits[i % food.bits.length]} {...o} strokeWidth={o.strokeWidth * 0.7} />
            ))}
          </>
        ) : (
          mix.map((id, i) => {
            const x = 50 + (i - (mix.length - 1) / 2) * 15;
            return <Circle key={`${id}-${i}`} cx={x} cy={42 - (i % 2) * 7} r={12} fill={MIX_COLOR[id] ?? CRUST} {...o} />;
          })
        )}
        <Path d="M8,48 Q10,96 38,96 L62,96 Q90,96 92,48 Q84,59 50,59 Q16,59 8,48 Z" fill={BOWL_BLUE} {...o} />
        <Path d="M20,66 Q24,82 36,88" fill="none" stroke={tint(BOWL_BLUE, 0.55)} strokeWidth={5} strokeLinecap="round" />
      </G>
    );
  };

/** Smears and crumbs on something that needs a wash. */
export const mess: Draw = () => (
  <G fill="#8A5A36" opacity={0.8}>
    <Ellipse cx={36} cy={84} rx={8} ry={2.6} />
    <Ellipse cx={60} cy={87} rx={6} ry={2.2} />
    <Circle cx={50} cy={82} r={2.4} />
    <Circle cx={70} cy={83} r={2} />
  </G>
);

/** Everything here as it looks fresh, for the shop, the shelves and DrawnItem. */
export const KITCHEN_DRAWINGS: Record<string, Draw> = {
  ...Object.fromEntries(
    Object.entries(SERVED).map(([id, { dish, food }]): [string, Draw] => [
      id,
      (k) => (
        <G>
          {dish?.(k)}
          {food(k)}
        </G>
      ),
    ]),
  ),
  milk: glass('milk', 1),
  cocoa: mug('cocoa', 1),
  honey: jar(1),
  juice: carton(1),
  bowl: mixingBowl({}),
  plate,
  pan: ({ o }) => (
    <G>
      <Path d="M70,80 L96,68" fill="none" {...o} strokeWidth={o.strokeWidth * 2 + 7} />
      <Path d="M70,80 L96,68" fill="none" stroke="#5B4636" strokeWidth={7} strokeLinecap="round" />
      <Path d="M4,76 Q8,96 24,96 L56,96 Q72,96 76,76 Z" fill="#4A545C" {...o} />
      <Ellipse cx={40} cy={76} rx={36} ry={9} fill="#6B7780" {...o} />
    </G>
  ),
  teapot: ({ o }) => (
    <G>
      <Path d="M76,50 Q98,46 94,66 Q90,82 72,80" fill="none" {...o} strokeWidth={o.strokeWidth * 2 + 6} />
      <Path d="M76,50 Q98,46 94,66 Q90,82 72,80" fill="none" stroke={SOFT.mint} strokeWidth={6} />
      <Path d="M28,76 Q12,72 10,52 L4,44 L18,42 Q20,56 32,58 Z" fill={SOFT.mint} {...o} />
      <Path d="M50,38 Q82,38 82,70 Q82,96 50,96 Q20,96 20,70 Q20,38 50,38 Z" fill={SOFT.mint} {...o} />
      <Path d="M32,42 Q50,26 68,42 Q50,50 32,42 Z" fill={shade(SOFT.mint, 0.12)} {...o} />
      <Circle cx={50} cy={27} r={6} fill={BRIGHT.pink} {...o} />
      {[36, 50, 64].map((x) => (
        <Circle key={x} cx={x} cy={68} r={5} fill={SOFT.white} />
      ))}
    </G>
  ),
};

/** The scalloped edge left by `bites`: everything right of it is eaten. */
export function bitten(bites: number): string {
  const x = bites === 1 ? 66 : 38;
  let d = `M${x},-6`;
  for (let y = -6; y < 110; y += 19) d += ` Q${x - 13},${y + 9.5} ${x},${y + 19}`;
  return `${d} L112,110 L112,-6 Z`;
}

export const leftoverOf = (id: string): Draw | undefined => (FOODS[id] ? LEFTOVERS[FOODS[id].left] : undefined);
