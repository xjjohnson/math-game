import { memo, type ReactNode } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { BRIGHT, INK, shade, SOFT, tint } from '@/constants/artStyle';
import { CAR_PAINTS, type CarShape } from '@/constants/cars';
import { DOOR_BOX, HOUSE_BOX } from '@/utils/streetHome';

/** The street outside your house (screens/StreetHome.tsx), in the game's outlined style. */

const line = (width: number) => ({ stroke: INK, strokeWidth: width, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const });
const WALL = '#FFE3B8';
const ROOF = '#E8705F';
const TRIM = SOFT.white;
const GLASS = '#CBEBFA';

function PaneWindow({ x, y, w, h, o }: { x: number; y: number; w: number; h: number; o: ReturnType<typeof line> }) {
  return (
    <G>
      <Rect x={x - 5} y={y - 5} width={w + 10} height={h + 10} rx={5} fill={TRIM} {...o} />
      <Rect x={x} y={y} width={w} height={h} rx={3} fill={GLASS} {...o} />
      <Path d={`M${x + 2},${y + 2} L${x + w * 0.42},${y + 2} Q${x + w * 0.3},${y + h * 0.6} ${x + 2},${y + h * 0.72} Z`} fill={BRIGHT.yellow} opacity={0.75} />
      <Path d={`M${x + w - 2},${y + 2} L${x + w * 0.58},${y + 2} Q${x + w * 0.7},${y + h * 0.6} ${x + w - 2},${y + h * 0.72} Z`} fill={BRIGHT.yellow} opacity={0.75} />
      <Path d={`M${x + w / 2},${y} L${x + w / 2},${y + h} M${x},${y + h / 2} L${x + w},${y + h / 2}`} fill="none" {...o} />
    </G>
  );
}

/** Your house from the street. Its door swings open when someone goes in. */
export const House = memo(function House({ width, height, open }: { width: number; height: number; open: boolean }) {
  const o = line((3 * HOUSE_BOX.h) / height);
  const d = DOOR_BOX;
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${HOUSE_BOX.w} ${HOUSE_BOX.h}`}>
      <Rect x={214} y={14} width={30} height={60} rx={3} fill="#C98A6B" {...o} />
      <Rect x={209} y={10} width={40} height={12} rx={4} fill="#B57355" {...o} />
      <Rect x={22} y={96} width={256} height={162} rx={4} fill={WALL} {...o} />
      <Path d="M24,222 L276,222" stroke={shade(WALL, 0.14)} strokeWidth={3} />
      <Path d="M24,120 L276,120 L276,106 L24,106 Z" fill={shade(WALL, 0.12)} />
      <Path d="M6,108 L50,30 Q53,24 62,24 L238,24 Q247,24 250,30 L294,108 Q296,114 288,114 L12,114 Q4,114 6,108 Z" fill={ROOF} {...o} />
      <Path d="M46,52 Q60,62 74,52 Q88,62 102,52 M198,52 Q212,62 226,52 M34,80 Q48,90 62,80 Q76,90 90,80 M210,80 Q224,90 238,80 Q252,90 266,80" fill="none" stroke={shade(ROOF, 0.22)} strokeWidth={3.5} strokeLinecap="round" />
      {/* The little window up under the roof */}
      <Path d="M112,114 L112,66 L150,34 L188,66 L188,114 Z" fill={tint(WALL, 0.3)} {...o} />
      <Path d="M102,74 L150,32 L198,74 L190,82 L150,47 L110,82 Z" fill={shade(ROOF, 0.12)} {...o} />
      <Circle cx={150} cy={84} r={16} fill={TRIM} {...o} />
      <Circle cx={150} cy={84} r={11} fill={GLASS} {...o} />
      <Path d="M150,73 L150,95 M139,84 L161,84" fill="none" {...o} />
      <PaneWindow x={164} y={150} w={76} h={54} o={o} />
      {/* A box of flowers under it */}
      {[172, 188, 204, 220, 234].map((x, i) => (
        <G key={x}>
          <Path d={`M${x},220 L${x},208`} stroke="#4E9B57" strokeWidth={4} strokeLinecap="round" />
          <Circle cx={x} cy={206} r={7} fill={[BRIGHT.pink, BRIGHT.yellow, BRIGHT.red, SOFT.white, BRIGHT.purple][i]} {...o} />
          <Circle cx={x} cy={206} r={2.4} fill={i === 1 ? BRIGHT.orange : BRIGHT.yellow} />
        </G>
      ))}
      <Rect x={158} y={217} width={88} height={17} rx={4} fill={SOFT.wood} {...o} />
      {/* The door, with a porch lamp and a step */}
      <Rect x={d.x - 8} y={d.y - 8} width={d.w + 16} height={d.h + 8} rx={5} fill={TRIM} {...o} />
      <Rect x={d.x} y={d.y} width={d.w} height={d.h} rx={3} fill={open ? '#7A5138' : BRIGHT.blue} {...o} />
      {open ? (
        <G>
          <Path d={`M${d.x + 2},${d.y + d.h - 2} L${d.x + 14},${d.y + 88} L${d.x + d.w - 2},${d.y + 88} L${d.x + d.w - 2},${d.y + d.h - 2} Z`} fill={SOFT.sand} />
          <Circle cx={d.x + 38} cy={d.y + 34} r={13} fill={BRIGHT.yellow} opacity={0.6} />
          <Path d={`M${d.x},${d.y} L${d.x + 16},${d.y + 9} L${d.x + 16},${d.y + d.h + 0} L${d.x},${d.y + d.h} Z`} fill={shade(BRIGHT.blue, 0.15)} {...o} />
        </G>
      ) : (
        <G>
          <Rect x={d.x + 10} y={d.y + 12} width={d.w - 20} height={32} rx={14} fill={GLASS} {...o} />
          <Rect x={d.x + 10} y={d.y + 58} width={d.w - 20} height={44} rx={4} fill={shade(BRIGHT.blue, 0.14)} {...o} />
          <Circle cx={d.x + d.w - 7} cy={d.y + 52} r={4} fill={BRIGHT.yellow} {...o} />
        </G>
      )}
      <Rect x={134} y={158} width={13} height={20} rx={4} fill={BRIGHT.yellow} {...o} />
      <Rect x={d.x - 14} y={252} width={d.w + 28} height={8} rx={3} fill={SOFT.stone} {...o} />
    </Svg>
  );
});

const RAINBOW = [BRIGHT.red, BRIGHT.orange, BRIGHT.yellow, BRIGHT.green, BRIGHT.blue, BRIGHT.purple];

/** A car seen from the side, facing right: the same cars, paint and stripe as from above (community/CarDrawing.tsx). */
export const SideCar = memo(function SideCar({ width, height, shape, paint, stripe = false }: { width: number; height: number; shape: CarShape; paint: number; stripe?: boolean }) {
  const o = line((3 * 110) / height);
  const body = CAR_PAINTS[paint] ?? CAR_PAINTS[0];
  const dark = shade(body);
  const wheels = shape === 'tractor' ? [[54, 74, 34], [156, 90, 18]] : shape === 'racer' ? [[44, 90, 18], [154, 90, 18]] : [[50, 89, 18], [152, 89, 18]];
  const box = (x: number, y: number, w: number, h: number, r: number, fill: string) => <Rect x={x} y={y} width={w} height={h} rx={r} fill={fill} {...o} />;
  const line2 = (y: number, from: number, to: number) => (stripe ? RAINBOW.map((c, i) => <Rect key={c} x={from} y={y + i * 2} width={to - from} height={2} fill={c} />) : <Path d={`M${from},${y + 6} H${to}`} stroke={dark} strokeWidth={4} strokeLinecap="round" />);
  /** The long, tall ones: vans, the bus and the fire truck. */
  const tall = (top: number, cab: number) => (
    <G>
      <Path d={`M8,90 V${top + 8} Q8,${top} 16,${top} H${cab} Q${cab + 14},${top} ${cab + 20},${top + 18} L${cab + 26},52 Q194,54 194,66 V84 Q194,90 188,90 Z`} fill={body} {...o} />
      <Path d={`M${cab - 14},${top + 10} H${cab} Q${cab + 7},${top + 10} ${cab + 11},${top + 20} L${cab + 16},48 H${cab - 14} Z`} fill={GLASS} {...o} />
    </G>
  );
  const drawn: Record<CarShape, () => ReactNode> = {
    round: () => (
      <G>
        <Path d="M56,46 Q66,8 92,8 L124,8 Q146,8 160,46 Z" fill={body} {...o} />
        <Path d="M68,46 Q75,18 92,18 L103,18 L103,46 Z M112,46 L112,18 L124,18 Q138,18 147,46 Z" fill={GLASS} {...o} />
        <Path d="M10,88 Q4,54 30,48 L166,46 Q196,48 194,78 Q194,90 184,90 L20,92 Q11,92 10,88 Z" fill={body} {...o} />
        {line2(68, 18, 188)}
        <Path d="M108,48 L108,84 M116,58 L128,58" fill="none" {...o} />
      </G>
    ),
    pickup: () => (
      <G>
        <Path d="M92,50 V18 Q92,10 100,10 H128 Q140,10 146,22 L158,50 Z" fill={body} {...o} />
        <Path d="M102,48 V26 Q102,20 108,20 H124 Q132,20 136,28 L145,48 Z" fill={GLASS} {...o} />
        <Path d="M8,46 H92 V50 H168 Q194,52 194,74 V84 Q194,90 188,90 H12 Q8,90 8,86 Z" fill={body} {...o} />
        <Path d="M8,46 H92" fill="none" {...o} />
        {line2(64, 16, 188)}
        <Path d="M96,52 V84 M104,60 H116" fill="none" {...o} />
      </G>
    ),
    icecream: () => (
      <G>
        {tall(26, 138)}
        {box(26, 38, 74, 26, 4, SOFT.white)}
        {[0, 1, 2, 3].map((i) => (
          <Path key={i} d={`M${24 + i * 20},36 h20 v8 q-10,8 -20,0 Z`} fill={i % 2 ? SOFT.white : BRIGHT.pink} {...o} />
        ))}
        {/* A big cone on the roof */}
        <Path d="M50,12 L62,30 L74,12 Z" fill={SOFT.wood} {...o} />
        <Circle cx={62} cy={9} r={8} fill={SOFT.blush} {...o} />
        {line2(70, 16, 186)}
      </G>
    ),
    bus: () => (
      <G>
        {tall(14, 156)}
        {[16, 46, 76, 106].map((x) => (
          <Rect key={x} x={x} y={24} width={23} height={24} rx={4} fill={GLASS} {...o} />
        ))}
        {line2(60, 14, 188)}
      </G>
    ),
    van: () => (
      <G>
        {tall(20, 140)}
        <Path d="M42,58 q0,-22 26,-22 q26,0 26,22 q0,5 -5,5 h-42 q-5,0 -5,-5 Z" fill="#F2B45F" {...o} />
        <Path d="M56,42 l6,10 M68,40 l6,10 M80,42 l5,9" fill="none" {...o} />
        {line2(70, 16, 186)}
      </G>
    ),
    fire: () => (
      <G>
        {tall(24, 146)}
        {/* The ladder and the light on top */}
        <Path d="M12,18 H112 M12,8 H112 M22,8 V18 M40,8 V18 M58,8 V18 M76,8 V18 M94,8 V18" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <Path d="M12,18 H112 M12,8 H112 M22,8 V18 M40,8 V18 M58,8 V18 M76,8 V18 M94,8 V18" fill="none" stroke={SOFT.stone} strokeWidth={3} strokeLinecap="round" />
        {box(136, 14, 18, 11, 4, BRIGHT.blue)}
        {[20, 58, 96].map((x) => (
          <Rect key={x} x={x} y={34} width={30} height={24} rx={4} fill={SOFT.stone} {...o} />
        ))}
        {line2(66, 14, 188)}
      </G>
    ),
    tractor: () => (
      <G>
        {/* A cab over the big back wheel, a bonnet and a chimney in front */}
        {box(138, 14, 9, 36, 3, '#6B6F78')}
        {box(26, 6, 72, 10, 4, dark)}
        <Path d="M34,16 H90 V62 H34 Z" fill={GLASS} {...o} />
        <Path d="M88,44 H172 Q184,44 184,56 V80 Q184,86 178,86 H60 V62 H88 Z" fill={body} {...o} />
        {line2(58, 98, 176)}
      </G>
    ),
    racer: () => (
      <G>
        <Path d="M10,40 H40 M18,40 V64" fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
        <Path d="M10,40 H40 M18,40 V64" fill="none" stroke={dark} strokeWidth={7} strokeLinecap="round" />
        <Path d="M72,56 Q80,36 100,36 Q118,36 126,58 Z" fill={GLASS} {...o} />
        <Path d="M12,88 Q8,62 30,60 L112,54 Q176,58 196,82 Q198,90 188,90 H18 Q12,90 12,88 Z" fill={body} {...o} />
        {line2(70, 24, 172)}
        <Circle cx={98} cy={73} r={11} fill={SOFT.white} {...o} />
      </G>
    ),
  };
  return (
    <Svg width={width} height={height} viewBox="0 0 200 110">
      {drawn[shape]()}
      {shape === 'racer' ? null : <Ellipse cx={shape === 'tractor' ? 180 : 187} cy={64} rx={5} ry={7} fill={BRIGHT.yellow} {...o} />}
      {shape === 'tractor' || shape === 'racer' ? null : <Rect x={6} y={58} width={8} height={12} rx={3} fill={BRIGHT.red} {...o} />}
      {wheels.map(([x, y, r]) => (
        <G key={x}>
          <Circle cx={x} cy={y} r={r} fill="#55504C" {...o} />
          <Circle cx={x} cy={y} r={r * 0.48} fill={shape === 'tractor' ? BRIGHT.yellow : SOFT.stone} {...o} />
        </G>
      ))}
    </Svg>
  );
});

/** The arrow sign that points down the road to town (its word is put on top as text). */
export const SignPost = memo(function SignPost({ size, left = false }: { size: number; /** Points left instead. */ left?: boolean }) {
  const o = line((3 * 100) / size);
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Rect x={left ? 47 : 42} y={30} width={11} height={68} rx={3} fill={shade(SOFT.wood)} {...o} />
      <Path d={left ? 'M96,8 L26,8 L3,28 L26,48 L96,48 Z' : 'M4,8 L74,8 L97,28 L74,48 L4,48 Z'} fill={SOFT.wood} {...o} />
    </Svg>
  );
});

/** Hills, and the town far off at the end of the road. */
export const Hills = memo(function Hills({ width, height }: { width: number; height: number }) {
  const w = (width / height) * 100;
  const far = w - 92;
  const roofs = [BRIGHT.red, BRIGHT.blue, BRIGHT.orange, BRIGHT.purple];
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${w} 100`}>
      <Path d={`M0,100 L0,62 Q${w * 0.16},8 ${w * 0.36},58 Q${w * 0.52},22 ${w * 0.68},60 Q${w * 0.84},26 ${w},54 L${w},100 Z`} fill="#B9E3A8" />
      {roofs.map((c, i) => (
        <G key={c} transform={`translate(${far + i * 21} ${62 - (i % 2) * 7})`}>
          <Rect x={1} y={10} width={15} height={22} fill={tint(c, 0.7)} stroke={INK} strokeWidth={1.2} />
          <Path d="M-1,11 L8.5,1 L18,11 Z" fill={c} stroke={INK} strokeWidth={1.2} strokeLinejoin="round" />
          <Rect x={6} y={16} width={5} height={6} fill={GLASS} />
        </G>
      ))}
      <Path d={`M0,100 L0,86 Q${w * 0.25},62 ${w * 0.5},84 Q${w * 0.78},66 ${w},82 L${w},100 Z`} fill="#A3D790" />
    </Svg>
  );
});
