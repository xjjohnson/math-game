/**
 * The one size chart: how tall each animal and character stands next to a grown-up (1), at home,
 * in the tree house and fort, and in the town alike. Looked up by the emoji or "@key" it is saved
 * with. People have their own height (constants/wardrobe.ts). Small creatures are drawn a bit
 * bigger than life, so a small finger can still pick them up.
 */
export const TALL: Record<string, number> = {
  // Animal buddies
  '🐰': 0.66,
  '🐱': 0.68,
  '🐙': 0.7,
  '🐶': 0.72,
  '🐧': 0.72,
  '🦊': 0.76,
  '🐼': 0.95,
  '🦄': 1,
  '🦖': 1,
  '🐉': 1.05,
  // Avatars that aren't buddies
  '🐸': 0.62,
  '🐢': 0.62,
  '🦁': 0.9,
  '🚀': 0.8,
  // Characters
  '@nemo': 0.6,
  '@stitch': 0.75,
  '@bluey': 0.8,
  '@simba': 0.8,
  '@mickey': 0.85,
  '@minnie': 0.85,
  '@olaf': 0.85,
  '@pooh': 0.85,
  // The farm and the park
  '🐎': 1.25,
  '🐄': 1.1,
  '🚜': 1.4,
  '🐑': 0.68,
  '🐐': 0.68,
  '🐖': 0.62,
  '🐕': 0.55,
  '🦃': 0.5,
  '🐓': 0.44,
  '🐈': 0.4,
  '🐔': 0.38,
  '🐇': 0.36,
  '🦆': 0.36,
  '🐿️': 0.34,
  '🐥': 0.28,
  '🐤': 0.28,
};

/** How tall a buddy or avatar with an animal's body stands next to a grown-up. */
export const buddyTall = (value: string): number => TALL[value] ?? 0.75;

/** A town thing's plain size (scale 1), as a share of a grown-up's height. */
export const THING_TALL = 0.3;
/** How many times the plain size a town animal is drawn. */
export const townScale = (emoji: string): number => (TALL[emoji] ?? THING_TALL) / THING_TALL;
