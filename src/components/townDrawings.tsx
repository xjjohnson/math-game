import { G } from 'react-native-svg';

import { DRAWINGS } from '@/components/DrawnItem';
import { EMPTY_BASKET } from '@/components/homeDrawings';
import type { Draw } from '@/components/kitchenDrawings';
import { sketch } from '@/components/sketch';
import { BRIGHT, INK, shade, SOFT, tint } from '@/constants/artStyle';

/**
 * Things in the town's buildings, drawn in the outlined style. Looked up by the emoji each is
 * listed with (utils/multiplayer/placeProps.ts), which phones also send each other, so an older
 * phone in the same room still understands. Side-on animals look left, as their emoji do.
 */

const { red, orange, yellow, green, blue, purple, pink } = BRIGHT;
const { cream, sand, blush, sky, stone, white } = SOFT;
const CRUST = '#E3A857';
const CHOC = '#7B4A2A';
const GREY = '#8D99A6';
const DARK = '#4B5563';
const GLASS = '#DCEFFB';
const WOOD = '#B9784A';
const BLACK = '#3B3A46';

const book = (color: string) =>
  sketch((k) => [k.P('M14,10 L78,4 Q86,4 86,12 L86,84 L22,97 Q14,96 14,88 Z', color), k.P('M16,88 Q18,80 26,80 L86,72 L86,84 L24,96 Q16,96 16,88 Z', white), k.l('M27,24 L70,19', tint(color, 0.6), 6), k.l('M27,38 L56,35', tint(color, 0.6), 4)]);

const apple = sketch((k) => [
  k.P('M50,32 Q30,18 16,36 Q4,60 24,86 Q36,99 50,92 Q64,99 76,86 Q96,60 84,36 Q70,18 50,32 Z', red),
  k.L('M50,32 Q50,18 56,10', 1.6),
  k.P('M54,20 Q70,4 82,14 Q74,28 54,20 Z', green),
  k.gleam(28, 46, 6),
]);

const donut = sketch((k) => [
  k.C(50, 60, 37, CRUST),
  k.P('M16,58 Q16,26 50,26 Q84,26 84,58 Q80,70 72,64 Q66,78 58,70 Q50,82 42,71 Q34,78 28,66 Q20,70 16,58 Z', pink),
  k.C(50, 56, 10, cream),
  k.l('M30,46 L35,42 M46,34 L52,36 M66,42 L70,47 M34,60 L38,63 M64,62 L68,58', white, 4),
]);

const hen = sketch((k) => [
  k.P('M70,52 Q92,30 96,46 Q98,66 82,74 Z', white),
  k.L('M44,88 V97 M58,88 V97 M36,97 H46 M50,97 H60', 1.4),
  k.P('M20,40 Q18,18 34,16 Q50,18 50,42 Q64,40 80,50 Q90,88 52,90 Q18,88 20,40 Z', white),
  k.P('M26,18 Q22,6 30,9 Q34,0 39,8 Q47,6 44,18 Z', red),
  k.P('M21,32 L6,38 L21,43 Z', yellow),
  k.P('M20,43 Q14,52 21,56 Q28,52 25,44 Z', red),
  k.eye(32, 32, 4),
  k.L('M46,62 Q58,74 72,60', 0.9),
]);

const chick = (color: string) =>
  sketch((k) => [k.L('M42,86 V97 M58,86 V97 M34,97 H44 M50,97 H60', 1.6), k.E(52, 60, 36, 32, color), k.C(42, 36, 24, color), k.P('M19,34 L4,41 L20,46 Z', orange), k.eye(34, 34, 5), k.P('M52,58 Q74,48 76,64 Q66,78 52,70 Z', shade(color, 0.12)), k.e(38, 47, 5, 3.5, blush)]);

/** Four legs, a round body and a head with ears, for the farm animals. */
const legs = (k: Parameters<Parameters<typeof sketch>[0]>[0], xs: number[], top: number, w: number, color: string, hoof: string) =>
  xs.flatMap((x) => [k.R(x, top, w, 97 - top, w * 0.3, color), k.R(x, 90, w, 7, 2, hoof)]);

const cow = sketch((k) => [
  k.tube('M92,42 Q99,54 95,68', white, 3),
  k.C(95, 71, 3.5, DARK),
  ...legs(k, [30, 44, 70, 82], 64, 10, white, DARK),
  k.E(66, 73, 9, 7, blush),
  k.R(26, 34, 68, 42, 18, white),
  k.p('M50,35 Q70,35 68,50 Q56,58 48,48 Z M78,52 Q93,48 92,64 Q82,74 76,62 Z M36,60 Q46,58 46,68 Q42,75 33,72 Z', BLACK),
  k.P('M10,24 Q2,18 4,28 Q6,34 14,33 Z', white),
  k.P('M46,24 Q54,18 52,28 Q50,34 42,33 Z', BLACK),
  k.P('M16,20 Q10,12 14,8 Q20,12 22,18 Z', cream),
  k.P('M40,20 Q46,12 42,8 Q36,12 34,18 Z', cream),
  k.P('M10,32 Q12,16 28,16 Q44,16 46,32 L43,52 Q28,60 13,52 Z', white),
  k.E(28, 51, 17, 11, blush),
  k.c(22, 50, 2, INK),
  k.c(34, 50, 2, INK),
  k.eye(20, 33, 4),
  k.eye(36, 33, 4),
]);

const horse = sketch((k) => [
  k.P('M86,42 Q102,48 95,80 Q86,74 84,54 Z', CHOC),
  ...legs(k, [34, 45, 69, 79], 62, 9, '#C07F4C', DARK),
  k.R(30, 38, 60, 32, 16, '#C07F4C'),
  k.P('M30,58 L22,26 Q24,12 36,8 L48,14 Q56,30 58,46 Z', '#C07F4C'),
  k.P('M34,12 L32,0 L42,8 Z', '#C07F4C'),
  k.P('M22,16 Q30,8 40,14 L38,28 L18,44 Q4,46 4,36 Q6,28 22,16 Z', '#C07F4C'),
  k.p('M6,34 Q14,32 17,42 Q6,46 6,34 Z', cream),
  k.P('M40,6 Q58,10 62,42 Q54,44 50,36 Q50,30 46,28 Q46,20 40,16 Z', CHOC),
  k.eye(28, 23, 3.6),
  k.c(9, 36, 1.6, INK),
]);

const dog = (body: string) =>
  sketch((k) => [
    k.tube('M84,56 Q98,46 92,32', body, 7),
    ...legs(k, [32, 44, 68, 78], 66, 10, body, shade(body)),
    k.R(30, 48, 58, 32, 15, body),
    k.E(32, 36, 25, 23, body),
    k.E(18, 44, 14, 11, cream),
    k.P('M40,18 Q58,16 58,40 Q54,56 45,50 Q40,36 40,18 Z', shade(body, 0.25)),
    k.e(8, 40, 4.5, 3.5, INK),
    k.eye(26, 32, 4),
    k.L('M10,49 Q17,53 23,48', 0.9),
    k.R(38, 54, 17, 7, 3, red),
  ]);

const bird = (body: string, belly: string, beak: string, extra: ReturnType<typeof sketch> | null = null): Draw => ({ o }) => (
  <G>
    {sketch((k) => [
      k.P('M74,58 L98,44 L92,72 Z', body),
      k.P('M16,64 Q18,50 40,54 L80,56 Q92,64 82,82 Q70,95 46,94 Q18,92 16,64 Z', body),
      k.p('M22,74 Q40,88 74,82 Q64,92 46,92 Q26,91 22,74 Z', belly),
      k.C(32, 36, 21, body),
      k.P('M13,34 L-1,42 L15,46 Z', beak),
      k.eye(26, 32, 4.2),
      k.P('M44,64 Q70,56 76,68 Q64,84 46,76 Z', shade(body, 0.14)),
    ])({ o })}
    {extra?.({ o })}
  </G>
);

const flower = (petal: string, tulip = false) =>
  sketch((k) => [
    k.tube('M50,46 V95', green, 5),
    k.P('M50,90 Q24,82 26,56 Q48,64 50,90 Z', green),
    k.P('M50,90 Q76,82 74,60 Q54,66 50,90 Z', green),
    ...(tulip
      ? [k.P('M28,14 L40,24 L50,8 L60,24 L72,14 Q78,52 50,54 Q22,52 28,14 Z', petal)]
      : [...Array.from({ length: 8 }, (_, i) => k.G(`rotate(${i * 45} 50 30)`, [k.E(50, 11, 8, 11, petal)])), k.C(50, 30, 11, yellow)]),
  ]);

const pen = (body: string, tip: string, k0 = 0) => sketch((k) => [k.G(`rotate(${40 + k0} 50 50)`, [k.P('M40,82 L50,103 L60,82 Z', cream), k.p('M46,95 L50,103 L54,95 Z', tip), k.R(40, 6, 20, 77, 3, body), k.R(40, -2, 20, 13, 4, blush), k.l('M50,14 V80', tint(body, 0.4), 4)])]);

/** Food in a bowl, a jar or a tin. */
const tin = sketch((k) => [k.R(16, 22, 68, 75, 8, GREY), k.r(18, 36, 64, 46, 0, red), k.L('M16,36 H84 M16,82 H84'), k.E(50, 24, 34, 11, stone), k.C(50, 59, 15, cream), k.C(50, 60, 9, BRIGHT.orange)]);

export const TOWN_DRAWINGS: Record<string, Draw> = {
  // Shared with home
  '📚': DRAWINGS.books,
  '🌍': DRAWINGS.globe,
  '🎒': DRAWINGS.backpack,
  '🍯': DRAWINGS.honey,
  '🍪': DRAWINGS.cookies,
  '🍬': DRAWINGS.candy,
  '🧻': DRAWINGS.looRoll,
  '🧼': DRAWINGS.soap,
  '🧽': DRAWINGS.sponge,
  '🥛': DRAWINGS.milk,
  '🧃': DRAWINGS.juice,
  '🍞': DRAWINGS.bread,
  '🫖': DRAWINGS.teapot,
  '🥣': DRAWINGS.bowl,
  '🧁': DRAWINGS.cupcake,
  '🥧': DRAWINGS.pie,
  '🎂': DRAWINGS.cake,
  '🍽️': DRAWINGS.plate,
  '⏰': DRAWINGS.alarm,
  '🎧': DRAWINGS.headphones,
  '🧸': DRAWINGS.teddy,
  '⚽': DRAWINGS.ball,
  '🪁': DRAWINGS.kite,
  '🎈': DRAWINGS.balloon,
  '🪴': DRAWINGS.plant,
  '🌻': DRAWINGS.sunflower,
  '🦃': DRAWINGS.turkey,
  '🌽': DRAWINGS.corn,
  '🧺': EMPTY_BASKET,
  // School
  '✏️': pen(yellow, INK),
  '🖊️': pen(blue, blue, 6),
  '🖍️': pen(red, red, -6),
  '🖌️': sketch((k) => [k.G('rotate(40 50 50)', [k.R(44, -4, 12, 62, 5, blue), k.R(41, 54, 18, 16, 2, stone), k.P('M41,70 L59,70 Q64,88 50,104 Q36,88 41,70 Z', pink)])]),
  '📏': sketch((k) => [k.G('rotate(-24 50 66)', [k.R(-2, 52, 104, 28, 4, yellow), k.L('M10,52 V64 M23,52 V60 M36,52 V64 M49,52 V60 M62,52 V64 M75,52 V60 M88,52 V64', 0.8)])]),
  '✂️': sketch((k) => [k.P('M46,58 L30,4 Q40,2 44,12 L58,54 Z', stone), k.P('M54,58 L70,4 Q60,2 56,12 L42,54 Z', tint(stone, 0.3)), k.tube('M44,62 Q16,60 18,78 Q22,96 36,90 Q46,82 46,64', red, 7), k.tube('M56,62 Q84,60 82,78 Q78,96 64,90 Q54,82 54,64', red, 7), k.c(50, 53, 3, INK)]),
  '🎨': sketch((k) => [k.P('M50,20 Q96,22 95,60 Q92,76 76,72 Q62,70 66,84 Q66,97 46,96 Q6,92 5,58 Q8,20 50,20 Z', '#E8BE86'), k.C(28, 42, 7, red), k.C(50, 34, 7, yellow), k.C(73, 44, 7, blue), k.C(21, 63, 7, green), k.C(38, 80, 7, purple)]),
  '🏀': sketch((k) => [k.C(50, 56, 41, orange), k.L('M50,15 V97 M9,56 H91 M21,27 Q46,56 21,85 M79,27 Q54,56 79,85')]),
  '📕': book(red),
  '📗': book(green),
  '📘': book(blue),
  '📙': book(orange),
  '📔': book(purple),
  '📓': book(DARK),
  '📒': book(yellow),
  '📖': sketch((k) => [k.P('M2,34 L50,44 L98,34 L98,90 L50,97 L2,90 Z', blue), k.P('M50,42 Q30,22 7,30 L7,84 Q30,78 50,93 Z', white), k.P('M50,42 Q70,22 93,30 L93,84 Q70,78 50,93 Z', white), k.l('M15,42 Q28,38 41,47 M15,54 Q28,50 41,59 M15,66 Q28,62 41,71 M85,42 Q72,38 59,47 M85,54 Q72,50 59,59', stone, 3)]),
  // Shop
  '🥫': tin,
  '🧂': sketch((k) => [k.P('M28,34 L72,34 L82,88 Q82,97 72,97 L28,97 Q18,97 18,88 Z', GLASS), k.p('M24,62 L76,62 L80,88 Q80,95 72,95 L28,95 Q20,95 20,88 Z', white), k.P('M28,36 Q28,10 50,10 Q72,10 72,36 Z', GREY), k.c(42, 23, 2.2, INK), k.c(50, 18, 2.2, INK), k.c(58, 23, 2.2, INK), k.L('M58,68 Q44,64 43,72 Q48,78 56,79 Q58,88 42,85')]),
  '🍫': sketch((k) => [k.R(18, 8, 64, 60, 4, CHOC), k.L('M50,8 V60 M18,28 H82 M18,48 H82', 0.9), k.P('M14,48 L30,54 L42,46 L58,54 L70,46 L86,50 L86,92 Q86,97 80,97 L20,97 Q14,97 14,92 Z', red), k.R(26, 66, 48, 18, 4, cream)]),
  '🥨': sketch((k) => [k.tube('M30,92 L66,46 Q84,22 88,46 Q88,72 50,78 Q12,72 12,46 Q16,22 34,46 L70,92', '#B8713A', 11), k.l('M22,36 L25,39 M78,36 L75,39 M36,72 L40,74 M62,73 L66,71 M50,64 L51,67', white, 4)]),
  '🧀': sketch((k) => [k.P('M4,62 L70,22 Q96,30 96,54 L96,92 L4,92 Z', yellow), k.P('M4,62 L96,54 L96,92 L4,92 Z', '#FFD96B'), k.C(28, 78, 7, shade(yellow)), k.C(56, 70, 5.5, shade(yellow)), k.C(76, 82, 6.5, shade(yellow))]),
  '🥚': sketch((k) => [k.P('M50,14 Q74,18 82,60 Q82,97 50,97 Q18,97 18,60 Q26,18 50,14 Z', '#FBE9D2'), k.gleam(37, 40, 7), k.c(62, 74, 2.5, shade('#FBE9D2')), k.c(54, 84, 2, shade('#FBE9D2')), k.c(68, 60, 2, shade('#FBE9D2'))]),
  '🧈': sketch((k) => [k.E(50, 88, 46, 9, white), k.P('M14,54 L28,40 L86,40 L86,70 L74,84 L14,84 Z', '#FFE07A'), k.L('M14,54 L74,54 L86,40 M74,54 V84'), k.L('M34,54 V84', 0.7)]),
  '🍦': sketch((k) => [k.P('M28,54 L72,54 L52,97 Q50,99 48,97 Z', CRUST), k.L('M36,56 L56,86 M50,56 L60,76 M64,56 L44,86 M50,56 L40,76', 0.6), k.P('M22,52 Q18,38 32,36 Q28,22 44,20 Q46,8 58,4 Q56,16 66,22 Q74,28 68,36 Q82,38 78,52 Q74,60 50,60 Q26,60 22,52 Z', cream), k.L('M34,37 Q50,46 66,34 M44,22 Q54,28 64,22', 0.7)]),
  '🥐': sketch((k) => [k.P('M4,82 Q2,50 24,36 Q50,18 76,36 Q98,50 96,82 Q88,92 80,80 Q70,62 50,62 Q30,62 20,80 Q12,92 4,82 Z', CRUST), k.L('M24,36 L34,65 M42,27 L45,62 M58,27 L55,62 M76,36 L66,65 M10,56 L24,73 M90,56 L76,73')]),
  '🥯': sketch((k) => [k.C(50, 58, 39, CRUST), k.C(50, 56, 11, cream), k.l('M30,38 L33,42 M52,28 L50,32 M70,42 L66,45 M28,64 L32,64 M68,72 L64,70 M46,82 L48,79 M76,58 L72,58', cream, 4)]),
  '🥖': sketch((k) => [k.G('rotate(-24 50 66)', [k.R(-3, 50, 106, 32, 16, CRUST), k.l('M16,58 L28,74 M36,56 L48,74 M56,56 L68,74 M76,56 L86,72', cream, 5)])]),
  '🍚': sketch((k) => [k.P('M14,52 Q18,24 36,30 Q50,14 64,30 Q82,24 86,52 Z', white), k.P('M6,52 L94,52 Q90,88 62,90 L62,97 L38,97 L38,90 Q10,88 6,52 Z', blue), k.l('M12,64 Q50,72 88,64', white, 4)]),
  '🥜': sketch((k) => [k.G('rotate(28 50 54)', [k.P('M50,4 Q76,8 70,36 Q66,48 72,60 Q80,97 50,97 Q20,97 28,60 Q34,48 30,36 Q24,8 50,4 Z', '#D9A566'), k.l('M42,18 V32 M56,16 V30 M40,66 V84 M52,62 V88 M62,68 V82', shade('#D9A566', 0.25), 3)])]),
  '🍎': apple,
  '🍌': sketch((k) => [k.P('M22,10 L32,8 Q34,58 90,72 L94,80 Q40,104 18,52 Q14,28 22,10 Z', yellow), k.p('M22,10 L32,8 L32,17 L20,19 Z', CHOC), k.L('M26,24 Q32,72 86,78', 0.7)]),
  '🍊': sketch((k) => [k.C(50, 60, 37, orange), k.P('M52,24 Q66,6 80,16 Q74,32 52,24 Z', green), k.L('M50,26 V18', 1.4), k.gleam(34, 46, 6), k.c(60, 74, 2, shade(orange)), k.c(68, 60, 2, shade(orange)), k.c(48, 82, 2, shade(orange))]),
  '🍉': sketch((k) => [k.P('M4,44 L96,44 Q92,96 50,97 Q8,96 4,44 Z', green), k.p('M11,44 L89,44 Q84,87 50,88 Q16,87 11,44 Z', cream), k.P('M16,44 L84,44 Q80,82 50,82 Q20,82 16,44 Z', red), k.l('M34,55 L35,59 M50,55 V59 M66,55 L65,59 M42,68 L43,71 M58,68 L57,71', INK, 4)]),
  '🥕': sketch((k) => [k.G('rotate(35 50 50)', [k.P('M44,26 Q26,14 32,-2 Q44,6 48,22 Q46,2 54,-6 Q60,6 54,22 Q62,6 72,2 Q74,16 56,26 Z', green), k.P('M32,34 Q34,22 50,22 Q66,22 68,34 Q64,78 50,102 Q36,78 32,34 Z', orange), k.L('M36,44 H48 M54,56 H63 M40,68 H50', 0.8)])]),
  '🛍️': sketch((k) => [k.tube('M34,40 Q34,10 50,10 Q66,10 66,40', WOOD, 3), k.P('M14,34 L86,34 L92,97 L8,97 Z', pink), k.P('M50,54 L55,66 L68,66 L58,74 L62,86 L50,79 L38,86 L42,74 L32,66 L45,66 Z', yellow)]),
  '🛒': sketch((k) => [k.tube('M2,16 L18,16 L32,72 L86,72', GREY, 4), k.P('M20,26 L96,26 L86,62 L30,62 Z', '#CFE3F2'), k.L('M24,38 H92 M27,50 H89 M42,26 L46,62 M58,26 V62 M76,26 L72,62', 0.7), k.C(40, 88, 9, DARK), k.C(80, 88, 9, DARK), k.c(40, 88, 3, stone), k.c(80, 88, 3, stone), k.R(-2, 11, 16, 9, 4, red)]),
  // Bakery
  '🍓': sketch((k) => [k.P('M50,97 Q14,74 14,44 Q18,26 50,30 Q82,26 86,44 Q86,74 50,97 Z', red), k.P('M50,34 L30,44 L34,28 L20,20 L40,18 L50,6 L60,18 L80,20 L66,28 L70,44 Z', green), k.l('M34,52 V55 M50,50 V53 M66,52 V55 M42,66 V69 M58,66 V69 M50,80 V83', yellow, 4)]),
  '🫙': sketch((k) => [k.P('M22,34 L78,34 Q86,40 86,50 L86,88 Q86,97 76,97 L24,97 Q14,97 14,88 L14,50 Q14,40 22,34 Z', GLASS), k.p('M17,54 L83,54 L83,88 Q83,94 76,94 L24,94 Q17,94 17,88 Z', '#D8365B'), k.R(20, 18, 60, 18, 5, red), k.R(30, 60, 40, 22, 4, cream), k.c(50, 71, 6, red)]),
  '🌾': sketch((k) => [k.P('M20,34 Q14,26 24,18 L76,18 Q86,26 80,34 Q94,66 86,97 L14,97 Q6,66 20,34 Z', cream), k.L('M20,34 Q50,42 80,34'), k.tube('M50,90 V54', '#D9A441', 2.5), ...[0, 1, 2].flatMap((i) => [k.G(`rotate(-35 44 ${60 + i * 9})`, [k.e(44, 60 + i * 9, 3.5, 6, '#E9B949')]), k.G(`rotate(35 56 ${60 + i * 9})`, [k.e(56, 60 + i * 9, 3.5, 6, '#E9B949')])]), k.e(50, 51, 3.5, 6, '#E9B949')]),
  '🫓': sketch((k) => [k.E(50, 78, 45, 18, '#F3DDB3'), k.p('M12,74 Q50,56 88,74 Q70,66 50,66 Q30,66 12,74 Z', white), k.c(38, 78, 3, sand), k.c(60, 82, 3.5, sand)]),
  '🍰': sketch((k) => [k.E(50, 90, 46, 7, white), k.P('M10,46 L74,24 Q92,30 92,46 L92,86 L10,86 Z', cream), k.P('M10,46 L74,24 Q92,30 92,46 Z', white), k.P('M10,46 L92,46 L92,56 L10,56 Z', white), k.l('M12,70 H90', pink, 6), k.P('M58,28 Q48,20 56,12 Q66,4 76,12 Q82,20 72,28 Q65,34 58,28 Z', red)]),
  '🍩': donut,
  '🍮': sketch((k) => [k.E(50, 88, 46, 9, white), k.P('M28,40 L72,40 L84,84 Q50,92 16,84 Z', yellow), k.P('M28,40 Q50,28 72,40 L76,56 Q70,66 64,56 Q56,68 48,58 Q40,68 34,57 Q28,64 24,56 Z', '#A65B2A')]),
  '🧇': sketch((k) => [k.R(10, 18, 80, 79, 14, CRUST), ...[24, 47, 70].flatMap((y) => [22, 43, 64].map((x) => k.r(x, y, 14, 15, 3, shade(CRUST)))), k.P('M34,42 L60,38 L66,56 L40,60 Z', '#FFE07A')]),
  '🥞': sketch((k) => [k.E(50, 90, 47, 7, white), ...[78, 64, 50].map((y) => k.R(12, y, 76, 15, 7, CRUST)), k.P('M18,50 Q50,38 82,50 Q82,62 74,58 Q74,76 66,72 Q62,56 50,60 Q38,64 36,58 Q30,70 26,60 Q18,60 18,50 Z', '#C9772E'), k.R(38, 36, 24, 12, 3, '#FFE07A')]),
  '🍝': sketch((k) => [k.E(50, 86, 46, 11, white), k.P('M14,80 Q14,42 50,42 Q86,42 86,80 Q50,92 14,80 Z', '#F6D27A'), k.L('M22,76 Q30,54 46,64 Q60,74 72,58 M30,82 Q44,66 58,80 Q68,82 78,72', 0.8), k.P('M32,48 Q50,28 68,48 Q62,60 50,56 Q38,60 32,48 Z', CHOC)]),
  '🍲': sketch((k) => [k.R(-1, 52, 14, 12, 5, red), k.R(87, 52, 14, 12, 5, red), k.P('M8,46 L92,46 L88,84 Q86,97 72,97 L28,97 Q14,97 12,84 Z', red), k.E(50, 46, 42, 13, '#B7C957'), k.C(36, 44, 6, orange), k.C(58, 48, 6, pink), k.C(66, 40, 4.5, tint(green, 0.4))]),
  '🥴': sketch((k) => [k.P('M8,92 Q2,72 20,66 Q22,42 44,46 Q60,28 72,50 Q92,52 86,70 Q100,80 92,94 Q50,100 8,92 Z', '#C9A877'), k.C(38, 64, 6, white), k.C(60, 62, 8, white), k.eye(39, 65, 3), k.eye(58, 60, 4), k.L('M36,80 Q42,74 48,80 Q54,86 62,79')]),
  // Park
  '🪣': sketch((k) => [k.tube('M12,40 Q14,4 50,4 Q86,4 88,40', GREY, 3), k.P('M8,40 L92,40 L80,92 Q78,97 72,97 L28,97 Q22,97 20,92 Z', red), k.E(50, 40, 42, 10, sand), k.P('M50,56 L55,67 L67,68 L58,76 L61,87 L50,81 L39,87 L42,76 L33,68 L45,67 Z', yellow)]),
  '🐚': sketch((k) => [k.P('M50,92 L36,97 L30,86 Q2,66 10,42 Q18,22 34,28 Q50,10 66,28 Q82,22 90,42 Q98,66 70,86 L64,97 Z', blush), k.L('M50,90 V22 M46,88 L26,32 M54,88 L74,32 M40,88 L12,52 M60,88 L88,52', 0.8)]),
  '🦀': sketch((k) => [k.L('M22,78 L8,90 M28,84 L18,97 M78,78 L92,90 M72,84 L82,97', 2), k.tube('M22,62 Q6,56 12,40', red, 4), k.tube('M78,62 Q94,56 88,40', red, 4), k.P('M12,42 Q-4,30 8,14 L14,26 L24,14 Q32,32 12,42 Z', red), k.P('M88,42 Q104,30 92,14 L86,26 L76,14 Q68,32 88,42 Z', red), k.L('M40,50 V38 M60,50 V38', 1.6), k.C(40, 34, 7, white), k.C(60, 34, 7, white), k.eye(40, 34, 4), k.eye(60, 34, 4), k.E(50, 68, 34, 23, red), k.smile(50, 66, 8), k.e(30, 66, 5, 3.5, blush), k.e(70, 66, 5, 3.5, blush)]),
  '🐸': sketch((k) => [k.P('M8,94 Q0,68 24,64 L34,94 Z', '#6CB653'), k.P('M92,94 Q100,68 76,64 L66,94 Z', '#6CB653'), k.E(50, 74, 32, 23, '#7CC75F'), k.e(50, 82, 20, 14, '#CDEBC0'), k.C(32, 24, 13, '#7CC75F'), k.C(68, 24, 13, '#7CC75F'), k.E(50, 44, 34, 23, '#7CC75F'), k.c(32, 25, 8, white), k.c(68, 25, 8, white), k.eye(32, 25, 5), k.eye(68, 25, 5), k.smile(50, 48, 12)]),
  '🐿️': sketch((k) => [k.P('M62,92 Q98,92 94,54 Q90,16 66,20 Q52,26 62,42 Q78,44 72,62 Z', '#D08A4E'), k.P('M30,54 Q62,44 66,76 Q66,97 46,97 L26,97 Q20,72 30,54 Z', '#C27A42'), k.p('M30,62 Q44,62 42,80 Q38,94 28,94 Q24,76 30,62 Z', cream), k.P('M38,20 L42,4 L52,18 Z', '#C27A42'), k.E(36, 36, 23, 20, '#C27A42'), k.e(24, 43, 10, 7, cream), k.c(14, 38, 3, INK), k.eye(31, 32, 4), k.C(20, 66, 8, CHOC)]),
  '🐦': bird('#5AA7E0', white, yellow),
  '🥪': sketch((k) => [k.P('M4,82 L50,34 L96,82 Z', cream), k.L('M4,82 L50,34 L96,82', 2.2), k.P('M4,82 L96,82 Q88,92 80,86 Q70,94 60,87 Q50,95 40,87 Q30,94 20,86 Q12,92 4,82 Z', green), k.R(6, 87, 88, 6, 3, yellow), k.R(4, 91, 92, 8, 3, CRUST)]),
  '🐕': dog('#D9A066'),
  '🦋': sketch((k) => [k.P('M48,48 Q30,2 8,16 Q0,42 26,52 Q8,64 20,84 Q40,90 49,58 Z', purple), k.P('M52,48 Q70,2 92,16 Q100,42 74,52 Q92,64 80,84 Q60,90 51,58 Z', purple), k.c(24, 30, 7, yellow), k.c(76, 30, 7, yellow), k.c(28, 70, 5, pink), k.c(72, 70, 5, pink), k.L('M48,30 Q42,16 36,14 M52,30 Q58,16 64,14', 0.9), k.R(45, 28, 10, 48, 5, DARK)]),
  '🐝': sketch((k) => [k.G('rotate(-20 46 30)', [k.E(46, 26, 13, 20, GLASS)]), k.G('rotate(24 66 30)', [k.E(66, 28, 12, 18, GLASS)]), k.E(52, 62, 40, 26, yellow), k.l('M54,38 V86 M70,42 V82', INK, 8), k.L('M52,36 Q92,34 92,62 Q92,88 52,88 Q12,88 12,62 Q12,36 52,36'), k.eye(27, 58, 5), k.smile(26, 69, 5), k.L('M26,38 Q20,26 14,26 M34,36 Q32,22 26,18', 0.9)]),
  '🌷': flower(pink, true),
  '🌼': flower(white),
  // Farm
  '🥬': sketch((k) => [k.P('M50,97 Q6,92 8,56 Q2,40 18,34 Q22,14 40,20 Q50,6 62,20 Q80,14 82,34 Q98,40 92,56 Q94,92 50,97 Z', '#8ED07A'), k.P('M50,95 Q26,84 28,58 Q34,36 50,36 Q66,36 72,58 Q74,84 50,95 Z', '#C3E9AE'), k.L('M50,92 V48 M50,72 L38,60 M50,66 L62,54', 0.8)]),
  '🐈': sketch((k) => [k.tube('M82,62 Q100,48 88,28', '#F2A65A', 7), ...legs(k, [34, 46, 68, 78], 68, 9, '#F2A65A', cream), k.R(30, 50, 58, 32, 15, '#F2A65A'), k.l('M58,51 V62 M68,51 V64 M78,53 V62', shade('#F2A65A', 0.2), 4), k.P('M10,34 L10,8 L28,20 Z', '#F2A65A'), k.P('M54,34 L54,8 L38,20 Z', '#F2A65A'), k.E(32, 38, 25, 21, '#F2A65A'), k.eye(23, 36, 4), k.eye(41, 36, 4), k.c(32, 43, 2.6, pink), k.smile(32, 47, 5), k.L('M12,44 L0,42 M12,48 L1,51 M52,44 L64,42', 0.6)]),
  '🐎': horse,
  '🐄': cow,
  '🐓': sketch((k) => [k.P('M66,58 Q66,14 86,10 Q98,16 90,30 Q102,34 96,48 Q100,64 78,74 Z', '#2F8F83'), k.L('M44,88 V97 M56,88 V97 M36,97 H46 M50,97 H60', 1.5), k.P('M22,42 Q18,18 34,16 Q52,18 50,46 Q70,46 78,60 Q78,90 50,90 Q22,88 22,42 Z', '#C9622F'), k.p('M24,40 Q36,50 49,40 Q52,62 40,62 Q28,60 24,40 Z', '#F2B04A'), k.P('M26,19 Q18,6 28,7 Q32,-3 38,5 Q48,0 45,18 Z', red), k.P('M23,31 L7,37 L23,43 Z', yellow), k.P('M22,43 Q15,54 23,58 Q31,53 27,44 Z', red), k.eye(33, 31, 4), k.P('M46,62 Q66,56 70,68 Q60,80 46,74 Z', CHOC)]),
  '🐔': hen,
  '🐥': chick('#FFD84F'),
  '🐤': chick('#FFE27A'),
  '🐖': sketch((k) => [k.L('M92,54 Q101,48 96,42 Q90,42 94,50', 1), ...legs(k, [30, 44, 68, 80], 72, 11, '#F5A9B8', shade('#F5A9B8', 0.3)), k.E(62, 60, 34, 25, '#F5A9B8'), k.P('M12,34 L8,16 L28,24 Z', shade('#F5A9B8', 0.12)), k.P('M50,34 L54,16 L36,24 Z', shade('#F5A9B8', 0.12)), k.C(31, 46, 25, '#F5A9B8'), k.E(26, 53, 12, 9, shade('#F5A9B8', 0.12)), k.c(22, 53, 2, INK), k.c(30, 53, 2, INK), k.eye(19, 40, 4), k.eye(37, 40, 4), k.L('M20,64 Q27,69 34,63', 0.8)]),
  '🐑': sketch((k) => [...legs(k, [34, 46, 68, 78], 74, 8, DARK, INK), k.P('M30,42 Q36,26 50,32 Q62,22 72,33 Q88,30 90,46 Q101,56 91,68 Q90,84 74,81 Q62,91 51,82 Q36,86 32,72 Q20,58 30,42 Z', white), k.P('M8,40 Q-2,40 2,50 Q8,54 14,47 Z', DARK), k.P('M44,40 Q54,40 50,50 Q44,54 38,47 Z', DARK), k.E(26, 49, 16, 21, '#5E6673'), k.P('M10,36 Q10,24 20,26 Q28,18 34,26 Q44,26 42,37 Q26,44 10,36 Z', white), k.eye(20, 47, 3.6), k.eye(32, 47, 3.6), k.smile(26, 60, 4)]),
  '🐐': sketch((k) => [k.P('M88,48 L100,38 L94,58 Z', cream), ...legs(k, [34, 45, 68, 78], 66, 8, cream, DARK), k.R(30, 44, 60, 30, 14, cream), k.P('M18,20 Q12,2 26,2 Q22,10 28,18 Z', WOOD), k.P('M36,20 Q46,2 54,10 Q44,10 42,22 Z', WOOD), k.P('M10,30 Q-2,28 0,38 Q8,42 14,37 Z', cream), k.P('M46,30 Q58,28 56,38 Q48,42 42,37 Z', cream), k.P('M12,30 Q14,16 28,16 Q44,16 44,30 L39,54 Q28,62 17,54 Z', cream), k.P('M22,58 L34,58 L28,72 Z', white), k.eye(21, 33, 3.6), k.eye(36, 33, 3.6), k.c(28, 47, 3, blush), k.smile(28, 52, 4)]),
  '🦆': bird('#B98A5A', cream, orange, sketch((k) => [k.P('M12,30 Q16,14 32,15 Q50,16 53,36 Q50,52 40,55 Q24,56 16,48 Q10,40 12,30 Z', '#2F9E6E'), k.P('M13,34 L-3,41 L15,47 Z', orange), k.l('M20,54 Q34,60 46,54', white, 4), k.eye(26, 31, 4.2)])),
  '🐇': sketch((k) => [k.C(90, 74, 8, white), k.E(64, 74, 28, 22, '#E9DCCF'), k.G('rotate(14 38 26)', [k.E(38, 18, 7, 20, '#E9DCCF')]), k.G('rotate(-6 26 26)', [k.E(26, 18, 7, 20, '#E9DCCF'), k.e(26, 19, 3, 13, blush)]), k.E(28, 52, 23, 20, '#E9DCCF'), k.E(44, 92, 14, 6, '#E9DCCF'), k.E(74, 92, 16, 6, '#E9DCCF'), k.eye(21, 48, 4.2), k.c(7, 54, 3, pink), k.L('M9,59 Q14,64 19,60', 0.8)]),
  '🚜': sketch((k) => [k.R(52, 8, 38, 7, 3, DARK), k.R(56, 12, 32, 36, 2, GLASS), k.tube('M22,42 V20', GREY, 4), k.P('M4,46 Q4,42 10,42 L52,42 L56,46 L90,46 L90,76 L4,76 Z', green), k.R(-1, 54, 8, 14, 2, yellow), k.l('M16,52 H42 M16,60 H42', shade(green), 3), k.C(70, 70, 27, DARK), k.C(70, 70, 14, yellow), k.C(22, 80, 17, DARK), k.C(22, 80, 8, yellow)]),
};
/** Hay for the farm, which the bakery's sack of flour shares an emoji with. */
export const HAY: Draw = sketch((k) => [k.R(6, 48, 88, 48, 9, '#E9BD4F'), k.L('M32,48 V96 M68,48 V96', 1.4), k.l('M14,60 L24,58 M42,58 L56,62 M76,60 L86,57 M14,78 L24,82 M44,80 L58,76 M76,78 L88,82', shade('#E9BD4F'), 3), k.L('M16,48 L10,38 M40,48 L44,36 M60,48 L56,38 M84,48 L92,38', 0.8)]);

/** The sky and garden outside. */
export const SCENERY = {
  sun: sketch((k) => [...Array.from({ length: 8 }, (_, i) => k.G(`rotate(${i * 45} 50 50)`, [k.P('M43,18 L50,2 L57,18 Z', yellow)])), k.C(50, 50, 28, yellow), k.gleam(40, 40, 5)]),
  moon: sketch((k) => [k.P('M62,6 Q24,12 24,50 Q24,88 64,94 Q84,90 92,72 Q60,76 54,48 Q50,20 62,6 Z', '#FFE27A')]),
  cloud: sketch((k) => [k.P('M22,78 Q2,76 6,58 Q10,44 26,48 Q32,24 54,28 Q74,30 76,48 Q96,46 96,62 Q95,78 78,78 Z', white)]),
  tree: sketch((k) => [k.R(43, 62, 14, 35, 3, WOOD), k.P('M50,4 Q72,4 74,22 Q94,28 88,48 Q84,70 50,70 Q16,70 12,48 Q6,28 26,22 Q28,4 50,4 Z', '#62B56B'), k.gleam(34, 26, 5)]),
  tulip: flower(pink, true),
  clock: DRAWINGS.clock,
  rainbow: sketch((k) => [k.l('M10,84 Q10,24 50,24 Q90,24 90,84', red, 9), k.l('M19,84 Q19,33 50,33 Q81,33 81,84', yellow, 9), k.l('M28,84 Q28,42 50,42 Q72,42 72,84', green, 9), k.l('M37,84 Q37,51 50,51 Q63,51 63,84', blue, 9)]),
  house: sketch((k) => [k.R(18, 46, 64, 51, 2, cream), k.P('M6,50 L50,10 L94,50 Z', red), k.R(42, 66, 16, 31, 2, WOOD), k.R(24, 58, 13, 13, 1, sky), k.R(63, 58, 13, 13, 1, sky)]),
  butterfly: TOWN_DRAWINGS['🦋'],
  sunflower: DRAWINGS.sunflower,
} satisfies Record<string, Draw>;
