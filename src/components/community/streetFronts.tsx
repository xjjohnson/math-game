import { memo, type ReactNode } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { House } from '@/components/streetDrawings';
import { BRIGHT, INK, shade, SOFT, tint } from '@/constants/artStyle';
import { FOUNTAIN, FRONTS } from '@/utils/townStreet';
import type { LotKind } from '@/utils/townLayout';

/**
 * The town's buildings seen from the street, in the same style as the house on the first screen
 * (streetDrawings.tsx). Each fills its box in FRONTS and stands on its bottom edge; the words on
 * the signs are put on top as text (SIGNS), so they use the game's own letters.
 */

const O = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const TRIM = SOFT.white;
const GLASS = '#CBEBFA';
const LIT = '#FFE79A';
const DARK = '#7A5138';

const R = (x: number, y: number, w: number, h: number, r: number, fill: string) => <Rect x={x} y={y} width={w} height={h} rx={r} fill={fill} {...O} />;
const P = (d: string, fill = 'none') => <Path d={d} fill={fill} {...O} />;
const C = (x: number, y: number, r: number, fill: string) => <Circle cx={x} cy={y} r={r} fill={fill} {...O} />;
/** A colored line without an outline. */
const L = (d: string, color: string, width: number) => <Path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />;

/** The sign on each front: its words, middle, top, width, and colors. */
export const SIGNS: Partial<Record<LotKind, { text: string; x: number; y: number; w: number; color: string; ink: string }>> = {
  school: { text: 'School', x: 181, y: 193, w: 132, color: TRIM, ink: INK },
  shop: { text: 'Shop', x: 156, y: 49, w: 100, color: BRIGHT.red, ink: '#FFFFFF' },
  bakery: { text: 'Bakery', x: 162, y: 147, w: 128, color: TRIM, ink: INK },
  library: { text: 'Library', x: 180, y: 108, w: 136, color: TRIM, ink: INK },
  park: { text: 'Park', x: 190, y: 52, w: 128, color: TRIM, ink: INK },
  pool: { text: 'Pool', x: 106, y: 112, w: 116, color: BRIGHT.blue, ink: '#FFFFFF' },
  farm: { text: 'Farm', x: 180, y: 142, w: 116, color: TRIM, ink: INK },
  soon: { text: 'Coming soon', x: 140, y: 62, w: 196, color: TRIM, ink: INK },
  wash: { text: 'Car wash', x: 160, y: 22, w: 164, color: BRIGHT.pink, ink: '#FFFFFF' },
  pump: { text: 'Gas', x: 125, y: 14, w: 96, color: BRIGHT.red, ink: '#FFFFFF' },
};
export const SIGN_H = 38;

interface Look {
  open: boolean;
  night: boolean;
}

function Pane({ x, y, w, h, night }: { x: number; y: number; w: number; h: number; night: boolean }) {
  return (
    <G>
      {R(x - 5, y - 5, w + 10, h + 10, 5, TRIM)}
      {R(x, y, w, h, 3, night ? LIT : GLASS)}
      {P(`M${x + w / 2},${y} V${y + h} M${x},${y + h / 2} H${x + w}`)}
    </G>
  );
}

/** A door in its frame; it swings open onto a warm room when someone goes in. */
function Door({ kind, color, double = false, open, night }: { kind: LotKind; color: string; double?: boolean } & Look) {
  const { x, y, w, h } = FRONTS[kind].door!;
  const glass = night ? LIT : GLASS;
  return (
    <G>
      {R(x - 7, y - 7, w + 14, h + 7, 5, TRIM)}
      {R(x, y, w, h, 3, open ? DARK : color)}
      {open ? (
        <G>
          <Path d={`M${x + 2},${y + h - 2} L${x + 14},${y + h * 0.74} L${x + w - 14},${y + h * 0.74} L${x + w - 2},${y + h - 2} Z`} fill={SOFT.sand} />
          <Circle cx={x + w / 2} cy={y + h * 0.3} r={w * 0.2} fill={BRIGHT.yellow} opacity={0.6} />
          {P(`M${x},${y} L${x + 14},${y + 9} V${y + h - 1} L${x},${y + h} Z`, shade(color))}
          {double ? P(`M${x + w},${y} L${x + w - 14},${y + 9} V${y + h - 1} L${x + w},${y + h} Z`, shade(color)) : null}
        </G>
      ) : double ? (
        <G>
          {P(`M${x + w / 2},${y} V${y + h}`)}
          {[x + 8, x + w / 2 + 8].map((gx) => (
            <Rect key={gx} x={gx} y={y + 12} width={w / 2 - 16} height={42} rx={8} fill={glass} {...O} />
          ))}
          {C(x + w / 2 - 7, y + 76, 3.5, BRIGHT.yellow)}
          {C(x + w / 2 + 7, y + 76, 3.5, BRIGHT.yellow)}
        </G>
      ) : (
        <G>
          {R(x + 10, y + 12, w - 20, 46, 12, glass)}
          {C(x + w - 9, y + 76, 3.5, BRIGHT.yellow)}
        </G>
      )}
      {R(x - 12, y + h - 7, w + 24, 8, 3, SOFT.stone)}
    </G>
  );
}

/** A striped awning with a scalloped edge. */
function Awning({ x, y, w, n, color }: { x: number; y: number; w: number; n: number; color: string }) {
  const k = w / n;
  return (
    <G>
      {Array.from({ length: n }, (_, i) => (
        <Path key={i} d={`M${x + i * k},${y} h${k} v26 q${-k / 2},18 ${-k},0 Z`} fill={i % 2 ? TRIM : color} {...O} />
      ))}
    </G>
  );
}

function Flowers({ x, y, n = 3 }: { x: number; y: number; n?: number }) {
  const colors = [BRIGHT.pink, BRIGHT.yellow, BRIGHT.purple, BRIGHT.red];
  return (
    <G>
      {Array.from({ length: n }, (_, i) => (
        <G key={i}>
          {L(`M${x + 14 + i * 22},${y} v-16`, '#4E9B57', 4)}
          {C(x + 14 + i * 22, y - 20, 8, colors[i % 4])}
          <Circle cx={x + 14 + i * 22} cy={y - 20} r={2.6} fill={i % 4 === 1 ? BRIGHT.orange : BRIGHT.yellow} />
        </G>
      ))}
      {R(x, y - 4, n * 22 + 6, 17, 4, SOFT.wood)}
    </G>
  );
}

/** Wavy roof tiles here and there. */
const tiles = (at: [number, number][], color: string) => <G>{at.map(([x, y]) => <G key={`${x}-${y}`}>{L(`M${x},${y} q14,10 28,0 q14,10 28,0`, shade(color, 0.22), 3.5)}</G>)}</G>;

function School(look: Look) {
  const wall = '#F6C9A0';
  const roof = '#4C80C9';
  return (
    <G>
      {R(16, 180, 330, 209, 4, wall)}
      <Path d="M18,196 H344 V182 H18 Z" fill={shade(wall, 0.12)} />
      {L('M18,352 H344', shade(wall), 3)}
      {P('M296,128 V38')}
      {P('M296,38 h46 l-12,14 l12,14 h-46 Z', BRIGHT.red)}
      {P('M2,184 L36,128 H326 L360,184 Z', roof)}
      {tiles([[46, 156], [262, 156], [70, 140]], roof)}
      {R(136, 60, 90, 124, 3, '#FFE3B8')}
      {P('M124,64 L181,12 L238,64 Z', roof)}
      {C(181, 100, 25, TRIM)}
      {P('M181,100 V85 M181,100 H191')}
      <Pane x={40} y={248} w={64} h={58} night={look.night} />
      <Pane x={258} y={248} w={64} h={58} night={look.night} />
      <Flowers x={36} y={360} />
      <Flowers x={256} y={360} />
      <Door kind="school" color={BRIGHT.blue} double {...look} />
    </G>
  );
}

function Shop(look: Look) {
  const wall = SOFT.mint;
  return (
    <G>
      {R(16, 30, 280, 251, 4, wall)}
      {L('M18,248 H294', shade(wall), 3)}
      {R(6, 12, 300, 26, 7, BRIGHT.green)}
      <Pane x={38} y={54} w={44} h={30} night={look.night} />
      <Pane x={230} y={54} w={44} h={30} night={look.night} />
      {R(36, 152, 140, 86, 4, TRIM)}
      {R(42, 158, 128, 74, 3, look.night ? LIT : GLASS)}
      {/* The window display */}
      {R(54, 200, 22, 32, 4, BRIGHT.red)}
      {C(92, 219, 12, BRIGHT.orange)}
      {R(110, 200, 22, 32, 4, BRIGHT.yellow)}
      {C(150, 219, 12, BRIGHT.purple)}
      <Awning x={22} y={104} w={268} n={8} color={BRIGHT.red} />
      <Door kind="shop" color={BRIGHT.purple} {...look} />
      {/* Crates of apples and melons out front */}
      {[36, 104].map((x, c) => (
        <G key={x}>
          {[12, 30, 48].map((d) => (
            <Circle key={d} cx={x + d} cy={246} r={10} fill={c ? '#6CC070' : BRIGHT.red} {...O} />
          ))}
          {R(x, 249, 60, 32, 4, SOFT.wood)}
          {L(`M${x + 8},265 h44`, shade(SOFT.wood), 3)}
        </G>
      ))}
    </G>
  );
}

function Bakery(look: Look) {
  const wall = '#FFE3B8';
  const roof = '#C98A5B';
  return (
    <G>
      {R(230, 24, 36, 70, 3, '#B57355')}
      {R(224, 16, 48, 15, 4, '#C98A6B')}
      {R(22, 136, 280, 213, 4, wall)}
      <Path d="M24,152 H300 V138 H24 Z" fill={shade(wall, 0.12)} />
      {P('M6,140 L58,64 H266 L318,140 Z', roof)}
      {tiles([[52, 116], [214, 116], [70, 92]], roof)}
      {/* A big loaf up on the roof */}
      {P('M124,82 q0,-48 38,-48 q38,0 38,48 q0,12 -12,12 h-52 q-12,0 -12,-12 Z', '#F2B45F')}
      {P('M144,54 l10,14 M162,48 l10,16 M180,54 l8,13')}
      <Door kind="bakery" color={BRIGHT.pink} {...look} />
      {R(136, 226, 144, 86, 4, TRIM)}
      {R(142, 232, 132, 74, 3, look.night ? LIT : GLASS)}
      {P('M142,276 H274')}
      {[162, 192, 224, 254].map((x, i) =>
        i % 2 ? (
          <Path key={x} d={`M${x - 12},275 q0,-24 12,-24 q12,0 12,24 Z`} fill="#EC9A4B" {...O} />
        ) : (
          <G key={x}>
            <Circle cx={x} cy={258} r={10} fill={SOFT.blush} {...O} />
            <Path d={`M${x - 10},275 l-4,-13 h28 l-4,13 Z`} fill={BRIGHT.purple} {...O} />
          </G>
        ),
      )}
      {[166, 208, 250].map((x) => (
        <Ellipse key={x} cx={x} cy={298} rx={14} ry={7} fill="#F2B45F" {...O} />
      ))}
      <Awning x={130} y={190} w={156} n={5} color={BRIGHT.orange} />
      {R(140, 328, 134, 15, 4, SOFT.wood)}
    </G>
  );
}

function Library(look: Look) {
  const wall = '#DCCBF5';
  const roof = BRIGHT.purple;
  return (
    <G>
      {R(20, 100, 320, 213, 4, wall)}
      <Path d="M22,116 H338 V102 H22 Z" fill={shade(wall, 0.12)} />
      {P('M4,102 L180,10 L356,102 Z', roof)}
      {P('M44,94 L180,24 L316,94 Z', tint(roof, 0.35))}
      {/* An open book over the door */}
      {P('M144,86 q18,-13 36,0 q18,-13 36,0 v-28 q-18,-13 -36,0 q-18,-13 -36,0 Z', TRIM)}
      {P('M180,86 v-28')}
      {[42, 108, 238, 304].map((x) => (
        <G key={x}>
          {R(x - 2, 158, 20, 150, 3, TRIM)}
          {R(x - 7, 150, 30, 9, 3, TRIM)}
          {R(x - 9, 304, 34, 9, 3, TRIM)}
        </G>
      ))}
      <Pane x={71} y={180} w={26} h={72} night={look.night} />
      <Pane x={267} y={180} w={26} h={72} night={look.night} />
      <Door kind="library" color="#D9743C" double {...look} />
    </G>
  );
}

function Fence({ x, w, y = 0 }: { x: number; w: number; y?: number }) {
  const n = Math.max(2, Math.round(w / 26));
  const step = w / n;
  return (
    <G>
      {[232, 264].map((ry) => (
        <G key={ry}>{R(x, ry + y, w, 9, 3, TRIM)}</G>
      ))}
      {Array.from({ length: n }, (_, i) => (
        <Path key={i} d={`M${x + i * step + 5},${298 + y} v-74 l${step / 2 - 5},-12 l${step / 2 - 5},12 v74 Z`} fill={TRIM} {...O} />
      ))}
    </G>
  );
}

function ParkGate({ open, night }: Look) {
  const { x, y, w, h } = FRONTS.park.door!;
  return (
    <G>
      {/* What you can see over the fence: a tree and the top of the slide */}
      {R(54, 150, 18, 120, 3, '#B9794B')}
      {P('M63,60 Q96,60 98,88 Q128,98 118,128 Q112,158 63,158 Q14,158 8,128 Q-2,98 28,88 Q30,60 63,60 Z', '#62B56B')}
      {P('M292,298 V130 H330 V298')}
      {P('M288,132 L311,98 L334,132 Z', BRIGHT.red)}
      {P('M330,150 Q352,200 378,250 L378,272 Q340,216 330,176 Z', BRIGHT.yellow)}
      <Fence x={4} w={130} />
      <Fence x={246} w={130} />
      <Rect x={x} y={y} width={w} height={h} fill={open ? '#A9DB97' : '#8FCF7C'} />
      {open ? L(`M${x + w / 2},${y + h} Q${x + w / 2 - 16},${y + h * 0.6} ${x + w / 2 + 6},${y + 14}`, SOFT.sand, 26) : null}
      {(open ? [[x, 14], [x + w - 14, 14]] : [[x, w / 2 - 2], [x + w / 2 + 2, w / 2 - 2]]).map(([gx, gw]) => (
        <G key={gx}>
          {R(gx, y + 34, gw, h - 40, 4, BRIGHT.green)}
          {gw > 20 ? P(`M${gx + gw / 3},${y + 36} V${y + h - 8} M${gx + (gw * 2) / 3},${y + 36} V${y + h - 8}`) : null}
        </G>
      ))}
      {/* The arch */}
      {[126, 238].map((px) => (
        <G key={px}>{R(px, 96, 16, 203, 4, SOFT.wood)}</G>
      ))}
      {P('M116,112 Q190,14 264,112 L246,112 Q190,46 134,112 Z', BRIGHT.green)}
      {[134, 246].map((px) => (
        <G key={px}>{C(px, 86, 11, night ? LIT : BRIGHT.yellow)}</G>
      ))}
    </G>
  );
}

function PoolFront({ open, night }: Look) {
  const { x, y, w, h } = FRONTS.pool.door!;
  return (
    <G>
      {/* Over the fence: a palm tree, a parasol, and the slide with its tower */}
      {P('M212,298 Q206,200 222,112 L234,114 Q222,200 230,298 Z', SOFT.wood)}
      {['M228,112 Q190,70 158,96 Q194,88 228,112 Z', 'M228,112 Q204,52 172,48 Q210,68 228,112 Z', 'M228,112 Q262,66 296,92 Q260,88 228,112 Z', 'M228,112 Q250,50 286,46 Q248,68 228,112 Z'].map((d) => (
        <G key={d}>{P(d, '#5DB46A')}</G>
      ))}
      {P('M344,298 V88 M396,298 V88 M344,130 H396 M344,166 H396 M344,202 H396')}
      {P('M334,88 L370,46 L406,88 Z', BRIGHT.orange)}
      <Path d="M344,112 C300,112 330,196 262,214" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
      <Path d="M344,112 C300,112 330,196 262,214" fill="none" stroke={BRIGHT.pink} strokeWidth={24} strokeLinecap="round" />
      <Path d="M344,108 C304,108 330,190 266,208" fill="none" stroke="#9BE0F7" strokeWidth={7} strokeLinecap="round" />
      <Fence x={176} w={238} />
      {/* The way in, striped like a beach hut */}
      {R(22, 104, 168, 195, 4, TRIM)}
      {[22, 70, 118, 166].map((sx) => (
        <Rect key={sx} x={sx + 2} y={106} width={20} height={191} fill="#7FD0F2" />
      ))}
      {P('M10,108 L106,50 L202,108 Z', BRIGHT.yellow)}
      {C(106, 88, 13, BRIGHT.red)}
      {P('M106,75 V101 M93,88 H119')}
      {R(x - 7, y - 7, w + 14, h + 7, 5, TRIM)}
      <Rect x={x} y={y} width={w} height={h} fill={open ? '#9BE0F7' : night ? '#3F6C96' : '#D9F3FD'} />
      {open ? <Path d={`M${x + 4},${y + h - 2} Q${x + w / 2},${y + h * 0.6} ${x + w - 4},${y + h - 2} Z`} fill={SOFT.sand} /> : null}
      {/* A curtain of beads that parts when someone goes in */}
      {Array.from({ length: 7 }, (_, i) => {
        const bx = x + 6 + i * ((w - 12) / 6);
        const to = open ? (i < 3.5 ? x + 6 + i * 4 : x + w - 6 - (6 - i) * 4) : bx;
        return <Path key={i} d={`M${bx},${y} Q${bx},${y + 40} ${to},${y + h - 14}`} fill="none" stroke={[BRIGHT.pink, BRIGHT.yellow, BRIGHT.blue, BRIGHT.green][i % 4]} strokeWidth={6} strokeDasharray="1 10" strokeLinecap="round" />;
      })}
      {R(x, y, w, h, 3, 'none')}
      {R(x - 12, y + h - 7, w + 24, 8, 3, SOFT.stone)}
    </G>
  );
}

function Farm(look: Look) {
  const wall = '#D9604C';
  const { x, y, w, h } = FRONTS.farm.door!;
  return (
    <G>
      {/* The silo */}
      {R(312, 118, 54, 221, 4, SOFT.stone)}
      {P('M308,122 Q339,66 370,122 Z', '#A9B4BD')}
      {L('M314,170 H364 M314,222 H364 M314,274 H364', shade(SOFT.stone), 3)}
      {P('M30,338 V164 L72,84 L180,34 L288,84 L330,164 V338 Z', wall)}
      {L('M60,170 V336 M96,130 V336 M264,130 V336 M300,170 V336', shade(wall), 3)}
      {P('M14,168 L62,74 L180,18 L298,74 L346,168 L330,174 L286,90 L180,40 L74,90 L30,174 Z', '#8A5A44')}
      {/* The hay loft */}
      {R(152, 74, 56, 50, 4, TRIM)}
      {R(158, 80, 44, 38, 3, DARK)}
      {P('M158,118 q4,-20 14,-12 q8,-14 16,0 q10,-6 14,12 Z', '#F0C652')}
      {R(x - 7, y - 7, w + 14, h + 7, 4, TRIM)}
      {R(x, y, w, h, 3, look.open ? DARK : shade(wall, 0.1))}
      {look.open ? (
        <G>
          <Path d={`M${x + 2},${y + h - 2} L${x + 16},${y + h * 0.74} H${x + w - 16} L${x + w - 2},${y + h - 2} Z`} fill="#F0C652" />
          <Circle cx={x + w / 2} cy={y + h * 0.34} r={18} fill={BRIGHT.yellow} opacity={0.6} />
        </G>
      ) : (
        <G>
          {P(`M${x + w / 2},${y} V${y + h}`)}
          {L(`M${x + 6},${y + 8} L${x + w / 2 - 6},${y + h - 8} M${x + w / 2 - 6},${y + 8} L${x + 6},${y + h - 8} M${x + w / 2 + 6},${y + 8} L${x + w - 6},${y + h - 8} M${x + w - 6},${y + 8} L${x + w / 2 + 6},${y + h - 8}`, TRIM, 6)}
        </G>
      )}
      {/* Hay bales by the door */}
      {R(42, 296, 70, 43, 9, '#F0C652')}
      {L('M62,298 V336 M92,298 V336', shade('#F0C652'), 4)}
      {R(256, 304, 52, 35, 9, '#F0C652')}
      {L('M282,306 V336', shade('#F0C652'), 4)}
    </G>
  );
}

function Soon() {
  return (
    <G>
      {P('M20,198 q-14,-46 26,-40 q10,-34 40,-18 q24,-26 46,2 q34,-24 52,8 q40,-18 46,18 q30,4 24,30 Z', '#C9A777')}
      {[66, 202].map((x) => (
        <G key={x}>{R(x, 60, 13, 138, 3, shade(SOFT.wood))}</G>
      ))}
      <Fence x={6} w={268} y={-100} />
    </G>
  );
}

function Wash({ night }: Look) {
  return (
    <G>
      {R(16, 56, 288, 203, 6, '#9BD8F5')}
      {R(4, 42, 312, 26, 8, BRIGHT.blue)}
      {/* The tunnel, with brushes and soap */}
      {P('M56,259 V130 Q56,92 94,92 H226 Q264,92 264,130 V259 Z', night ? '#51708C' : '#6E93B3')}
      {[78, 212].map((x) => (
        <G key={x}>
          {R(x, 112, 30, 146, 14, x < 100 ? BRIGHT.pink : BRIGHT.yellow)}
          {P(`M${x + 2},136 h26 M${x + 2},162 h26 M${x + 2},188 h26 M${x + 2},214 h26`)}
        </G>
      ))}
      {[[134, 232, 16], [160, 240, 20], [188, 232, 15], [150, 206, 10], [174, 176, 8], [146, 150, 6]].map(([x, y, r]) => (
        <G key={`${x}-${y}`}>
          <Circle cx={x} cy={y} r={r} fill="#FFFFFF" opacity={0.92} {...O} strokeWidth={2} />
          <Circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.22} fill={GLASS} />
        </G>
      ))}
    </G>
  );
}

function Pump() {
  return (
    <G>
      {[36, 200].map((x) => (
        <G key={x}>{R(x, 54, 15, 195, 3, SOFT.stone)}</G>
      ))}
      {R(6, 26, 238, 38, 8, TRIM)}
      <Rect x={8} y={50} width={234} height={11} fill={BRIGHT.red} />
      {R(94, 142, 62, 106, 8, BRIGHT.red)}
      {R(104, 152, 42, 30, 5, GLASS)}
      {L('M110,198 h30 M110,210 h20', TRIM, 5)}
      <Path d="M156,170 q22,2 20,30 q-2,34 14,30 q12,-4 6,-46" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <Path d="M156,170 q22,2 20,30 q-2,34 14,30 q12,-4 6,-46" fill="none" stroke="#6B6F78" strokeWidth={4} strokeLinecap="round" />
      {R(80, 242, 90, 8, 3, SOFT.stone)}
    </G>
  );
}

const DRAW: Record<Exclude<LotKind, 'home'>, (look: Look) => ReactNode> = {
  school: School,
  shop: Shop,
  bakery: Bakery,
  library: Library,
  park: ParkGate,
  pool: PoolFront,
  farm: Farm,
  soon: Soon,
  wash: Wash,
  pump: Pump,
};

/** One building from the street. */
export const StreetFront = memo(function StreetFront({ kind, width, height, open = false, night = false }: { kind: LotKind; width: number; height: number; open?: boolean; night?: boolean }) {
  if (kind === 'home') return <House width={width} height={height} open={open} />;
  const { w, h } = FRONTS[kind];
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${w} ${h}`}>
      {DRAW[kind]({ open, night })}
    </Svg>
  );
});

/** The town fountain, between School Street and Bakery Street. */
export const Fountain = memo(function Fountain({ width, height }: { width: number; height: number }) {
  const water = '#7FCBEF';
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${FOUNTAIN.w} ${FOUNTAIN.h}`}>
      {[-1, 1].map((s) => (
        <G key={s}>
          <Path d={`M115,62 q${s * 34},-34 ${s * 44},36 M115,62 q${s * 62},-46 ${s * 78},96`} fill="none" stroke={water} strokeWidth={8} strokeLinecap="round" />
        </G>
      ))}
      <Path d="M115,64 V16" stroke={water} strokeWidth={10} strokeLinecap="round" />
      {C(115, 12, 7, '#D6F0FC')}
      {R(105, 100, 20, 66, 3, SOFT.stone)}
      {P('M66,92 H164 Q158,118 115,118 Q72,118 66,92 Z', SOFT.stone)}
      <Ellipse cx={115} cy={92} rx={49} ry={9} fill={water} {...O} />
      {P('M6,160 H224 L210,208 H20 Z', SOFT.stone)}
      <Ellipse cx={115} cy={160} rx={109} ry={17} fill={water} {...O} />
      {L('M60,158 q14,-6 28,0 M136,164 q14,-6 28,0', '#D6F0FC', 4)}
      {L('M24,184 H206', shade(SOFT.stone), 3)}
    </Svg>
  );
});

/** A street lamp; lit at night. */
export const StreetLamp = memo(function StreetLamp({ height, night }: { height: number; night: boolean }) {
  return (
    <Svg width={height * 0.4} height={height} viewBox="0 0 84 210">
      {night ? <Circle cx={42} cy={24} r={40} fill={BRIGHT.yellow} opacity={0.3} /> : null}
      {R(37, 36, 10, 170, 3, '#5B6675')}
      {R(26, 198, 32, 11, 3, '#5B6675')}
      {C(42, 24, 18, night ? LIT : '#FFF3C4')}
    </Svg>
  );
});
