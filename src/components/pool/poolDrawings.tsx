import { memo } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { BRIGHT, INK, inkWidth, shade, SOFT, tint } from '@/constants/artStyle';
import type { PoolPlan } from '@/utils/pool';

/** Everything at the pool that stays put, and the floats, in the game's outlined style. */

const WATER = { day: '#5CC8F0', night: '#2F7DB8' };
const DECK = '#F7E3BC';
const BULBS = [BRIGHT.yellow, BRIGHT.pink, BRIGHT.green, BRIGHT.orange, BRIGHT.purple];

/** Where the string of lights hangs: `n` bulbs in loops from one side to the other. */
export function bulbSpots(p: PoolPlan, top: number): { x: number; y: number; color: string }[] {
  const loops = Math.max(3, Math.round(p.w / (p.g * 3)));
  const each = 7;
  return Array.from({ length: loops * each }, (_, i) => {
    const t = (i % each) / each;
    return { x: ((Math.floor(i / each) + t) * p.w) / loops, y: top + Math.sin(Math.PI * t) * p.g * 0.32, color: BULBS[i % BULBS.length] };
  });
}

export const PoolBackdrop = memo(function PoolBackdrop({ p, lights, night }: { p: PoolPlan; lights: number; night: boolean }) {
  const { w, h, g, fence, water, hut, lounge, slide, board, bucket } = p;
  const sw = Math.max(2, inkWidth(g));
  const o = { stroke: INK, strokeWidth: sw, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const loops = Math.max(3, Math.round(w / (g * 3)));
  const wall = g * 0.2;
  const planks = Math.floor(w / (g * 0.5));
  const chute = `M${slide.top.x},${slide.top.y} C${slide.bend[0].x},${slide.bend[0].y} ${slide.bend[1].x},${slide.bend[1].y} ${slide.end.x},${slide.end.y}`;
  const palm = (x: number, tall: number, k: number) => {
    const y = fence - tall;
    const leaf = (dx: number, dy: number) => `M${x + k},${y} Q${x + k + dx * 0.5},${y + dy - g * 0.32} ${x + k + dx},${y + dy} Q${x + k + dx * 0.5},${y + dy * 0.5 - g * 0.06} ${x + k},${y} Z`;
    return (
      <G key={x}>
        <Path d={`M${x - g * 0.09},${fence} Q${x - g * 0.05},${y + tall * 0.5} ${x + k - g * 0.05},${y} L${x + k + g * 0.06},${y} Q${x + g * 0.09},${y + tall * 0.5} ${x + g * 0.1},${fence} Z`} fill={SOFT.wood} {...o} />
        {[[-0.85, 0.22], [0.85, 0.22], [-0.7, -0.22], [0.7, -0.22]].map(([a, b]) => (
          <Path key={`${a}${b}`} d={leaf(a * g, b * g)} fill="#5DB46A" {...o} />
        ))}
        <Circle cx={x + k - g * 0.06} cy={y + g * 0.06} r={g * 0.08} fill="#9A6238" {...o} />
        <Circle cx={x + k + g * 0.09} cy={y + g * 0.08} r={g * 0.08} fill="#9A6238" {...o} />
      </G>
    );
  };
  const boxW = (hut.width - g * 0.2) / 7;
  const bulbY = lights;
  return (
    <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      {/* The string the lights hang on */}
      {Array.from({ length: loops }, (_, i) => (
        <Path key={i} d={`M${(i * w) / loops},${bulbY} q${w / loops / 2},${g * 0.64} ${w / loops},0`} fill="none" stroke={INK} strokeWidth={2} />
      ))}
      {[w * 0.175, w * 0.415, w * 0.79].map((x, i) => palm(x, g * (1.5 + (i % 2) * 0.35), (i % 2 ? -1 : 1) * g * 0.12))}
      {/* A bright fence of surfboards */}
      {Array.from({ length: Math.ceil(w / (g * 0.3)) }, (_, i) => {
        const x = i * g * 0.3;
        const c = [BRIGHT.pink, SOFT.white, BRIGHT.yellow, SOFT.white, BRIGHT.green, SOFT.white][i % 6];
        const color = night ? shade(c, 0.22) : c;
        return <Path key={i} d={`M${x + 2},${fence + 2} V${fence - g * 0.42} Q${x + g * 0.15},${fence - g * 0.74} ${x + g * 0.3 - 2},${fence - g * 0.42} V${fence + 2} Z`} fill={color} {...o} />;
      })}
      {/* The deck, all round */}
      <Rect x={0} y={fence} width={w} height={h - fence} fill={night ? shade(DECK, 0.25) : DECK} />
      {Array.from({ length: planks }, (_, i) => (
        <Path key={i} d={`M${(i + 1) * g * 0.5},${fence} v${water.top - fence}`} stroke={shade(DECK, 0.14)} strokeWidth={2} />
      ))}
      <Path d={`M0,${fence} H${w}`} {...o} />
      {/* The water, with a tiled wall at the back */}
      <Rect x={water.left} y={water.top} width={water.right - water.left} height={water.bottom - water.top} rx={g * 0.24} fill={night ? WATER.night : WATER.day} {...o} strokeWidth={sw * 1.2} />
      <Path d={`M${water.left + g * 0.24},${water.top + wall} H${water.right - g * 0.24}`} stroke={night ? '#24659A' : '#38AEDD'} strokeWidth={3} strokeDasharray={`${g * 0.16} ${g * 0.06}`} />
      {night
        ? [0.2, 0.45, 0.7].map((x) => <Ellipse key={x} cx={w * x} cy={(water.top + water.bottom) / 2} rx={g * 1.1} ry={g * 0.4} fill="#A7E9FF" opacity={0.35} />)
        : null}
      {/* A ladder out of the water */}
      <Path d={`M${water.left + g * 0.5},${water.top + g * 0.42} V${water.top - g * 0.14} q0,${-g * 0.14} ${g * 0.14},${-g * 0.14} M${water.left + g * 0.82},${water.top + g * 0.42} V${water.top - g * 0.14} q0,${-g * 0.14} ${g * 0.14},${-g * 0.14} M${water.left + g * 0.5},${water.top + g * 0.14} h${g * 0.32} M${water.left + g * 0.5},${water.top + g * 0.3} h${g * 0.32}`} fill="none" stroke={SOFT.stone} strokeWidth={sw * 1.8} strokeLinecap="round" />

      {/* The changing hut you come out of */}
      <Rect x={hut.left} y={hut.top + g * 0.5} width={hut.width} height={hut.height - g * 0.5} rx={4} fill={SOFT.white} {...o} />
      {[0, 1, 2, 3].map((i) => (
        <Rect key={i} x={hut.left + g * 0.1 + i * boxW * 2} y={hut.top + g * 0.5 + sw / 2} width={boxW} height={hut.height - g * 0.5 - sw} fill="#7FD0F2" />
      ))}
      <Path d={`M${hut.left - g * 0.1},${hut.top + g * 0.54} L${hut.left + hut.width / 2},${hut.top} L${hut.left + hut.width + g * 0.1},${hut.top + g * 0.54} Z`} fill={BRIGHT.yellow} {...o} />
      <Rect x={p.door.x - g * 0.28} y={hut.top + g * 0.82} width={g * 0.56} height={hut.height - g * 0.82} rx={6} fill="#4C7FA8" {...o} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Path key={i} d={`M${p.door.x + (i - 2) * g * 0.115},${hut.top + g * 0.86} V${fence - g * 0.06}`} stroke={BULBS[i]} strokeWidth={g * 0.05} strokeDasharray={`1 ${g * 0.085}`} strokeLinecap="round" />
      ))}

      {/* A parasol and two loungers */}
      <Path d={`M${lounge.x + g * 0.1},${fence + g * 0.2} V${fence - g * 1.05}`} {...o} strokeWidth={sw * 1.8} />
      <Path d={`M${lounge.x - g * 0.65},${fence - g * 0.62} Q${lounge.x + g * 0.1},${fence - g * 1.6} ${lounge.x + g * 0.85},${fence - g * 0.62} Z`} fill={BRIGHT.red} {...o} />
      <Path d={`M${lounge.x - g * 0.18},${fence - g * 0.62} Q${lounge.x + g * 0.1},${fence - g * 1.62} ${lounge.x + g * 0.38},${fence - g * 0.62} Z`} fill={SOFT.white} {...o} />
      {[-0.55, 0.3].map((dx) => (
        <G key={dx}>
          <Path d={`M${lounge.x + g * (dx + 0.08)},${fence + g * 0.12} v${g * 0.14} M${lounge.x + g * (dx + 0.62)},${fence + g * 0.12} v${g * 0.14}`} {...o} strokeWidth={sw * 1.5} />
          <Path d={`M${lounge.x + g * dx},${fence - g * 0.24} L${lounge.x + g * (dx + 0.16)},${fence + g * 0.04} H${lounge.x + g * (dx + 0.7)} V${fence + g * 0.14} H${lounge.x + g * (dx + 0.08)} L${lounge.x + g * (dx - 0.09)},${fence - g * 0.2} Z`} fill={dx < 0 ? BRIGHT.green : BRIGHT.orange} {...o} />
        </G>
      ))}

      {/* The post the big bucket hangs from */}
      <Path d={`M${bucket.pole},${fence + g * 0.24} V${bucket.y - g * 0.12} H${bucket.x - g * 0.1}`} fill="none" {...o} strokeWidth={g * 0.13 + sw * 2} />
      <Path d={`M${bucket.pole},${fence + g * 0.24} V${bucket.y - g * 0.12} H${bucket.x - g * 0.1}`} fill="none" stroke={BRIGHT.purple} strokeWidth={g * 0.13} strokeLinecap="round" />

      {/* The slide: a tower with a ladder, and a twisty chute with water running down it */}
      {[slide.top.x - g * 0.12, slide.foot.x + g * 0.05].map((x) => (
        <Rect key={x} x={x - g * 0.05} y={slide.top.y - g * 0.1} width={g * 0.1} height={slide.foot.y - slide.top.y + g * 0.1} fill={BRIGHT.blue} {...o} />
      ))}
      {Array.from({ length: Math.max(3, Math.round((slide.foot.y - slide.top.y) / (g * 0.25))) }, (_, i, all = Math.max(3, Math.round((slide.foot.y - slide.top.y) / (g * 0.25)))) => (
        <Path key={i} d={`M${slide.foot.x - g * 0.34},${slide.foot.y - ((i + 0.6) * (slide.foot.y - slide.top.y)) / all} h${g * 0.36}`} {...o} strokeWidth={sw * 1.6} />
      ))}
      <Path d={`M${slide.foot.x - g * 0.34},${slide.foot.y} V${slide.top.y}`} {...o} strokeWidth={sw * 1.6} />
      <Path d={chute} fill="none" stroke={INK} strokeWidth={g * 0.36 + sw * 2} strokeLinecap="round" />
      <Path d={chute} fill="none" stroke={BRIGHT.pink} strokeWidth={g * 0.36} strokeLinecap="round" />
      <Path d={chute} fill="none" stroke="#A9E8FB" strokeWidth={g * 0.17} strokeLinecap="round" />
      <Path d={chute} fill="none" stroke="#FFFFFF" strokeWidth={g * 0.04} strokeDasharray={`${g * 0.2} ${g * 0.22}`} strokeLinecap="round" />
      <Rect x={slide.top.x - g * 0.2} y={slide.top.y - 2} width={slide.foot.x - slide.top.x + g * 0.34} height={g * 0.12} rx={4} fill={BRIGHT.yellow} {...o} />

      {/* The jump board and its tower */}
      <Rect x={board.top.x - g * 0.12} y={board.top.y} width={g * 0.12} height={board.foot.y - board.top.y} fill={BRIGHT.red} {...o} />
      <Rect x={board.foot.x + g * 0.12} y={board.top.y - g * 0.5} width={g * 0.1} height={board.foot.y - board.top.y + g * 0.5} fill={BRIGHT.red} {...o} />
      {[0.2, 0.45, 0.7, 0.95].map((k) => (
        <Path key={k} d={`M${board.top.x},${board.foot.y - (board.foot.y - board.top.y) * k} H${board.foot.x + g * 0.14}`} {...o} strokeWidth={sw * 1.6} />
      ))}
      <Rect x={board.tip.x - g * 0.22} y={board.top.y} width={board.foot.x + g * 0.24 - board.tip.x + g * 0.22} height={g * 0.11} rx={g * 0.05} fill={BRIGHT.yellow} {...o} />
      <Rect x={water.right - g * 0.02} y={board.top.y + g * 0.1} width={g * 0.16} height={g * 0.12} rx={3} fill={BRIGHT.blue} {...o} />
    </Svg>
  );
});

/** Pale wavy lines that slide to and fro over the water (wider than it, so the ends never show). */
export const Waves = memo(function Waves({ width, height, g }: { width: number; height: number; g: number }) {
  const step = g * 0.9;
  const rows = Math.max(2, Math.floor(height / (g * 0.42)));
  const d = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: Math.ceil(width / step) }, (_, i) => `M${i * step + (r % 2) * step * 0.5},${g * 0.36 + r * g * 0.42} q${g * 0.09},${-g * 0.08} ${g * 0.18},0 q${g * 0.09},${g * 0.08} ${g * 0.18},0`).join(' '),
  ).join(' ');
  return (
    <Svg width={width} height={height}>
      <Path d={d} fill="none" stroke="#D6F3FD" strokeWidth={Math.max(2, g * 0.03)} strokeLinecap="round" />
    </Svg>
  );
});

export const PoolBucket = memo(function PoolBucket({ size }: { size: number }) {
  const o = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Path d="M8,20 H92 L80,92 Q79,97 72,97 H28 Q21,97 20,92 Z" fill={BRIGHT.orange} {...o} />
      <Path d="M12,44 H88 L85,62 H15 Z" fill={BRIGHT.yellow} {...o} />
      <Ellipse cx={50} cy={20} rx={42} ry={11} fill="#8FDDF8" {...o} />
      <Circle cx={8} cy={24} r={5} fill={SOFT.stone} {...o} />
      <Circle cx={92} cy={24} r={5} fill={SOFT.stone} {...o} />
    </Svg>
  );
});

export const PoolRadio = memo(function PoolRadio({ width, height, on }: { width: number; height: number; on: boolean }) {
  const o = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' as const };
  return (
    <Svg width={width} height={height} viewBox="0 0 134 100">
      <Path d="M34,30 V14 Q34,6 42,6 H92 Q100,6 100,14 V30" fill="none" {...o} strokeWidth={7} />
      <Rect x={4} y={28} width={126} height={68} rx={12} fill={BRIGHT.purple} {...o} />
      {[34, 100].map((x) => (
        <G key={x}>
          <Circle cx={x} cy={64} r={22} fill="#4A4550" {...o} />
          <Circle cx={x} cy={64} r={9} fill={on ? BRIGHT.yellow : SOFT.stone} {...o} />
        </G>
      ))}
      <Rect x={56} y={38} width={22} height={12} rx={3} fill={on ? '#A5F2B3' : '#6B6F78'} {...o} strokeWidth={3} />
      <Circle cx={67} cy={70} r={6} fill={on ? BRIGHT.green : BRIGHT.red} {...o} strokeWidth={3} />
    </Svg>
  );
});

export type FloatKind = 'donut' | 'duck' | 'flamingo' | 'melon';
export const FLOATS: readonly { id: FloatKind; name: string }[] = [
  { id: 'donut', name: 'Donut float' },
  { id: 'duck', name: 'Duck float' },
  { id: 'flamingo', name: 'Flamingo float' },
  { id: 'melon', name: 'Watermelon float' },
];

/** Drawn 1.5 wide by 1 high; the hole's middle is at 62 down. The back half goes behind whoever is in it. */
export const FloatDrawing = memo(function FloatDrawing({ kind, width, half }: { kind: FloatKind; width: number; half: 'back' | 'front' }) {
  const o = { stroke: INK, strokeWidth: 3.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const color = { donut: '#F7A8CC', duck: BRIGHT.yellow, flamingo: '#FF8FB3', melon: '#5DB46A' }[kind];
  return (
    <Svg width={width} height={width / 1.5} viewBox="0 0 150 100">
      {half === 'back' ? (
        <G>
          {kind === 'duck' ? <Path d="M128,52 q18,-12 16,-24 q-16,2 -26,18 Z" fill={color} {...o} /> : null}
          <Ellipse cx={75} cy={64} rx={62} ry={26} fill={shade(color, 0.12)} {...o} />
          <Ellipse cx={75} cy={61} rx={33} ry={11} fill="#3FA9D6" {...o} />
        </G>
      ) : (
        <G>
          <Path d="M13,64 Q13,92 75,92 Q137,92 137,64 Q130,58 108,61 Q106,72 75,72 Q44,72 42,61 Q20,58 13,64 Z" fill={color} {...o} />
          {kind === 'donut' ? (
            <G>
              <Path d="M16,74 Q26,92 75,92 Q124,92 134,74 Q122,84 104,80 Q92,88 75,83 Q58,89 46,80 Q28,84 16,74 Z" fill="#EBB266" {...o} />
              {[[30, 68, BRIGHT.blue], [54, 76, BRIGHT.yellow], [76, 77, BRIGHT.green], [98, 75, BRIGHT.purple], [121, 68, BRIGHT.red]].map(([x, y, c]) => (
                <Path key={String(x)} d={`M${x},${y} l6,-3`} stroke={String(c)} strokeWidth={4.5} strokeLinecap="round" />
              ))}
            </G>
          ) : null}
          {kind === 'melon' ? (
            <G>
              <Path d="M20,70 Q38,80 75,80 Q112,80 130,70" fill="none" stroke={BRIGHT.red} strokeWidth={9} strokeLinecap="round" />
              {[38, 58, 78, 98, 116].map((x) => (
                <Ellipse key={x} cx={x} cy={x < 45 || x > 110 ? 75.5 : 79} rx={2} ry={3} fill={INK} />
              ))}
            </G>
          ) : null}
          {kind === 'duck' ? (
            <G>
              <Path d="M30,72 Q4,58 10,34 Q15,14 34,16 Q52,20 48,40 Q46,52 52,62 Z" fill={color} {...o} />
              <Path d="M12,32 q-14,0 -10,9 q8,4 13,-1 Z" fill={BRIGHT.orange} {...o} />
              <Circle cx={26} cy={30} r={3.6} fill={INK} />
              <Path d="M84,76 q18,10 32,-6" fill="none" {...o} />
            </G>
          ) : null}
          {kind === 'flamingo' ? (
            <G>
              <Path d="M34,76 Q8,66 14,44 Q20,30 30,26 Q38,20 32,12" fill="none" {...o} strokeWidth={17} />
              <Path d="M34,76 Q8,66 14,44 Q20,30 30,26 Q38,20 32,12" fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" />
              <Circle cx={29} cy={12} r={10} fill={color} {...o} />
              <Path d="M20,10 q-13,2 -11,14 q7,-1 13,-6 Z" fill={SOFT.white} {...o} />
              <Path d="M12,17 q-4,3 -3,7 q4,0 7,-3 Z" fill={INK} />
              <Circle cx={29} cy={10} r={2.6} fill={INK} />
              <Path d="M92,78 q16,8 28,-6" fill="none" {...o} />
            </G>
          ) : null}
          <Path d="M100,66 q14,-1 24,3" fill="none" stroke={tint(color, 0.6)} strokeWidth={4} strokeLinecap="round" />
        </G>
      )}
    </Svg>
  );
});

export const BeachBall = memo(function BeachBall({ size }: { size: number }) {
  const o = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Circle cx={50} cy={50} r={46} fill={SOFT.white} {...o} />
      <Path d="M50,50 L50,4 A46,46 0 0 1 90,27 Z" fill={BRIGHT.red} {...o} />
      <Path d="M50,50 L90,73 A46,46 0 0 1 50,96 Z" fill={BRIGHT.yellow} {...o} />
      <Path d="M50,50 L10,73 A46,46 0 0 1 10,27 Z" fill={BRIGHT.blue} {...o} />
      <Circle cx={50} cy={50} r={8} fill={SOFT.white} {...o} />
    </Svg>
  );
});
