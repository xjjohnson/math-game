import type { ReactNode } from 'react';
import { G } from 'react-native-svg';

import type { Draw } from '@/components/kitchenDrawings';
import type { Mood } from '@/components/PersonFigure';
import { sketch } from '@/components/sketch';
import { BRIGHT, INK, shade, SOFT, tint } from '@/constants/artStyle';
import { AVATAR_BODY, BODY_COLORS } from '@/constants/wardrobe';

/**
 * Animal buddies' heads (and the animal and rocket avatars), drawn to match the people: same
 * outline, same shiny dot eyes, and a face that changes with how they feel. Looked up by the
 * emoji that players and buddies are saved with, so nothing saved has to change.
 */
export interface Head {
  /** Ears, head and markings, behind the face. */
  base: Draw;
  /** Half the gap between the eyes, their height, and how big they are. */
  eyes: { gap: number; y: number; r?: number };
  mouth: { y: number; w?: number };
  /** Drawn over the face: a nose or a beak. */
  nose?: Draw;
}

const { white, blush, cream, mint } = SOFT;
// The same color as the body it sits on.
const PUP = BODY_COLORS['buddy-pup'].fur;
const KIT = BODY_COLORS['buddy-kitty'].fur;
const BUN = BODY_COLORS['buddy-bunny'].fur;
const FOX = BODY_COLORS['buddy-fox'].fur;
const PENG = BODY_COLORS['buddy-penguin'].fur;
const OCTO = BODY_COLORS['buddy-octopus'].fur;
const DINO = BODY_COLORS['buddy-dino'].fur;
const DRAGON = BODY_COLORS['buddy-dragon'].fur;
const FROG = AVATAR_BODY['🐸'].fur;
const LION = AVATAR_BODY['🦁'].fur;
const MANE = '#B9692F';
const TURTLE = AVATAR_BODY['🐢'].fur;
const BLACK = BODY_COLORS['buddy-panda'].fur;

const triNose = (y: number, color = INK) => sketch((k) => [k.p(`M44,${y} Q50,${y - 3} 56,${y} Q54,${y + 6} 50,${y + 7} Q46,${y + 6} 44,${y} Z`, color)]);
const cheeks = (y: number, gap = 28) => sketch((k) => [k.e(50 - gap, y, 6, 4, blush), k.e(50 + gap, y, 6, 4, blush)]);
const stack = (...parts: Draw[]): Draw => (kit) => <G>{parts.map((d, i) => <G key={i}>{d(kit)}</G>)}</G>;

export const HEADS: Record<string, Head> = {
  '🐶': {
    base: stack(
      sketch((k) => [
        k.E(50, 54, 38, 37, PUP),
        k.p('M50,18 Q58,40 50,56 Q42,40 50,18 Z', cream),
        k.E(50, 70, 21, 17, cream),
        k.P('M22,24 Q2,24 4,52 Q6,72 18,68 Q28,52 30,28 Z', shade(PUP)),
        k.P('M78,24 Q98,24 96,52 Q94,72 82,68 Q72,52 70,28 Z', shade(PUP)),
      ]),
      cheeks(64, 27),
    ),
    eyes: { gap: 16, y: 49 },
    mouth: { y: 72 },
    nose: triNose(60),
  },
  '🐱': {
    base: stack(
      sketch((k) => [
        k.P('M14,44 L12,8 Q26,10 40,24 Z', KIT),
        k.P('M86,44 L88,8 Q74,10 60,24 Z', KIT),
        k.p('M18,30 L17,15 Q26,18 32,26 Z M82,30 L83,15 Q74,18 68,26 Z', blush),
        k.E(50, 56, 41, 35, KIT),
        k.l('M50,24 V36 M39,25 L41,34 M61,25 L59,34', shade(KIT, 0.25), 4),
        k.E(50, 70, 17, 13, cream),
        k.L('M22,64 L4,60 M22,70 L5,73 M78,64 L96,60 M78,70 L95,73', 0.7),
      ]),
      cheeks(64, 28),
    ),
    eyes: { gap: 17, y: 52 },
    mouth: { y: 72, w: 6 },
    nose: triNose(62, BRIGHT.pink),
  },
  '🐰': {
    base: stack(
      sketch((k) => [
        k.G('rotate(-9 34 40)', [k.E(34, 24, 11, 25, BUN), k.e(34, 25, 5, 17, blush)]),
        k.G('rotate(9 66 40)', [k.E(66, 24, 11, 25, BUN), k.e(66, 25, 5, 17, blush)]),
        k.E(50, 65, 36, 30, BUN),
        k.e(50, 76, 16, 11, white),
      ]),
      cheeks(72, 25),
    ),
    eyes: { gap: 15, y: 61 },
    mouth: { y: 79 },
    nose: triNose(70, BRIGHT.pink),
  },
  '🐼': {
    base: stack(
      sketch((k) => [
        k.C(19, 24, 14, BLACK),
        k.C(81, 24, 14, BLACK),
        k.E(50, 55, 42, 38, white),
        k.G('rotate(24 32 52)', [k.e(32, 52, 11, 14, BLACK)]),
        k.G('rotate(-24 68 52)', [k.e(68, 52, 11, 14, BLACK)]),
        k.c(34, 51, 7, white),
        k.c(66, 51, 7, white),
      ]),
      cheeks(70, 29),
    ),
    eyes: { gap: 16, y: 51, r: 4.6 },
    mouth: { y: 74 },
    nose: triNose(63),
  },
  '🦊': {
    base: stack(
      sketch((k) => [
        k.P('M12,48 L10,4 Q26,8 42,26 Z', FOX),
        k.P('M88,48 L90,4 Q74,8 58,26 Z', FOX),
        k.p('M17,32 L16,13 Q26,17 33,26 Z M83,32 L84,13 Q74,17 67,26 Z', BLACK),
        k.P('M8,56 Q10,22 50,20 Q90,22 92,56 Q82,84 50,94 Q18,84 8,56 Z', FOX),
        k.p('M10,58 Q26,52 36,66 Q44,74 50,62 Q56,74 64,66 Q74,52 90,58 Q80,82 50,91 Q20,82 10,58 Z', white),
      ]),
      cheeks(66, 28),
    ),
    eyes: { gap: 17, y: 50 },
    mouth: { y: 79 },
    nose: triNose(68),
  },
  '🐧': {
    base: stack(
      sketch((k) => [
        k.P('M44,16 Q42,4 52,3 Q50,10 58,8 Q58,16 54,18 Z', PENG),
        k.E(50, 54, 40, 40, PENG),
        k.p('M50,34 Q58,22 72,28 Q88,42 80,66 Q70,88 50,89 Q30,88 20,66 Q12,42 28,28 Q42,22 50,34 Z', white),
      ]),
      cheeks(64, 24),
    ),
    eyes: { gap: 15, y: 50 },
    mouth: { y: 74, w: 0 },
    nose: sketch((k) => [k.P('M38,60 Q50,52 62,60 Q56,72 50,72 Q44,72 38,60 Z', BRIGHT.yellow), k.L('M40,61 Q50,66 60,61', 0.7)]),
  },
  '🐙': {
    base: stack(
      sketch((k) => [
        ...[14, 32, 50, 68, 86].map((x) => k.C(x, 86, 10, OCTO)),
        k.P('M10,86 Q4,8 50,7 Q96,8 90,86 Q50,96 10,86 Z', OCTO),
        k.c(28, 26, 6, tint(OCTO, 0.35)),
        k.c(42, 18, 3.6, tint(OCTO, 0.35)),
        k.c(76, 30, 4.4, tint(OCTO, 0.35)),
      ]),
      cheeks(66, 27),
    ),
    eyes: { gap: 16, y: 52, r: 6 },
    mouth: { y: 66 },
  },
  '🦄': {
    base: stack(
      sketch((k) => [
        k.P('M20,36 L16,8 Q30,12 38,26 Z', white),
        k.P('M80,36 L84,8 Q70,12 62,26 Z', white),
        k.p('M22,27 L20,14 Q28,17 32,25 Z M78,27 L80,14 Q72,17 68,25 Z', blush),
        k.P('M82,24 Q100,32 96,56 Q100,70 90,86 Q82,80 84,60 Z', BRIGHT.purple),
        k.E(50, 57, 37, 36, white),
        k.E(50, 74, 25, 17, blush),
        k.P('M50,26 Q24,18 14,42 Q24,40 30,48 Q40,46 50,30 Z', BRIGHT.pink),
        k.P('M50,26 Q74,18 84,40 Q74,40 70,46 Q58,44 50,30 Z', '#7CC4F0'),
        k.P('M41,24 L50,-3 L59,24 Q50,29 41,24 Z', '#F6C544'),
        k.L('M44,16 L56,11 M43,22 L57,18', 0.6),
      ]),
    ),
    eyes: { gap: 17, y: 56 },
    mouth: { y: 79 },
    nose: sketch((k) => [k.c(42, 72, 2.2, shade(blush, 0.35)), k.c(58, 72, 2.2, shade(blush, 0.35))]),
  },
  '🦖': {
    base: stack(
      sketch((k) => [
        ...[[28, 14, -28], [43, 7, -8], [58, 7, 8], [73, 14, 28]].map(([x, y, a]) => k.G(`rotate(${a} ${x} ${y + 8})`, [k.P(`M${x - 8},${y + 14} L${x},${y - 6} L${x + 8},${y + 14} Z`, BRIGHT.orange)])),
        k.E(50, 50, 38, 34, DINO),
        k.R(12, 54, 76, 38, 19, DINO),
        k.p('M16,74 Q50,86 84,74 Q82,90 68,90 L32,90 Q18,90 16,74 Z', cream),
        k.c(24, 36, 4, shade(DINO)),
        k.c(76, 32, 5, shade(DINO)),
        k.c(68, 23, 3, shade(DINO)),
      ]),
      cheeks(66, 31),
    ),
    eyes: { gap: 17, y: 46, r: 6 },
    mouth: { y: 72, w: 9 },
    nose: sketch((k) => [k.c(43, 61, 2.2, INK), k.c(57, 61, 2.2, INK)]),
  },
  '🐉': {
    base: stack(
      sketch((k) => [
        k.P('M28,28 Q12,20 14,0 Q30,4 40,22 Z', '#F6C544'),
        k.P('M72,28 Q88,20 86,0 Q70,4 60,22 Z', '#F6C544'),
        k.P('M14,58 L0,44 L4,60 L-1,72 L16,72 Z', BRIGHT.red),
        k.P('M86,58 L100,44 L96,60 L101,72 L84,72 Z', BRIGHT.red),
        k.E(50, 50, 37, 34, DRAGON),
        k.R(18, 56, 64, 36, 18, tint(DRAGON, 0.3)),
        k.P('M43,24 L50,8 L57,24 Q50,30 43,24 Z', BRIGHT.red),
      ]),
      cheeks(62, 29),
    ),
    eyes: { gap: 17, y: 45, r: 5.6 },
    mouth: { y: 75, w: 9 },
    nose: sketch((k) => [k.c(41, 65, 2.8, INK), k.c(59, 65, 2.8, INK)]),
  },
  '🐸': {
    base: stack(
      sketch((k) => [k.C(28, 28, 17, FROG), k.C(72, 28, 17, FROG), k.E(50, 60, 43, 33, FROG), k.c(28, 29, 11, white), k.c(72, 29, 11, white), k.e(50, 78, 28, 12, tint(FROG, 0.45))]),
      cheeks(62, 31),
    ),
    eyes: { gap: 22, y: 30, r: 6.4 },
    mouth: { y: 64, w: 13 },
    nose: sketch((k) => [k.c(46, 54, 1.7, INK), k.c(54, 54, 1.7, INK)]),
  },
  '🦁': {
    base: stack(
      sketch((k) => [
        ...Array.from({ length: 12 }, (_, i) => k.G(`rotate(${i * 30} 50 54)`, [k.C(50, 17, 12, MANE)])),
        k.c(50, 54, 36, MANE),
        k.C(24, 30, 8, LION),
        k.C(76, 30, 8, LION),
        k.E(50, 56, 31, 30, LION),
        k.E(50, 70, 17, 12, cream),
      ]),
      cheeks(64, 22),
    ),
    eyes: { gap: 13, y: 51 },
    mouth: { y: 71 },
    nose: triNose(61),
  },
  '🐢': {
    base: stack(
      sketch((k) => [
        k.P('M12,34 Q18,4 50,4 Q82,4 88,34 Z', '#5E9A57'),
        k.E(50, 56, 38, 36, TURTLE),
        k.P('M10,36 Q50,20 90,36 Q92,44 84,44 Q50,30 16,44 Q8,44 10,36 Z', '#C9A15F'),
        k.c(50, 15, 5, mint),
        k.c(30, 20, 3.6, mint),
        k.c(70, 20, 3.6, mint),
      ]),
      cheeks(66, 25),
    ),
    eyes: { gap: 16, y: 55 },
    mouth: { y: 71, w: 8 },
    nose: sketch((k) => [k.c(47, 64, 1.7, INK), k.c(53, 64, 1.7, INK)]),
  },
  '🚀': {
    base: sketch((k) => [
      k.P('M38,82 Q50,112 62,82 Z', BRIGHT.yellow),
      k.P('M24,56 Q6,66 10,90 L30,80 Z', BRIGHT.red),
      k.P('M76,56 Q94,66 90,90 L70,80 Z', BRIGHT.red),
      k.P('M50,-2 Q82,22 76,66 Q74,80 70,86 L30,86 Q26,80 24,66 Q18,22 50,-2 Z', white),
      k.P('M50,-2 Q66,10 72,26 Q50,32 28,26 Q34,10 50,-2 Z', BRIGHT.red),
      k.C(50, 53, 21, '#BFE3F7'),
    ]),
    eyes: { gap: 8, y: 50 },
    mouth: { y: 59 },
  },
};

/** Whether an avatar or buddy value has a drawn head. */
export const hasHead = (value: string): boolean => value in HEADS;

/** Just the eyes, on their own layer so they can blink. */
export const eyesOf = ({ eyes }: Head, mood: Mood, asleep: boolean): Draw =>
  sketch((k) => {
    const [l, r] = [50 - eyes.gap, 50 + eyes.gap];
    const size = eyes.r ?? 5;
    const y = eyes.y;
    return asleep
      ? [l, r].map((x) => k.L(`M${x - size},${y} Q${x},${y + size * 1.1} ${x + size},${y}`, 0.9))
      : [l, r].map((x) => k.eye(x, y, mood === 'surprised' ? size * 1.2 : size));
  });

/** Brows and mouth. */
export const face = ({ eyes, mouth }: Head, mood: Mood, asleep: boolean): Draw =>
  sketch((k) => {
    const size = eyes.r ?? 5;
    const y = eyes.y;
    const w = mouth.w ?? 7;
    const m = mouth.y;
    const parts: ReactNode[] = [];
    if (!asleep && (mood === 'sad' || mood === 'cross')) {
      const t = mood === 'sad' ? -3 : 3;
      parts.push(...[-1, 1].map((s) => k.L(`M${50 + s * (eyes.gap - 6)},${y - size - 4 + t} L${50 + s * (eyes.gap + 6)},${y - size - 4 - t}`)));
    }
    // A beak does its own smiling.
    if (w === 0) return parts;
    if (asleep) return [...parts, k.smile(50, m, w * 0.7)];
    if (mood === 'happy' || mood === 'silly') {
      parts.push(k.P(`M${50 - w * 1.15},${m - 1} L${50 + w * 1.15},${m - 1} Q${50 + w},${m + w * 1.5} 50,${m + w * 1.5} Q${50 - w},${m + w * 1.5} ${50 - w * 1.15},${m - 1} Z`, '#8E3B3B'));
      parts.push(mood === 'silly' ? k.E(51, m + w * 1.5, w * 0.6, w * 0.8, '#F28B9B') : k.e(50, m + w * 1.15, w * 0.6, w * 0.28, '#F28B9B'));
    } else if (mood === 'surprised') parts.push(k.E(50, m + 4, w * 0.5, w * 0.7, '#8E3B3B'));
    else if (mood === 'sad') parts.push(k.L(`M${50 - w},${m + 5} Q50,${m - 2} ${50 + w},${m + 5}`));
    else if (mood === 'cross') parts.push(k.L(`M${50 - w},${m + 3} H${50 + w}`));
    else parts.push(k.smile(50, m, w));
    return parts;
  });
