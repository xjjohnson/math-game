import { Fragment, type ReactNode } from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import type { Draw } from '@/components/kitchenDrawings';
import { INK, SHINE } from '@/constants/artStyle';

/**
 * Short names for drawing in the game's outlined style, for files with a lot of small pictures.
 * Capitals fill a shape and outline it; small letters are details without an outline.
 */
export interface Pen {
  P: (d: string, fill: string) => ReactNode;
  C: (x: number, y: number, r: number, fill: string) => ReactNode;
  E: (x: number, y: number, rx: number, ry: number, fill: string) => ReactNode;
  R: (x: number, y: number, w: number, h: number, rx: number, fill: string) => ReactNode;
  /** An outline color line, `k` times the usual thickness. */
  L: (d: string, k?: number) => ReactNode;
  p: (d: string, fill: string) => ReactNode;
  c: (x: number, y: number, r: number, fill: string) => ReactNode;
  e: (x: number, y: number, rx: number, ry: number, fill: string) => ReactNode;
  r: (x: number, y: number, w: number, h: number, rx: number, fill: string) => ReactNode;
  /** A colored line. */
  l: (d: string, color: string, width: number) => ReactNode;
  /** An outlined line, like a wire or a stalk. */
  tube: (d: string, color: string, width: number) => ReactNode;
  /** A shiny dot eye. */
  eye: (x: number, y: number, r?: number) => ReactNode;
  smile: (x: number, y: number, w?: number) => ReactNode;
  /** The white gleam on something shiny. */
  gleam: (x: number, y: number, r: number) => ReactNode;
  /** A group moved, turned or sized. */
  G: (transform: string, parts: ReactNode[]) => ReactNode;
}

const list = (parts: ReactNode[]) => parts.map((n, i) => <Fragment key={i}>{n}</Fragment>);

export function sketch(draw: (pen: Pen) => ReactNode[]): Draw {
  return ({ o }) => {
    const pen: Pen = {
      P: (d, fill) => <Path d={d} fill={fill} {...o} />,
      C: (x, y, r, fill) => <Circle cx={x} cy={y} r={r} fill={fill} {...o} />,
      E: (x, y, rx, ry, fill) => <Ellipse cx={x} cy={y} rx={rx} ry={ry} fill={fill} {...o} />,
      R: (x, y, w, h, rx, fill) => <Rect x={x} y={y} width={w} height={h} rx={rx} fill={fill} {...o} />,
      L: (d, k = 1) => <Path d={d} fill="none" {...o} strokeWidth={o.strokeWidth * k} />,
      p: (d, fill) => <Path d={d} fill={fill} />,
      c: (x, y, r, fill) => <Circle cx={x} cy={y} r={r} fill={fill} />,
      e: (x, y, rx, ry, fill) => <Ellipse cx={x} cy={y} rx={rx} ry={ry} fill={fill} />,
      r: (x, y, w, h, rx, fill) => <Rect x={x} y={y} width={w} height={h} rx={rx} fill={fill} />,
      l: (d, color, width) => <Path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />,
      tube: (d, color, width) => (
        <G>
          <Path d={d} fill="none" {...o} strokeWidth={width + o.strokeWidth * 2} />
          <Path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
        </G>
      ),
      eye: (x, y, r = 3.5) => (
        <G>
          <Circle cx={x} cy={y} r={r} fill={INK} />
          <Circle cx={x + r * 0.35} cy={y - r * 0.35} r={r * 0.36} fill={SHINE} />
        </G>
      ),
      smile: (x, y, w = 5) => <Path d={`M${x - w},${y} Q${x},${y + w} ${x + w},${y}`} fill="none" {...o} strokeWidth={o.strokeWidth * 0.8} />,
      gleam: (x, y, r) => <Ellipse cx={x} cy={y} rx={r} ry={r * 0.7} fill={SHINE} opacity={0.75} />,
      G: (transform, parts) => <G transform={transform}>{list(parts)}</G>,
    };
    return <G>{list(draw(pen))}</G>;
  };
}
