import type { ReactNode } from 'react';

/** How many letters are in this text, counting anything nested as none. */
function lengthOf(children: ReactNode): number {
  if (typeof children === 'string') return children.length;
  if (typeof children === 'number') return String(children).length;
  if (Array.isArray(children)) return children.reduce<number>((n, c) => n + lengthOf(c as ReactNode), 0);
  return 0;
}

/**
 * Spaces to put after a text on Android. Some phones (Samsung and Xiaomi with their own or a
 * bold system font) draw text wider than React Native measured it, so the last word drops to a
 * line nobody can see: "My car" shows as "My". Spaces at the end make the measured box a little
 * wider and are never drawn. Longer text drifts further, so it gets more, up to four.
 * One or two characters (a digit, one emoji) sit in fixed boxes and are left alone.
 */
export function textSlack(children: ReactNode): string {
  const n = lengthOf(children);
  return n < 3 ? '' : ' '.repeat(Math.min(4, 1 + Math.ceil(n / 12)));
}
