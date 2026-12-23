import { builtFortItem, FORT_ITEM, FORT_PRICE, FORT_SHAPE } from '@/constants/fort';
import { townItem } from '@/constants/townItems';
import { DUMPLING_ITEMS } from '@/constants/dumplings';
import { PRINTER_ITEM, printedItem } from '@/constants/printer';

/** The looks a room in the buddy's home can have. The home scrolls sideways through its rooms. */
export type AreaId = 'living' | 'kitchen' | 'bedroom' | 'bathroom' | 'playroom' | 'backyard' | 'study' | 'garage' | 'bedroom2' | 'bedroom3';

/** How a room looks and what it starts with: its name, emoji and starting paint. Its built-ins come with it. */
export interface HomeArea {
  id: AreaId;
  name: string;
  emoji: string;
  /** Paint it starts with, as indexes into WALL_COLORS and FLOOR_COLORS. */
  paint: { wall: number; floor: number };
}

/** Every room look, each with its own built-ins. A room in the home is one of these (HouseRoom.look). */
export const HOME_AREAS: HomeArea[] = [
  { id: 'living', name: 'Living room', emoji: '🛋️', paint: { wall: 0, floor: 0 } },
  { id: 'kitchen', name: 'Kitchen', emoji: '🍳', paint: { wall: 0, floor: 0 } },
  { id: 'bedroom', name: 'Bedroom', emoji: '🛏️', paint: { wall: 0, floor: 0 } },
  { id: 'bathroom', name: 'Bathroom', emoji: '🛁', paint: { wall: 2, floor: 6 } },
  { id: 'playroom', name: 'Playroom', emoji: '🧸', paint: { wall: 5, floor: 3 } },
  // The backyard is outside: its "wall" paint colors the fence and its "floor" the grass.
  { id: 'backyard', name: 'Backyard', emoji: '🌳', paint: { wall: 0, floor: 3 } },
  { id: 'study', name: 'Study', emoji: '📖', paint: { wall: 4, floor: 5 } },
  { id: 'bedroom2', name: 'Bedroom 2', emoji: '🛌', paint: { wall: 1, floor: 1 } },
  { id: 'bedroom3', name: 'Bedroom 3', emoji: '🌙', paint: { wall: 2, floor: 4 } },
  { id: 'garage', name: 'Garage', emoji: '🚗', paint: { wall: 6, floor: 2 } },
];

export function findArea(id: string): HomeArea | undefined {
  return HOME_AREAS.find((a) => a.id === id);
}

/** The rooms every home starts with, free, in this order. They can be moved but not taken away. */
export const STARTING_ROOMS: AreaId[] = ['living', 'kitchen', 'bedroom', 'bathroom', 'playroom'];

export type RoomKind = 'bedroom' | 'kitchen' | 'bathroom' | 'living' | 'playroom' | 'study' | 'garage' | 'backyard';

/** Rooms that can be built with coins. Each new one takes the next of its looks in turn. */
export interface RoomKindInfo {
  id: RoomKind;
  name: string;
  emoji: string;
  looks: AreaId[];
  /** Only one per home (the backyard, which is outside). */
  once?: boolean;
}

export const ROOM_KINDS: RoomKindInfo[] = [
  { id: 'bedroom', name: 'Bedroom', emoji: '🛏️', looks: ['bedroom2', 'bedroom3', 'bedroom'] },
  { id: 'playroom', name: 'Playroom', emoji: '🧸', looks: ['playroom'] },
  { id: 'kitchen', name: 'Kitchen', emoji: '🍳', looks: ['kitchen'] },
  { id: 'bathroom', name: 'Bathroom', emoji: '🛁', looks: ['bathroom'] },
  { id: 'living', name: 'Living room', emoji: '🛋️', looks: ['living'] },
  { id: 'study', name: 'Study', emoji: '📖', looks: ['study'] },
  { id: 'garage', name: 'Garage', emoji: '🚗', looks: ['garage'] },
  { id: 'backyard', name: 'Backyard', emoji: '🌳', looks: ['backyard'], once: true },
];

/** The kind of room a look belongs to. */
export function kindOf(look: AreaId): RoomKindInfo {
  return ROOM_KINDS.find((k) => k.looks.includes(look)) ?? ROOM_KINDS[0];
}

/** What the first built room costs, how much more each one after it costs, and the most a room ever costs. */
export const ROOM_PRICE = { first: 80, step: 20, most: 300 } as const;

/** Coins for the next room, when the home already has `extra` rooms beyond the starting ones. */
export function roomPrice(extra: number): number {
  return Math.min(ROOM_PRICE.most, ROOM_PRICE.first + ROOM_PRICE.step * Math.max(0, extra));
}

/** A home can grow this big; the limit only keeps the saved game small. */
export const MAX_ROOMS = 60;

/** Longest name a player can give a room. */
export const ROOM_NAME_MAX = 20;

/** How many screens wide each area is. */
export const ROOM_SPAN = 2.5;

/** Holidays with their own shop shelf, sold only in their month. */
export type Season = 'halloween' | 'thanksgiving';

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const OCTOBER = 9;
const NOVEMBER = 10;

export const SEASONS: Record<Season, { month: number; name: string }> = {
  halloween: { month: OCTOBER, name: 'Halloween' },
  thanksgiving: { month: NOVEMBER, name: 'Thanksgiving' },
};

/** The holiday in this month (0 = January), if there is one. */
export function seasonOf(month: number): Season | null {
  const found = (Object.keys(SEASONS) as Season[]).find((s) => SEASONS[s].month === month);
  return found ?? null;
}

/** Shelves of the "Add things" shop. */
export type RoomItemGroup = 'furniture' | 'living' | 'kitchen' | 'bedroom' | 'bathroom' | 'appliances' | 'toys' | 'stitch' | 'bluey' | Season;

export const ROOM_ITEM_GROUPS: { id: RoomItemGroup; name: string }[] = [
  { id: 'thanksgiving', name: '🦃 Thanksgiving' },
  { id: 'halloween', name: '🎃 Halloween' },
  { id: 'furniture', name: '🪑 Furniture' },
  { id: 'living', name: '📺 Living' },
  { id: 'kitchen', name: '🍕 Kitchen' },
  { id: 'bedroom', name: '🪞 Bedroom' },
  { id: 'bathroom', name: '🧼 Bathroom' },
  { id: 'appliances', name: '🔌 Appliances' },
  { id: 'toys', name: '⚽ Toys' },
  { id: 'stitch', name: '👽 Stitch' },
  { id: 'bluey', name: '🐶 Bluey' },
];

/** Furniture drawn with shapes, for the pieces with no good emoji. */
export type FurnitureShape = 'table' | 'coffeeTable' | 'nightstand' | 'stool' | 'bench' | 'beanbag' | 'armchair' | 'ottoman' | 'sideTable' | 'desk' | 'bookshelf' | 'bed';

/** Things a buddy's home can hold, bought with coins in the buddy's home. */
export interface RoomItem {
  id: string;
  name: string;
  /** An emoji, or an "@key" drawing from constants/art. */
  emoji: string;
  price: number;
  /** Drawn height in the room, as a share of the room's size unit. */
  size: number;
  group: RoomItemGroup;
  /** Month (0 = January) the shop sells it in; sold all year without one. Owned ones stay. */
  month?: number;
  /** Drawn with shapes; `emoji` is then only for lists. */
  draw?: FurnitureShape;
  /** Width compared to its height; 1 when left out. */
  wide?: number;
  /** Buddies (and small things) can sit on it, this far up its height (0 to 1). */
  seat?: number;
  /** Buddies lie down on it and go to sleep. */
  sleep?: boolean;
  /** Small, but food sits on it at this height (a pan, a plate). */
  holds?: number;
  /** Small things can stand on top, this far up its height. */
  top?: number;
  /** Tapping it turns its light on and off. */
  light?: boolean;
  /** Drawn as a candle with this wax color, instead of its emoji. */
  candle?: string;
  /** Drawn as a table lamp, instead of its emoji. */
  lamp?: boolean;
  /** Pops up when it is tapped. */
  fx?: string;
  /** Drifts up from it all the time, so the room keeps moving (a radio's music notes). */
  ambient?: string;
  /** What the buddy says when it is tapped. */
  says?: string;
  /** Squashes flat and jiggles back when tapped (instead of wiggling). */
  squishy?: boolean;
  /** Not sold in the shop (a picture painted at the School easel). */
  hidden?: boolean;
}

/** A picture from the School easel, hung in the buddies' home. Each one's key is PICTURE_KEY plus the picture's id. */
export const PICTURE_ITEM = 'myPicture';
export const PICTURE_KEY = 'art-';

export const ROOM_ITEMS: RoomItem[] = [
  // Furniture to sit on and put things on
  { id: 'couch', name: 'Couch', emoji: '🛋️', price: 50, size: 0.34, group: 'furniture', seat: 0.45 },
  { id: 'chair', name: 'Chair', emoji: '🪑', price: 30, size: 0.24, group: 'furniture', seat: 0.5 },
  { id: 'table', name: 'Table', emoji: '🟫', price: 40, size: 0.2, group: 'furniture', draw: 'table', wide: 1.7, top: 1 },
  {
    id: 'coffeeTable',
    name: 'Coffee table',
    emoji: '🟫',
    price: 30,
    size: 0.11,
    group: 'furniture',
    draw: 'coffeeTable',
    wide: 2,
    top: 1,
  },
  {
    id: 'nightstand',
    name: 'Nightstand',
    emoji: '🟫',
    price: 25,
    size: 0.17,
    group: 'furniture',
    draw: 'nightstand',
    wide: 0.9,
    top: 1,
  },
  { id: 'stool', name: 'Stool', emoji: '🪑', price: 20, size: 0.17, group: 'furniture', draw: 'stool', wide: 0.7, seat: 1 },
  { id: 'bench', name: 'Bench', emoji: '🪑', price: 30, size: 0.14, group: 'furniture', draw: 'bench', wide: 2.2, seat: 0.75 },
  {
    id: 'beanbag',
    name: 'Beanbag',
    emoji: '🫘',
    price: 25,
    size: 0.15,
    group: 'furniture',
    draw: 'beanbag',
    wide: 1.4,
    seat: 0.65,
  },
  {
    id: 'armchair',
    name: 'Armchair',
    emoji: '🪑',
    price: 40,
    size: 0.25,
    group: 'furniture',
    draw: 'armchair',
    wide: 1.15,
    seat: 0.42,
  },
  { id: 'ottoman', name: 'Footstool', emoji: '🪑', price: 20, size: 0.1, group: 'furniture', draw: 'ottoman', wide: 1.5, seat: 0.9 },
  {
    id: 'sideTable',
    name: 'Side table',
    emoji: '🟫',
    price: 25,
    size: 0.15,
    group: 'furniture',
    draw: 'sideTable',
    wide: 0.9,
    top: 1,
  },
  { id: 'desk', name: 'Desk', emoji: '🟫', price: 45, size: 0.2, group: 'furniture', draw: 'desk', wide: 1.9, top: 1 },
  {
    id: 'bookshelf',
    name: 'Bookshelf',
    emoji: '📚',
    price: 40,
    size: 0.34,
    group: 'furniture',
    draw: 'bookshelf',
    wide: 0.75,
    top: 1,
  },
  // Living room
  { id: 'tv', name: 'TV', emoji: '📺', price: 40, size: 0.2, group: 'living', fx: '🎬', says: 'loves this show' },
  { id: 'piano', name: 'Piano', emoji: '🎹', price: 50, size: 0.22, group: 'living', fx: '🎶', says: 'plays a song' },
  { id: 'radio', name: 'Radio', emoji: '📻', price: 25, size: 0.13, group: 'living', fx: '🎵', says: 'dances to the music', ambient: '🎵' },
  { id: 'clock', name: 'Clock', emoji: '🕰️', price: 25, size: 0.14, group: 'living', fx: '⏰', says: 'hears tick, tock' },
  { id: 'picture', name: 'Picture', emoji: '🖼️', price: 25, size: 0.18, group: 'living' },
  { id: 'plant', name: 'Plant', emoji: '🪴', price: 15, size: 0.18, group: 'living', fx: '💧', says: 'waters the plant' },
  { id: 'candleLiving', name: 'Candle', emoji: '🕯️', price: 15, size: 0.12, group: 'living', light: true, candle: '#FFF3E0' },
  { id: 'lamp', name: 'Lamp', emoji: '💡', price: 25, size: 0.16, group: 'living', light: true, lamp: true },
  { id: 'fish', name: 'Fish bowl', emoji: '🐠', price: 30, size: 0.12, group: 'living', fx: '🫧', says: 'waves at the fish', ambient: '🫧' },
  { id: 'trophy', name: 'Trophy', emoji: '🏆', price: 60, size: 0.14, group: 'living', fx: '🌟' },
  { id: 'globe', name: 'Globe', emoji: '🌍', price: 25, size: 0.13, group: 'living', fx: '✈️', says: 'spins the globe' },
  { id: 'telescope', name: 'Telescope', emoji: '🔭', price: 30, size: 0.17, group: 'living', fx: '🌟', says: 'spots a star' },
  { id: 'vase', name: 'Vase', emoji: '🏺', price: 20, size: 0.14, group: 'living' },
  // Kitchen
  { id: 'bowl', name: 'Food bowl', emoji: '🥣', price: 10, size: 0.12, group: 'kitchen' },
  { id: 'pan', name: 'Frying pan', emoji: '🍳', price: 15, size: 0.12, group: 'kitchen', holds: 0.24, fx: '🔥', says: 'cooks an egg' },
  { id: 'teapot', name: 'Teapot', emoji: '🫖', price: 15, size: 0.12, group: 'kitchen', fx: '♨️', says: 'makes tea' },
  { id: 'plate', name: 'Dinner plate', emoji: '🍽️', price: 15, size: 0.12, group: 'kitchen', holds: 0.14 },
  { id: 'bread', name: 'Bread', emoji: '🍞', price: 10, size: 0.1, group: 'kitchen' },
  { id: 'apples', name: 'Apples', emoji: '🍎', price: 10, size: 0.09, group: 'kitchen' },
  { id: 'pizza', name: 'Pizza', emoji: '🍕', price: 15, size: 0.1, group: 'kitchen' },
  { id: 'cookies', name: 'Cookies', emoji: '🍪', price: 10, size: 0.09, group: 'kitchen' },
  { id: 'cupcake', name: 'Cupcake', emoji: '🧁', price: 15, size: 0.1, group: 'kitchen' },
  { id: 'cake', name: 'Cake', emoji: '🎂', price: 20, size: 0.13, group: 'kitchen', fx: '🕯️', says: 'makes a wish' },
  { id: 'honey', name: 'Honey jar', emoji: '🍯', price: 15, size: 0.1, group: 'kitchen' },
  { id: 'milk', name: 'Milk', emoji: '🥛', price: 10, size: 0.1, group: 'kitchen' },
  { id: 'cocoa', name: 'Hot cocoa', emoji: '☕', price: 10, size: 0.09, group: 'kitchen', fx: '♨️', says: 'sips hot cocoa' },
  { id: 'iceCream', name: 'Ice cream', emoji: '🍨', price: 15, size: 0.1, group: 'kitchen', fx: '😋', says: 'loves ice cream' },
  { id: 'juice', name: 'Juice', emoji: '🧃', price: 10, size: 0.09, group: 'kitchen' },
  // Bedroom
  { id: 'bed', name: 'Bed', emoji: '🛏️', price: 40, size: 0.3, group: 'bedroom', draw: 'bed', wide: 1.6, seat: 0.45, sleep: true },
  { id: 'mirror', name: 'Mirror', emoji: '🪞', price: 30, size: 0.2, group: 'bedroom', fx: '✨', says: 'makes a silly face' },
  { id: 'dresser', name: 'Dresser', emoji: '🗄️', price: 35, size: 0.22, group: 'bedroom', top: 0.95 },
  { id: 'nightlight', name: 'Night light', emoji: '💡', price: 15, size: 0.11, group: 'bedroom', light: true },
  { id: 'books', name: 'Books', emoji: '📚', price: 15, size: 0.12, group: 'bedroom', fx: '📖', says: 'reads a story' },
  { id: 'backpack', name: 'Backpack', emoji: '🎒', price: 20, size: 0.13, group: 'bedroom' },
  { id: 'dolls', name: 'Nesting dolls', emoji: '🪆', price: 20, size: 0.12, group: 'bedroom' },
  { id: 'teddy', name: 'Teddy bear', emoji: '🧸', price: 15, size: 0.14, group: 'bedroom', fx: '💕', says: 'hugs the teddy' },
  { id: 'guitar', name: 'Guitar', emoji: '🎸', price: 30, size: 0.2, group: 'bedroom', fx: '🎵', says: 'strums the guitar' },
  { id: 'alarm', name: 'Alarm clock', emoji: '⏰', price: 15, size: 0.1, group: 'bedroom', fx: '🔔', says: 'wakes up with a ring' },
  { id: 'crown', name: 'Crown', emoji: '👑', price: 30, size: 0.1, group: 'bedroom', fx: '✨', says: 'feels like royalty' },
  { id: 'slippers', name: 'Slippers', emoji: '🩴', price: 10, size: 0.08, group: 'bedroom' },
  // Bathroom
  { id: 'sponge', name: 'Sponge', emoji: '🧽', price: 10, size: 0.09, group: 'bathroom', fx: '🫧', says: 'scrubs up' },
  { id: 'looRoll', name: 'Toilet paper', emoji: '🧻', price: 10, size: 0.1, group: 'bathroom' },
  { id: 'lotion', name: 'Lotion', emoji: '🧴', price: 10, size: 0.1, group: 'bathroom', fx: '✨', says: 'smells nice' },
  { id: 'toothbrush', name: 'Toothbrush', emoji: '🪥', price: 10, size: 0.1, group: 'bathroom', fx: '😁', says: 'brushes teeth' },
  { id: 'soap', name: 'Soap', emoji: '🧼', price: 10, size: 0.08, group: 'bathroom', fx: '🫧', says: 'washes up' },
  { id: 'basket', name: 'Laundry basket', emoji: '🧺', price: 15, size: 0.14, group: 'bathroom', fx: '👕', says: 'folds the laundry' },
  { id: 'bubbles', name: 'Bubbles', emoji: '🫧', price: 10, size: 0.1, group: 'bathroom', fx: '🫧', says: 'pops the bubbles' },
  { id: 'boat', name: 'Toy boat', emoji: '⛵', price: 15, size: 0.11, group: 'bathroom', fx: '🌊', says: 'sails the toy boat' },
  // Appliances and gadgets
  { id: 'laptop', name: 'Laptop', emoji: '💻', price: 45, size: 0.1, group: 'appliances', fx: '⌨️', says: 'types a story' },
  { id: 'computer', name: 'Computer', emoji: '🖥️', price: 50, size: 0.15, group: 'appliances', fx: '🖱️', says: 'plays on the computer' },
  { id: 'phone', name: 'Phone', emoji: '☎️', price: 20, size: 0.1, group: 'appliances', fx: '📞', says: 'answers the phone' },
  { id: 'camera', name: 'Camera', emoji: '📷', price: 30, size: 0.1, group: 'appliances', fx: '📸', says: 'says cheese' },
  { id: 'headphones', name: 'Headphones', emoji: '🎧', price: 25, size: 0.1, group: 'appliances', fx: '🎵', says: 'listens to music' },
  { id: 'printer', name: 'Printer', emoji: '🖨️', price: 35, size: 0.11, group: 'appliances', fx: '📄', says: 'prints a picture' },
  { id: 'microphone', name: 'Microphone', emoji: '🎤', price: 25, size: 0.11, group: 'appliances', fx: '🎶', says: 'sings a song' },
  { id: 'flashlight', name: 'Flashlight', emoji: '🔦', price: 15, size: 0.11, group: 'appliances', light: true },
  // Tap it to print small toys from filament (constants/printer.ts).
  { id: PRINTER_ITEM, name: '3D printer', emoji: '🖨️', price: 150, size: 0.3, wide: 0.9, group: 'appliances' },
  // Toys and fun
  { id: 'ball', name: 'Ball', emoji: '⚽', price: 10, size: 0.1, group: 'toys', fx: '💫', says: 'kicks the ball' },
  { id: 'duck', name: 'Rubber duck', emoji: '🦆', price: 10, size: 0.1, group: 'toys', fx: '💦', says: 'hears quack, quack' },
  { id: 'car', name: 'Toy car', emoji: '🚗', price: 20, size: 0.12, group: 'toys', fx: '💨', says: 'goes vroom' },
  { id: 'kite', name: 'Kite', emoji: '🪁', price: 20, size: 0.16, group: 'toys', fx: '🌬️' },
  { id: 'balloon', name: 'Balloon', emoji: '🎈', price: 15, size: 0.16, group: 'toys' },
  { id: 'blocks', name: 'Blocks', emoji: '🧱', price: 15, size: 0.11, group: 'toys', fx: '🏰', says: 'builds a castle' },
  { id: 'yoyo', name: 'Yo-yo', emoji: '🪀', price: 10, size: 0.1, group: 'toys', fx: '🌀' },
  { id: 'game', name: 'Video game', emoji: '🎮', price: 30, size: 0.11, group: 'toys', fx: '👾', says: 'plays a game' },
  { id: 'drum', name: 'Drum', emoji: '🥁', price: 25, size: 0.14, group: 'toys', fx: '💥', says: 'plays the drum' },
  // Bought folded up: tap it to set it up, then crawl inside (constants/fort.ts).
  { id: FORT_ITEM, name: 'Blanket fort', emoji: '⛺', price: FORT_PRICE, size: 0.26, wide: FORT_SHAPE.wide, group: 'toys' },
  // Squishy dumplings, from plain to gold (constants/dumplings.ts).
  ...DUMPLING_ITEMS,
  { id: 'robot', name: 'Robot', emoji: '🤖', price: 30, size: 0.14, group: 'toys', fx: '⚡', says: 'dances like a robot' },
  { id: 'puzzle', name: 'Puzzle', emoji: '🧩', price: 15, size: 0.1, group: 'toys', fx: '🎉', says: 'finishes the puzzle' },
  { id: 'unicorn', name: 'Unicorn', emoji: '🦄', price: 25, size: 0.15, group: 'toys', fx: '🌈', says: 'rides the unicorn' },
  { id: 'dice', name: 'Dice', emoji: '🎲', price: 10, size: 0.08, group: 'toys', fx: '🎲', says: 'rolls a six' },
  { id: 'skateboard', name: 'Skateboard', emoji: '🛹', price: 25, size: 0.12, group: 'toys', fx: '💨', says: 'does a trick' },
  // Stitch, drawn as our own fan-style pictures
  { id: 'stitchPlush', name: 'Stitch plush', emoji: '@stitch', price: 40, size: 0.16, group: 'stitch', fx: '💙', says: 'hugs Stitch. Ohana!' },
  { id: 'stitchUkulele', name: 'Ukulele', emoji: '@stitch-ukulele', price: 30, size: 0.18, group: 'stitch', fx: '🎶', says: 'strums the ukulele' },
  { id: 'stitchShip', name: 'Spaceship', emoji: '@stitch-ship', price: 40, size: 0.16, group: 'stitch', fx: '🚀', says: 'zooms off in the spaceship' },
  { id: 'stitchSurf', name: 'Surfboard', emoji: '@stitch-surfboard', price: 30, size: 0.22, group: 'stitch', fx: '🌊', says: 'rides a wave' },
  { id: 'hibiscus', name: 'Hibiscus flower', emoji: '@hibiscus', price: 15, size: 0.1, group: 'stitch' },
  { id: 'stitchTiki', name: 'Hawaiian lei', emoji: '🌺', price: 20, size: 0.1, group: 'stitch', fx: '🌺', says: 'says Aloha!' },
  // Bluey
  { id: 'blueyPlush', name: 'Bluey plush', emoji: '@bluey', price: 40, size: 0.16, group: 'bluey', fx: '💙', says: 'plays a game with Bluey' },
  { id: 'bingoPlush', name: 'Bingo plush', emoji: '@bingo', price: 40, size: 0.16, group: 'bluey', fx: '🧡', says: 'plays with Bingo' },
  { id: 'keepyUppy', name: 'Keepy uppy balloon', emoji: '@keepy-uppy', price: 20, size: 0.18, group: 'bluey', fx: '🎈', says: 'plays keepy uppy' },
  { id: 'xylophone', name: 'Magic xylophone', emoji: '@magic-xylophone', price: 30, size: 0.13, group: 'bluey', fx: '🎶', says: 'plays the magic xylophone' },
  { id: 'heelerSign', name: 'Heeler home sign', emoji: '@heeler-sign', price: 25, size: 0.2, group: 'bluey' },
  { id: 'pawprint', name: 'Paw print', emoji: '@pawprint', price: 10, size: 0.1, group: 'bluey' },
  // Halloween, sold in October only
  { id: 'pumpkin', name: 'Jack-o’-lantern', emoji: '🎃', price: 15, size: 0.14, group: 'halloween', month: OCTOBER, light: true },
  { id: 'ghost', name: 'Friendly ghost', emoji: '👻', price: 20, size: 0.16, group: 'halloween', month: OCTOBER, fx: '💬', says: 'hears the ghost say Boo!' },
  { id: 'bat', name: 'Bat', emoji: '🦇', price: 15, size: 0.12, group: 'halloween', month: OCTOBER },
  { id: 'web', name: 'Spider web', emoji: '🕸️', price: 10, size: 0.18, group: 'halloween', month: OCTOBER },
  { id: 'spider', name: 'Spider', emoji: '🕷️', price: 10, size: 0.1, group: 'halloween', month: OCTOBER },
  { id: 'candy', name: 'Candy', emoji: '🍬', price: 10, size: 0.09, group: 'halloween', month: OCTOBER },
  { id: 'lollipop', name: 'Lollipop', emoji: '🍭', price: 10, size: 0.12, group: 'halloween', month: OCTOBER },
  { id: 'broom', name: 'Witch’s broom', emoji: '🧹', price: 20, size: 0.2, group: 'halloween', month: OCTOBER, fx: '🌙', says: 'zooms on the broom' },
  { id: 'crystal', name: 'Crystal ball', emoji: '🔮', price: 25, size: 0.12, group: 'halloween', month: OCTOBER, fx: '✨', says: 'sees the future' },
  { id: 'candle', name: 'Spooky candle', emoji: '🕯️', price: 15, size: 0.12, group: 'halloween', month: OCTOBER, light: true, candle: '#8E6CC9' },
  // Thanksgiving, sold in November only
  { id: 'turkey', name: 'Turkey', emoji: '🦃', price: 25, size: 0.18, group: 'thanksgiving', month: NOVEMBER, fx: '💬', says: 'hears gobble, gobble' },
  { id: 'pie', name: 'Pumpkin pie', emoji: '🥧', price: 15, size: 0.1, group: 'thanksgiving', month: NOVEMBER },
  { id: 'corn', name: 'Corn', emoji: '🌽', price: 10, size: 0.1, group: 'thanksgiving', month: NOVEMBER },
  { id: 'drumstick', name: 'Drumstick', emoji: '🍗', price: 15, size: 0.1, group: 'thanksgiving', month: NOVEMBER },
  { id: 'sweetPotato', name: 'Sweet potato', emoji: '🍠', price: 10, size: 0.1, group: 'thanksgiving', month: NOVEMBER },
  { id: 'harvest', name: 'Harvest basket', emoji: '🧺', price: 20, size: 0.13, group: 'thanksgiving', month: NOVEMBER },
  { id: 'leaves', name: 'Fall leaves', emoji: '🍂', price: 10, size: 0.1, group: 'thanksgiving', month: NOVEMBER, fx: '🍁', says: 'jumps in the leaves' },
  { id: 'maple', name: 'Maple leaf', emoji: '🍁', price: 10, size: 0.1, group: 'thanksgiving', month: NOVEMBER },
  { id: 'acorn', name: 'Acorn', emoji: '🌰', price: 10, size: 0.08, group: 'thanksgiving', month: NOVEMBER },
  { id: 'sunflower', name: 'Sunflower', emoji: '🌻', price: 15, size: 0.17, group: 'thanksgiving', month: NOVEMBER },
  // Hung up from the easel's My pictures, never bought.
  { id: PICTURE_ITEM, name: 'My picture', emoji: '🖼️', price: 0, size: 0.3, group: 'furniture', wide: 0.8, hidden: true },
];

/** Free paint colors the player can switch between. */
export const WALL_COLORS = ['#F3E6D3', '#FBE3EA', '#DDEFFB', '#E3F3DC', '#EDE4FA', '#FFF3C4', '#FFD8B5', '#3E3A5C'];
export const FLOOR_COLORS = ['#C98F5E', '#E7CFC4', '#B9C7D9', '#A8C79A', '#D9B8E8', '#8D6E63', '#F2F2F2', '#2F2B40'];

/** Things a home can hold for each room it has, so it stays tidy enough to play in. */
export const MAX_THINGS_PER_ROOM = 40;

/** Drawn height of a buddy, as a share of the room's size unit. */
export const BUDDY_SIZE = 0.38;

export function findRoomItem(id: string): RoomItem | undefined {
  return ROOM_ITEMS.find((item) => item.id === id) ?? printedItem(id) ?? builtFortItem(id) ?? townItem(id);
}

/** True when the shop sells the item in this month (0 = January). */
export function inSeason(item: RoomItem, month: number): boolean {
  return item.month === undefined || item.month === month;
}

/** Small things can be held, kept in cupboards and set on tables, shelves and seats. */
export function isSmall(item: RoomItem): boolean {
  return !item.draw && item.seat === undefined && item.top === undefined && item.size <= 0.2;
}

/**
 * Built-in pieces of each room. Across, `left` and `width` are in screens from the area's
 * left wall (an area is ROOM_SPAN screens wide); up, `bottom` (above the floor line) and
 * `height` are in the room's size unit.
 */
export interface FixtureSpot {
  /** The room it is in: a look's id in the constants below, the room's id (HouseRoom.id) once placed in a home. */
  area: string;
  left: number;
  width: number;
  bottom: number;
  height: number;
}

export type CupboardKind = 'cupboard' | 'fridge' | 'freezer' | 'oven' | 'wardrobe' | 'drawers' | 'washer';

/** A built-in with a door that opens onto shelves things can be kept on. */
export interface Cupboard extends FixtureSpot {
  id: string;
  name: string;
  kind: CupboardKind;
  shelves: number;
  /** Door panels drawn when it is shut. */
  doors: number;
}

export const CUPBOARDS: Cupboard[] = [
  { id: 'upper', name: 'cupboard', kind: 'cupboard', area: 'kitchen', left: 0.06, width: 0.54, bottom: 0.47, height: 0.25, shelves: 2, doors: 3 },
  { id: 'underLeft', name: 'cupboard', kind: 'cupboard', area: 'kitchen', left: 0.075, width: 0.16, bottom: 0.02, height: 0.19, shelves: 1, doors: 1 },
  { id: 'oven', name: 'oven', kind: 'oven', area: 'kitchen', left: 0.25, width: 0.17, bottom: 0.02, height: 0.19, shelves: 1, doors: 1 },
  { id: 'underRight', name: 'cupboard', kind: 'cupboard', area: 'kitchen', left: 0.43, width: 0.16, bottom: 0.02, height: 0.19, shelves: 1, doors: 1 },
  { id: 'freezer', name: 'freezer', kind: 'freezer', area: 'kitchen', left: 0.68, width: 0.24, bottom: 0.38, height: 0.2, shelves: 1, doors: 1 },
  { id: 'fridge', name: 'fridge', kind: 'fridge', area: 'kitchen', left: 0.68, width: 0.24, bottom: 0, height: 0.37, shelves: 2, doors: 1 },
  { id: 'wardrobe', name: 'wardrobe', kind: 'wardrobe', area: 'bedroom', left: 0.64, width: 0.3, bottom: 0, height: 0.62, shelves: 3, doors: 2 },
  { id: 'pantry', name: 'pantry', kind: 'cupboard', area: 'kitchen', left: 1.95, width: 0.3, bottom: 0, height: 0.6, shelves: 3, doors: 2 },
  { id: 'bookcase', name: 'bookcase', kind: 'cupboard', area: 'bedroom', left: 2.1, width: 0.28, bottom: 0, height: 0.5, shelves: 3, doors: 2 },
  { id: 'vanity', name: 'sink cupboard', kind: 'cupboard', area: 'bathroom', left: 1.75, width: 0.36, bottom: 0, height: 0.22, shelves: 1, doors: 2 },
  { id: 'cabinet', name: 'mirror cabinet', kind: 'cupboard', area: 'bathroom', left: 1.8, width: 0.26, bottom: 0.4, height: 0.2, shelves: 2, doors: 1 },
  { id: 'toyChest', name: 'toy chest', kind: 'cupboard', area: 'playroom', left: 0.12, width: 0.36, bottom: 0, height: 0.2, shelves: 1, doors: 1 },
  { id: 'toyShelf', name: 'toy shelf', kind: 'cupboard', area: 'playroom', left: 2.13, width: 0.32, bottom: 0, height: 0.55, shelves: 3, doors: 2 },
  { id: 'tvUnit', name: 'TV cabinet', kind: 'cupboard', area: 'living', left: 2.15, width: 0.3, bottom: 0, height: 0.14, shelves: 1, doors: 2 },
  { id: 'dresser', name: 'dresser', kind: 'drawers', area: 'bedroom', left: 1.78, width: 0.27, bottom: 0, height: 0.26, shelves: 3, doors: 1 },
  { id: 'washer', name: 'washing machine', kind: 'washer', area: 'bathroom', left: 2.18, width: 0.26, bottom: 0, height: 0.26, shelves: 1, doors: 1 },
  { id: 'playTvUnit', name: 'TV cabinet', kind: 'cupboard', area: 'playroom', left: 1.15, width: 0.3, bottom: 0, height: 0.14, shelves: 1, doors: 2 },
  // The bought rooms.
  { id: 'studyBooks', name: 'bookcase', kind: 'cupboard', area: 'study', left: 0.6, width: 0.28, bottom: 0, height: 0.5, shelves: 3, doors: 2 },
  { id: 'toolCabinet', name: 'tool cabinet', kind: 'cupboard', area: 'garage', left: 1.85, width: 0.3, bottom: 0, height: 0.45, shelves: 3, doors: 2 },
  { id: 'wardrobe2', name: 'wardrobe', kind: 'wardrobe', area: 'bedroom2', left: 1.25, width: 0.3, bottom: 0, height: 0.62, shelves: 3, doors: 2 },
  { id: 'dresser2', name: 'dresser', kind: 'drawers', area: 'bedroom2', left: 1.7, width: 0.27, bottom: 0, height: 0.26, shelves: 3, doors: 1 },
  { id: 'toyChest3', name: 'toy chest', kind: 'cupboard', area: 'bedroom3', left: 1.65, width: 0.36, bottom: 0, height: 0.2, shelves: 1, doors: 1 },
];

/** A built-in ledge small things can stand on, `bottom` up from the floor line. */
export interface Surface {
  id: string;
  area: string;
  left: number;
  width: number;
  bottom: number;
  /** Drops this far below the ledge still land on it (a counter's front), in size units. */
  depth: number;
}

export const SURFACES: Surface[] = [
  { id: 'livingSill', area: 'living', left: 0.5, width: 0.44, bottom: 0.27, depth: 0.04 },
  { id: 'counter', area: 'kitchen', left: 0.06, width: 0.31, bottom: 0.26, depth: 0.2 },
  { id: 'bedSill', area: 'bedroom', left: 0.04, width: 0.34, bottom: 0.33, depth: 0.04 },
  { id: 'wallShelf', area: 'bedroom', left: 0.41, width: 0.19, bottom: 0.44, depth: 0.04 },
  { id: 'diningTable', area: 'kitchen', left: 1.2, width: 0.5, bottom: 0.2, depth: 0.08 },
  { id: 'desk', area: 'bedroom', left: 1.25, width: 0.45, bottom: 0.2, depth: 0.08 },
  { id: 'vanityTop', area: 'bathroom', left: 1.75, width: 0.36, bottom: 0.22, depth: 0.08 },
  { id: 'chestTop', area: 'playroom', left: 0.12, width: 0.36, bottom: 0.2, depth: 0.06 },
  { id: 'playShelf', area: 'playroom', left: 1.1, width: 0.4, bottom: 0.42, depth: 0.04 },
  { id: 'mantel', area: 'living', left: 1.0, width: 0.6, bottom: 0.3, depth: 0.04 },
  { id: 'dresserTop', area: 'bedroom', left: 1.78, width: 0.27, bottom: 0.26, depth: 0.06 },
  { id: 'washerTop', area: 'bathroom', left: 2.18, width: 0.26, bottom: 0.26, depth: 0.06 },
  { id: 'studyDesk', area: 'study', left: 1.05, width: 0.5, bottom: 0.2, depth: 0.08 },
  { id: 'dresser2Top', area: 'bedroom2', left: 1.7, width: 0.27, bottom: 0.26, depth: 0.06 },
  { id: 'toyChest3Top', area: 'bedroom3', left: 1.65, width: 0.36, bottom: 0.2, depth: 0.06 },
];

/** Built-in appliances drawn into a room that switch on and off, or (a chalkboard) change on each tap. */
export type ApplianceKind =
  | 'fireplace'
  | 'tv'
  | 'tub'
  | 'toilet'
  | 'ballPit'
  | 'chalkboard'
  | 'microwave'
  | 'dishwasher'
  | 'aquarium'
  | 'fan'
  // The backyard
  | 'treeHouse'
  | 'swingSet'
  | 'playScape'
  | 'trampoline'
  // The bought rooms
  | 'computer'
  | 'globe'
  | 'garageDoor'
  | 'car'
  | 'bed'
  | 'bunkBed'
  | 'starLamp';

export interface Appliance extends FixtureSpot {
  id: string;
  name: string;
  kind: ApplianceKind;
}

export const APPLIANCES: Appliance[] = [
  { id: 'fireplace', name: 'fireplace', kind: 'fireplace', area: 'living', left: 1.0, width: 0.6, bottom: 0, height: 0.3 },
  { id: 'livingTv', name: 'TV', kind: 'tv', area: 'living', left: 2.17, width: 0.26, bottom: 0.14, height: 0.17 },
  { id: 'tub', name: 'bathtub', kind: 'tub', area: 'bathroom', left: 0.2, width: 0.62, bottom: 0, height: 0.6 },
  { id: 'toilet', name: 'toilet', kind: 'toilet', area: 'bathroom', left: 1.38, width: 0.2, bottom: 0, height: 0.26 },
  { id: 'ballPit', name: 'ball pit', kind: 'ballPit', area: 'playroom', left: 0.55, width: 0.5, bottom: 0, height: 0.16 },
  { id: 'playTv', name: 'TV', kind: 'tv', area: 'playroom', left: 1.17, width: 0.26, bottom: 0.14, height: 0.17 },
  { id: 'chalkboard', name: 'chalkboard', kind: 'chalkboard', area: 'playroom', left: 1.6, width: 0.42, bottom: 0.18, height: 0.3 },
  { id: 'microwave', name: 'microwave', kind: 'microwave', area: 'kitchen', left: 0.38, width: 0.21, bottom: 0.26, height: 0.15 },
  { id: 'dishwasher', name: 'dishwasher', kind: 'dishwasher', area: 'kitchen', left: 1.74, width: 0.18, bottom: 0, height: 0.2 },
  { id: 'aquarium', name: 'fish tank', kind: 'aquarium', area: 'living', left: 1.68, width: 0.34, bottom: 0, height: 0.22 },
  { id: 'fan', name: 'fan', kind: 'fan', area: 'bedroom', left: 0.99, width: 0.16, bottom: 0, height: 0.27 },
  // The backyard: a tree with a tree house (tap it to climb inside), swings, a fort with a slide, and a trampoline.
  { id: 'treeHouse', name: 'tree house', kind: 'treeHouse', area: 'backyard', left: 0.05, width: 0.5, bottom: 0, height: 0.56 },
  { id: 'swingSet', name: 'swings', kind: 'swingSet', area: 'backyard', left: 0.62, width: 0.8, bottom: 0, height: 0.6 },
  { id: 'playScape', name: 'slide', kind: 'playScape', area: 'backyard', left: 1.52, width: 0.58, bottom: 0, height: 0.55 },
  { id: 'trampoline', name: 'trampoline', kind: 'trampoline', area: 'backyard', left: 2.15, width: 0.33, bottom: 0, height: 0.14 },
  // The study
  { id: 'computer', name: 'computer', kind: 'computer', area: 'study', left: 1.25, width: 0.24, bottom: 0.2, height: 0.2 },
  { id: 'globe', name: 'globe', kind: 'globe', area: 'study', left: 1.7, width: 0.2, bottom: 0, height: 0.3 },
  // The garage
  { id: 'garageDoor', name: 'garage door', kind: 'garageDoor', area: 'garage', left: 0.08, width: 0.75, bottom: 0, height: 0.55 },
  { id: 'car', name: 'car', kind: 'car', area: 'garage', left: 0.95, width: 0.72, bottom: 0, height: 0.26 },
  // Bedroom 2 and 3
  { id: 'bed2', name: 'bed', kind: 'bed', area: 'bedroom2', left: 0.48, width: 0.6, bottom: 0, height: 0.3 },
  { id: 'bunkBed', name: 'bunk bed', kind: 'bunkBed', area: 'bedroom3', left: 0.1, width: 0.55, bottom: 0, height: 0.6 },
  { id: 'starLamp', name: 'star lamp', kind: 'starLamp', area: 'bedroom3', left: 0.82, width: 0.14, bottom: 0, height: 0.14 },
];

/** Appliances small things go inside: where in the appliance's box, as shares of it, and how many fit. */
export const NOOKS: Partial<Record<ApplianceKind, { left: number; top: number; width: number; height: number; fits: number }>> = {
  microwave: { left: 0.07, top: 0.14, width: 0.62, height: 0.66, fits: 1 },
  dishwasher: { left: 0.12, top: 0.2, width: 0.76, height: 0.36, fits: 4 },
};

/** How far up the tree house's floor is, and the rest of its shape, as shares of the tree's box height. */
export const TREE_HOUSE = { roofTop: 0, wallTop: 0.12, sill: 0.34, floor: 0.5 } as const;
/** The fort's platform and the slide off it, as shares of the play scape's box. */
export const FORT = { width: 0.42, platform: 0.5 } as const;

/**
 * A spot in a built-in a buddy can be dropped into: in the bathtub, on the toilet, in the ball pit.
 * Across like a FixtureSpot; `bottom` is where the buddy sits and below `rim` (both in size units
 * above the floor line) it is hidden behind the built-in's front.
 */
export interface BuiltInSeat {
  id: string;
  /** The appliance it belongs to. */
  appliance: string;
  name: string;
  area: string;
  left: number;
  width: number;
  bottom: number;
  rim?: number;
  /** Drawn this much smaller than a buddy usually is (to fit in the tree house or a bunk). */
  scale?: number;
  /** A bed: buddies in it nap (until it is tapped to bounce on). */
  sleep?: boolean;
  /** A swing hanging from a bar this high above the floor (in size units): the buddy swings from there. */
  pivot?: number;
  /** Only one buddy fits. */
  one?: boolean;
}

export const BUILT_IN_SEATS: BuiltInSeat[] = [
  { id: 'inTub', appliance: 'tub', name: 'bathtub', area: 'bathroom', left: 0.3, width: 0.42, bottom: 0.06, rim: 0.22 },
  { id: 'onToilet', appliance: 'toilet', name: 'toilet', area: 'bathroom', left: 1.4, width: 0.16, bottom: 0.05, rim: 0.13 },
  { id: 'inBallPit', appliance: 'ballPit', name: 'ball pit', area: 'playroom', left: 0.6, width: 0.4, bottom: 0.02, rim: 0.12 },
  // The backyard. The tree house sits at 0.5 of the tree's 0.56 height (0.28 up) and buddies look out over its sill.
  { id: 'inTreeHouse', appliance: 'treeHouse', name: 'tree house', area: 'backyard', left: 0.16, width: 0.28, bottom: 0.28, rim: 0.37, scale: 0.55 },
  { id: 'onSwing1', appliance: 'swingSet', name: 'swing', area: 'backyard', left: 0.62 + 0.8 * 0.27 - 0.03, width: 0.06, bottom: 0.1, pivot: 0.57, one: true },
  { id: 'onSwing2', appliance: 'swingSet', name: 'swing', area: 'backyard', left: 0.62 + 0.8 * 0.73 - 0.03, width: 0.06, bottom: 0.1, pivot: 0.57, one: true },
  { id: 'onFort', appliance: 'playScape', name: 'fort', area: 'backyard', left: 1.54, width: 0.2, bottom: 0.55 * 0.5 },
  { id: 'onTrampoline', appliance: 'trampoline', name: 'trampoline', area: 'backyard', left: 2.19, width: 0.25, bottom: 0.1 },
  // The bought rooms.
  { id: 'inCar', appliance: 'car', name: 'car', area: 'garage', left: 1.1, width: 0.22, bottom: 0.06, rim: 0.17, one: true },
  { id: 'inBed2', appliance: 'bed2', name: 'bed', area: 'bedroom2', left: 0.62, width: 0.36, bottom: 0.11, rim: 0.15, sleep: true },
  { id: 'bunkTop', appliance: 'bunkBed', name: 'top bunk', area: 'bedroom3', left: 0.2, width: 0.35, bottom: 0.34, rim: 0.38, scale: 0.72, sleep: true },
  { id: 'bunkBottom', appliance: 'bunkBed', name: 'bottom bunk', area: 'bedroom3', left: 0.2, width: 0.35, bottom: 0.05, rim: 0.09, scale: 0.72, sleep: true },
];

export function findBuiltInSeat(id: string): BuiltInSeat | undefined {
  const [room, base] = splitBuiltIn(id);
  const s = BUILT_IN_SEATS.find((f) => f.id === base);
  return s && room ? { ...s, id, area: room, appliance: builtInId(room, s.appliance) } : s;
}

/** Pictures a chalkboard cycles through; the first is a clean board. */
export const CHALK_DRAWINGS = ['', 'sun', 'house', 'smiley face'];

/**
 * A built-in light to tap: a switch that turns its room's lights off and on, or a lamp.
 * Drawn as its emoji, a lamp or a switch plate, `size` tall (in size units), centered `x` screens from the left wall.
 */
export interface Gadget {
  id: string;
  name: string;
  area: string;
  x: number;
  bottom: number;
  size: number;
  /** What it looks like; with more than one, each tap shows the next. None draws a switch plate or lamp. */
  looks: string[];
  /** Drawn as a desk lamp. */
  lamp?: boolean;
  fx?: string;
  says?: string;
  /** Turns the lights in its area off and on. */
  lightSwitch?: boolean;
  /** Glows while switched on. */
  glow?: boolean;
}

export const GADGETS: Gadget[] = [
  { id: 'livingSwitch', name: 'light switch', area: 'living', x: 0.32, bottom: 0.3, size: 0.06, looks: [], lightSwitch: true },
  { id: 'kitchenSwitch', name: 'light switch', area: 'kitchen', x: 1.0, bottom: 0.3, size: 0.06, looks: [], lightSwitch: true },
  { id: 'bedSwitch', name: 'light switch', area: 'bedroom', x: 1.05, bottom: 0.3, size: 0.06, looks: [], lightSwitch: true },
  { id: 'deskLamp', name: 'desk lamp', area: 'bedroom', x: 1.35, bottom: 0.2, size: 0.2, looks: [], lamp: true, glow: true },
  { id: 'bathSwitch', name: 'light switch', area: 'bathroom', x: 0.1, bottom: 0.3, size: 0.06, looks: [], lightSwitch: true },
  { id: 'playSwitch', name: 'light switch', area: 'playroom', x: 0.6, bottom: 0.3, size: 0.06, looks: [], lightSwitch: true },
  { id: 'studySwitch', name: 'light switch', area: 'study', x: 0.95, bottom: 0.3, size: 0.06, looks: [], lightSwitch: true },
  { id: 'studyLamp', name: 'desk lamp', area: 'study', x: 1.13, bottom: 0.2, size: 0.2, looks: [], lamp: true, glow: true },
  { id: 'garageSwitch', name: 'light switch', area: 'garage', x: 2.3, bottom: 0.3, size: 0.06, looks: [], lightSwitch: true },
  { id: 'bed2Switch', name: 'light switch', area: 'bedroom2', x: 1.16, bottom: 0.3, size: 0.06, looks: [], lightSwitch: true },
  { id: 'bed2Lamp', name: 'lamp', area: 'bedroom2', x: 1.8, bottom: 0.26, size: 0.18, looks: [], lamp: true, glow: true },
  { id: 'bed3Switch', name: 'light switch', area: 'bedroom3', x: 0.74, bottom: 0.3, size: 0.06, looks: [], lightSwitch: true },
];

export function findCupboard(id: string): Cupboard | undefined {
  const [room, base] = splitBuiltIn(id);
  const c = CUPBOARDS.find((f) => f.id === base);
  return c && room ? { ...c, id, area: room } : c;
}

export function findSurface(id: string): Surface | undefined {
  const [room, base] = splitBuiltIn(id);
  const s = SURFACES.find((f) => f.id === base);
  return s && room ? { ...s, id, area: room } : s;
}

// --- Built-ins in a home ---
//
// The built-ins above are written for each look. A room whose id is its look's id (the rooms
// every home started with, and the ones that were bought before rooms could be built) uses
// them as they are. A built room gets its own copies, with ids that start with the room's id
// and BUILT_IN_SEP, so two bedrooms each have their own wardrobe.

/** Between a built room's id and the id of one of its built-ins. */
export const BUILT_IN_SEP = '~';

/** A built-in's id in a room: as written for the room's look, or with the room's id in front for a built room. */
export function builtInId(roomId: string, baseId: string): string {
  return roomId in LOOK_IDS ? baseId : roomId + BUILT_IN_SEP + baseId;
}

const LOOK_IDS: Record<string, true> = Object.fromEntries(HOME_AREAS.map((a) => [a.id, true]));

/** A built-in id split into its built room's id (null for a look's own) and the id as written above. */
export function splitBuiltIn(id: string): [string | null, string] {
  const at = id.indexOf(BUILT_IN_SEP);
  return at < 0 ? [null, id] : [id.slice(0, at), id.slice(at + 1)];
}

/** A room in a home as the built-ins need it. */
export interface RoomPlace {
  id: string;
  look: AreaId;
}

/** Every built-in of a home, each placed in its room. */
export interface BuiltIns {
  cupboards: Cupboard[];
  surfaces: Surface[];
  appliances: Appliance[];
  seats: BuiltInSeat[];
  gadgets: Gadget[];
}

/** Copies of the built-ins written for each room's look, placed in that room. */
export function placeBuiltIns<T extends { area: string; id?: string }>(list: T[], rooms: RoomPlace[]): T[] {
  const out: T[] = [];
  for (const r of rooms) {
    for (const f of list) {
      if (f.area !== r.look) continue;
      out.push(r.id === r.look ? f : { ...f, area: r.id, ...(f.id !== undefined ? { id: builtInId(r.id, f.id) } : {}) });
    }
  }
  return out;
}

const builtInCache = new WeakMap<RoomPlace[], BuiltIns>();

/** The built-ins of a home with these rooms. */
export function builtInsOf(rooms: RoomPlace[]): BuiltIns {
  const hit = builtInCache.get(rooms);
  if (hit) return hit;
  const built: BuiltIns = {
    cupboards: placeBuiltIns(CUPBOARDS, rooms),
    surfaces: placeBuiltIns(SURFACES, rooms),
    appliances: placeBuiltIns(APPLIANCES, rooms),
    seats: placeBuiltIns(BUILT_IN_SEATS, rooms).map((s) => {
      const [room] = splitBuiltIn(s.id);
      return room ? { ...s, appliance: builtInId(room, s.appliance) } : s;
    }),
    gadgets: placeBuiltIns(GADGETS, rooms),
  };
  builtInCache.set(rooms, built);
  return built;
}
