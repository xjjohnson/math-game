import type { RoomItem } from '@/constants/room';

/**
 * Town things that can come home in the backpack. Where the home already has the same thing, it
 * is that one (so honey from the shop can be eaten at home); the rest are made here as needed,
 * with the id "town:" plus the emoji. None of them are in the shop.
 */
const SAME_AT_HOME: Record<string, string> = {
  '📚': 'books',
  '🌍': 'globe',
  '🎒': 'backpack',
  '🍯': 'honey',
  '🍪': 'cookies',
  '🍬': 'candy',
  '🧻': 'looRoll',
  '🧼': 'soap',
  '🧽': 'sponge',
  '🥛': 'milk',
  '🧃': 'juice',
  '🍞': 'bread',
  '🫖': 'teapot',
  '🧁': 'cupcake',
  '🥧': 'pie',
  '🍰': 'cake',
  '🎂': 'cake',
  '🍽️': 'plate',
  '⏰': 'alarm',
  '🎧': 'headphones',
  '🧸': 'teddy',
  '⚽': 'ball',
  '🪁': 'kite',
  '🎈': 'balloon',
  '🪴': 'plant',
  '🌻': 'sunflower',
  '🌽': 'corn',
};

const NAMES: Record<string, string> = {
  '✏️': 'Pencil',
  '🖊️': 'Pen',
  '🖍️': 'Crayon',
  '🖌️': 'Paintbrush',
  '📏': 'Ruler',
  '✂️': 'Scissors',
  '🎨': 'Paints',
  '🏀': 'Basketball',
  '📕': 'Library book',
  '📗': 'Library book',
  '📘': 'Library book',
  '📙': 'Library book',
  '📔': 'Library book',
  '📓': 'Notebook',
  '📒': 'Notebook',
  '📖': 'Open book',
  '🥫': 'Can of food',
  '🧂': 'Salt',
  '🍫': 'Chocolate',
  '🥨': 'Pretzel',
  '🧀': 'Cheese',
  '🥚': 'Egg',
  '🧈': 'Butter',
  '🍦': 'Ice cream cone',
  '🥐': 'Croissant',
  '🥯': 'Bagel',
  '🥖': 'Long bread',
  '🍚': 'Rice',
  '🥜': 'Peanut',
  '🍎': 'Apple',
  '🍌': 'Banana',
  '🍊': 'Orange',
  '🍉': 'Watermelon',
  '🥕': 'Carrot',
  '🛍️': 'Shopping bag',
  '🧺': 'Basket',
  '🍓': 'Strawberry',
  '🫙': 'Jar',
  '🌾': 'Flour',
  '🫓': 'Flat bread',
  '🍩': 'Doughnut',
  '🍮': 'Pudding',
  '🧇': 'Waffle',
  '🥞': 'Pancakes',
  '🍝': 'Spaghetti',
  '🍲': 'Stew',
  '🥴': 'Goo',
  '🪣': 'Bucket',
  '🐚': 'Shell',
  '🥪': 'Sandwich',
  '🌷': 'Tulip',
  '🌼': 'Daisy',
  '🥬': 'Lettuce',
};

const PREFIX = 'town:';
const made = new Map<string, RoomItem>();

/** The emoji of a town-only thing, or null for anything else. */
export const townEmoji = (id: string): string | null => (id.startsWith(PREFIX) && NAMES[id.slice(PREFIX.length)] ? id.slice(PREFIX.length) : null);

/** The home item id a town thing becomes in the backpack; null for things that stay in town (animals, carts). */
export const homeIdOf = (emoji: string): string | null => SAME_AT_HOME[emoji] ?? (NAMES[emoji] ? PREFIX + emoji : null);

/** The room thing for a "town:" id. */
export function townItem(id: string): RoomItem | undefined {
  const cached = made.get(id);
  if (cached) return cached;
  const emoji = townEmoji(id);
  if (!emoji) return undefined;
  const item: RoomItem = { id, name: NAMES[emoji], emoji, price: 0, size: 0.1, group: 'toys', hidden: true };
  made.set(id, item);
  return item;
}
