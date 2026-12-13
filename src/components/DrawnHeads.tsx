import type { ReactElement } from 'react';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import { INK, SOFT, shade } from '@/constants/artStyle';

/**
 * Buddy heads drawn in code for animals whose emoji is a whole body (the dinosaur) or a
 * cropped head with a neck (the unicorn). Each is a front-facing face in a square box, like
 * the face emoji the other buddies use, so it sits on the body as ONE character.
 *
 * Drawn on a 100 x 100 grid; `HEAD_FIT` says where the head's top, width and eyes are on that
 * grid so hats and glasses can sit on it (see BuddyFigure).
 */
const SW = 2.4;
const SHINE = '#FFFFFF';

function Eye({ x, y, r = 5.4 }: { x: number; y: number; r?: number }) {
  return (
    <G>
      <Circle cx={x} cy={y} r={r} fill={INK} />
      <Circle cx={x + r * 0.35} cy={y - r * 0.38} r={r * 0.36} fill={SHINE} />
    </G>
  );
}

function Dino({ size }: { size: number }) {
  const green = '#7BC96F';
  const light = '#B7E4A2';
  const dark = shade(green, 0.2);
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {/* Back ridge: three rounded plates along the top of the head. */}
      {[
        { x: 33, y: 17, r: 7 },
        { x: 50, y: 12, r: 8 },
        { x: 67, y: 17, r: 7 },
      ].map((p) => (
        <Path
          key={p.x}
          d={`M${p.x - p.r},${p.y + 8} Q${p.x - p.r * 0.7},${p.y - p.r} ${p.x},${p.y - p.r * 1.1} Q${p.x + p.r * 0.7},${p.y - p.r} ${p.x + p.r},${p.y + 8} Z`}
          fill="#F2A65A"
          stroke={INK}
          strokeWidth={SW}
          strokeLinejoin="round"
        />
      ))}
      {/* Little round ears behind the head. */}
      <Circle cx={15} cy={44} r={7} fill={dark} stroke={INK} strokeWidth={SW} />
      <Circle cx={85} cy={44} r={7} fill={dark} stroke={INK} strokeWidth={SW} />
      {/* Head and soft shadow at the bottom. */}
      <Ellipse cx={50} cy={54} rx={38} ry={36} fill={green} stroke={INK} strokeWidth={SW} />
      <Path d="M16,66 Q50,96 84,66 Q84,84 50,90 Q16,84 16,66 Z" fill={dark} opacity={0.35} />
      {/* Brow bumps. */}
      <Path d="M24,38 Q33,30 42,37" fill="none" stroke={INK} strokeWidth={SW} strokeLinecap="round" />
      <Path d="M58,37 Q67,30 76,38" fill="none" stroke={INK} strokeWidth={SW} strokeLinecap="round" />
      {/* Cheeks. */}
      <Ellipse cx={20} cy={62} rx={6} ry={4} fill="#F7A3B5" opacity={0.85} />
      <Ellipse cx={80} cy={62} rx={6} ry={4} fill="#F7A3B5" opacity={0.85} />
      {/* Big snout with nostrils, a smile and two small teeth. */}
      <Ellipse cx={50} cy={68} rx={25} ry={17} fill={light} stroke={INK} strokeWidth={SW} />
      <Ellipse cx={42} cy={61} rx={2.6} ry={3.4} fill={INK} />
      <Ellipse cx={58} cy={61} rx={2.6} ry={3.4} fill={INK} />
      <Path d="M36,72 Q50,84 64,72" fill="none" stroke={INK} strokeWidth={SW} strokeLinecap="round" />
      <Path d="M43,77.5 L45.5,83 L48.5,79 Z" fill={SHINE} stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
      <Path d="M57,77.5 L54.5,83 L51.5,79 Z" fill={SHINE} stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
      {/* Eyes. */}
      <Eye x={33} y={47} />
      <Eye x={67} y={47} />
    </Svg>
  );
}

function Unicorn({ size }: { size: number }) {
  const white = SOFT.white;
  const pink = '#F9C6D6';
  const mane = ['#B39DDB', '#F48FB1', '#81D4FA'];
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {/* Rainbow mane behind the head, down both sides. */}
      {[
        { cx: 17, cy: 44, c: mane[0] },
        { cx: 13, cy: 60, c: mane[1] },
        { cx: 19, cy: 76, c: mane[2] },
        { cx: 83, cy: 44, c: mane[0] },
        { cx: 87, cy: 60, c: mane[1] },
        { cx: 81, cy: 76, c: mane[2] },
      ].map((m, i) => (
        <Ellipse key={i} cx={m.cx} cy={m.cy} rx={11} ry={10} fill={m.c} stroke={INK} strokeWidth={SW} />
      ))}
      {/* Ears. */}
      <Path d="M24,36 L22,12 Q33,14 42,26 Z" fill={white} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M76,36 L78,12 Q67,14 58,26 Z" fill={white} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M26,30 L25,18 Q30,20 34,26 Z" fill={pink} />
      <Path d="M74,30 L75,18 Q70,20 66,26 Z" fill={pink} />
      {/* Golden horn with spiral stripes. */}
      <Path d="M50,0 L41,26 L59,26 Z" fill="#FFD54F" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M46.5,11 L55,15 M44.5,17 L56.5,21 M43,22.5 L58,26" stroke="#F2A93B" strokeWidth={2} strokeLinecap="round" />
      {/* Head. */}
      <Ellipse cx={50} cy={52} rx={33} ry={36} fill={white} stroke={INK} strokeWidth={SW} />
      {/* Soft muzzle, nostrils and smile. */}
      <Ellipse cx={50} cy={72} rx={21} ry={15} fill={pink} stroke={INK} strokeWidth={SW} />
      <Ellipse cx={43} cy={70} rx={2.2} ry={3} fill={INK} />
      <Ellipse cx={57} cy={70} rx={2.2} ry={3} fill={INK} />
      <Path d="M42,78 Q50,85 58,78" fill="none" stroke={INK} strokeWidth={SW} strokeLinecap="round" />
      {/* Forelock swooping over the forehead. */}
      <Path d="M24,38 Q26,22 44,22 Q58,22 66,30 Q56,28 52,36 Q46,28 36,34 Q30,36 28,46 Q24,44 24,38 Z" fill={mane[1]} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <Path d="M52,36 Q58,28 66,30 Q74,34 76,46 Q70,40 62,40 Q56,40 52,36 Z" fill={mane[0]} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      {/* Cheeks and eyes with a lash each. */}
      <Ellipse cx={28} cy={62} rx={5.5} ry={3.6} fill="#F7A3B5" opacity={0.85} />
      <Ellipse cx={72} cy={62} rx={5.5} ry={3.6} fill="#F7A3B5" opacity={0.85} />
      <Eye x={37} y={52} r={5} />
      <Eye x={63} y={52} r={5} />
      <Path d="M31,48 L35,50 M69,48 L65,50" stroke={INK} strokeWidth={SW} strokeLinecap="round" />
    </Svg>
  );
}

/** Heads drawn in code, by the emoji they stand in for. */
export const DRAWN_HEADS: Record<string, (props: { size: number }) => ReactElement> = {
  '🦖': Dino,
  '🦄': Unicorn,
};

/** Where a head's top, width and eyes are, as fractions of its square box (for hats and glasses). */
export interface HeadFit {
  top: number;
  /** Width of the face. */
  d: number;
  eye: number;
}

/** Most face emoji fill their box the same way; the drawn heads and a few tall-eared ones differ. */
export const DEFAULT_HEAD_FIT: HeadFit = { top: 0.1, d: 0.8, eye: 0.5 };

export const HEAD_FIT: Record<string, HeadFit> = {
  '🦖': { top: 0.2, d: 0.74, eye: 0.47 },
  '🦄': { top: 0.2, d: 0.68, eye: 0.52 },
};
