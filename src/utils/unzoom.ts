export interface ScreenBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Where something is on the screen once the screen has stopped zooming in. Android measures things
 * as they look at that moment, and a screen opens a little small (ScreenZoom), around its middle.
 * `width` is the thing's own width, which zooming doesn't change.
 */
export function unzoom(seen: ScreenBox, width: number, screen: { width: number; height: number }): ScreenBox {
  const scale = width > 0 && seen.w > 0 ? seen.w / width : 1;
  if (Math.abs(scale - 1) < 0.002) return seen;
  const midX = screen.width / 2;
  const midY = screen.height / 2;
  return { x: midX + (seen.x - midX) / scale, y: midY + (seen.y - midY) / scale, w: seen.w / scale, h: seen.h / scale };
}
