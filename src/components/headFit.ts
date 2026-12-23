import type { Head } from '@/components/buddyHeads';

/** Where a head's top, face width and eyes are, as fractions of its square box, so hats and glasses sit on it. */
export interface HeadFit {
  top: number;
  /** Width of the face. */
  d: number;
  eye: number;
}

/** Per head (by emoji); anything not listed is worked out from its eyes. */
const FITS: Record<string, HeadFit> = {};

export function headFit(value: string, head?: Head): HeadFit {
  const listed = FITS[value];
  if (listed) return listed;
  // The drawing's box runs from -6 to 102 in y; eyes are given in that drawing's own units.
  const eye = head ? (head.eyes.y + 6) / 108 : 0.5;
  return { top: 0.2, d: 0.7, eye };
}
