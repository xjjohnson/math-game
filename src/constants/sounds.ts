import type { AudioSource } from 'expo-audio';

import type { PersonLook } from '@/constants/wardrobe';
import type { RoomItem, Appliance } from '@/constants/room';

/** Every sound file (made by scripts/make-sounds.mjs). Swapping a file changes the sound, over the air. */
export const SOUND_FILES = {
  babyGasp: require('../../assets/sounds/babyGasp.wav'),
  babyGiggle: require('../../assets/sounds/babyGiggle.wav'),
  babyYum: require('../../assets/sounds/babyYum.wav'),
  beep: require('../../assets/sounds/beep.wav'),
  bell: require('../../assets/sounds/bell.wav'),
  bigSplash: require('../../assets/sounds/bigSplash.wav'),
  boing: require('../../assets/sounds/boing.wav'),
  boo: require('../../assets/sounds/boo.wav'),
  bubbles: require('../../assets/sounds/bubbles.wav'),
  cheer: require('../../assets/sounds/cheer.wav'),
  click: require('../../assets/sounds/click.wav'),
  coin: require('../../assets/sounds/coin.wav'),
  correct: require('../../assets/sounds/correct.wav'),
  critterGasp: require('../../assets/sounds/critterGasp.wav'),
  critterGiggle: require('../../assets/sounds/critterGiggle.wav'),
  critterYum: require('../../assets/sounds/critterYum.wav'),
  crunch: require('../../assets/sounds/crunch.wav'),
  curtain: require('../../assets/sounds/curtain.wav'),
  dice: require('../../assets/sounds/dice.wav'),
  ding: require('../../assets/sounds/ding.wav'),
  doorClose: require('../../assets/sounds/doorClose.wav'),
  doorOpen: require('../../assets/sounds/doorOpen.wav'),
  drawer: require('../../assets/sounds/drawer.wav'),
  drop: require('../../assets/sounds/drop.wav'),
  dropGlass: require('../../assets/sounds/dropGlass.wav'),
  dropMetal: require('../../assets/sounds/dropMetal.wav'),
  dropSoft: require('../../assets/sounds/dropSoft.wav'),
  dropWood: require('../../assets/sounds/dropWood.wav'),
  drum: require('../../assets/sounds/drum.wav'),
  fire: require('../../assets/sounds/fire.wav'),
  flush: require('../../assets/sounds/flush.wav'),
  gobble: require('../../assets/sounds/gobble.wav'),
  guitar: require('../../assets/sounds/guitar.wav'),
  horn: require('../../assets/sounds/horn.wav'),
  jingle: require('../../assets/sounds/jingle.wav'),
  kidGasp: require('../../assets/sounds/kidGasp.wav'),
  kidGiggle: require('../../assets/sounds/kidGiggle.wav'),
  kidYum: require('../../assets/sounds/kidYum.wav'),
  manGasp: require('../../assets/sounds/manGasp.wav'),
  manGiggle: require('../../assets/sounds/manGiggle.wav'),
  manYum: require('../../assets/sounds/manYum.wav'),
  piano: require('../../assets/sounds/piano.wav'),
  pickup: require('../../assets/sounds/pickup.wav'),
  poof: require('../../assets/sounds/poof.wav'),
  poolParty: require('../../assets/sounds/poolParty.wav'),
  pop: require('../../assets/sounds/pop.wav'),
  pour: require('../../assets/sounds/pour.wav'),
  powerOff: require('../../assets/sounds/powerOff.wav'),
  quack: require('../../assets/sounds/quack.wav'),
  radio: require('../../assets/sounds/radio.wav'),
  reward: require('../../assets/sounds/reward.wav'),
  ring: require('../../assets/sounds/ring.wav'),
  robot: require('../../assets/sounds/robot.wav'),
  rollDoor: require('../../assets/sounds/rollDoor.wav'),
  rustle: require('../../assets/sounds/rustle.wav'),
  shower: require('../../assets/sounds/shower.wav'),
  shutter: require('../../assets/sounds/shutter.wav'),
  sip: require('../../assets/sounds/sip.wav'),
  sizzle: require('../../assets/sounds/sizzle.wav'),
  snore: require('../../assets/sounds/snore.wav'),
  splash: require('../../assets/sounds/splash.wav'),
  squish: require('../../assets/sounds/squish.wav'),
  streak: require('../../assets/sounds/streak.wav'),
  tick: require('../../assets/sounds/tick.wav'),
  twinkle: require('../../assets/sounds/twinkle.wav'),
  typing: require('../../assets/sounds/typing.wav'),
  ukulele: require('../../assets/sounds/ukulele.wav'),
  vroom: require('../../assets/sounds/vroom.wav'),
  whirr: require('../../assets/sounds/whirr.wav'),
  whoosh: require('../../assets/sounds/whoosh.wav'),
  womanGasp: require('../../assets/sounds/womanGasp.wav'),
  womanGiggle: require('../../assets/sounds/womanGiggle.wav'),
  womanYum: require('../../assets/sounds/womanYum.wav'),
  wrong: require('../../assets/sounds/wrong.wav'),
  xylophone: require('../../assets/sounds/xylophone.wav'),
  zip: require('../../assets/sounds/zip.wav'),
} satisfies Record<string, AudioSource>;

export type SoundName = keyof typeof SOUND_FILES;

/** What each thing in the buddy home sounds like when it's tapped. Every item needs one (sounds.test.ts). */
const ITEM_SOUNDS: Record<string, SoundName> = {
  // Furniture
  couch: 'boing', chair: 'dropWood', table: 'dropWood', coffeeTable: 'dropWood', nightstand: 'drawer', stool: 'dropWood', bench: 'dropWood',
  beanbag: 'squish', armchair: 'boing', ottoman: 'squish', sideTable: 'dropWood', desk: 'drawer', bookshelf: 'rustle', dresser: 'drawer', bed: 'boing',
  // Living
  tv: 'radio', piano: 'piano', radio: 'radio', clock: 'tick', picture: 'twinkle', plant: 'pour', candleLiving: 'fire', lamp: 'click', fish: 'bubbles',
  trophy: 'reward', globe: 'whoosh', telescope: 'twinkle', vase: 'dropGlass',
  // Kitchen
  bowl: 'dropGlass', pan: 'sizzle', teapot: 'pour', plate: 'dropGlass', bread: 'crunch', apples: 'crunch', pizza: 'crunch', cookies: 'crunch',
  cupcake: 'crunch', cake: 'twinkle', honey: 'squish', milk: 'sip', cocoa: 'sip', iceCream: 'sip', juice: 'sip',
  // Bedroom
  mirror: 'twinkle', nightlight: 'click', books: 'rustle', backpack: 'zip', dolls: 'pop', teddy: 'squish', guitar: 'guitar', alarm: 'ring',
  crown: 'twinkle', slippers: 'dropSoft',
  // Bathroom
  sponge: 'squish', looRoll: 'rustle', lotion: 'squish', toothbrush: 'curtain', soap: 'bubbles', basket: 'rustle', bubbles: 'bubbles', boat: 'splash',
  // Appliances
  laptop: 'typing', computer: 'typing', phone: 'ring', camera: 'shutter', headphones: 'radio', printer: 'whirr', microphone: 'xylophone', flashlight: 'click',
  printer3d: 'beep',
  // Toys
  ball: 'boing', duck: 'quack', car: 'vroom', kite: 'whoosh', balloon: 'boing', blocks: 'dropWood', yoyo: 'whoosh', game: 'beep', drum: 'drum',
  robot: 'robot', puzzle: 'click', unicorn: 'twinkle', dice: 'dice', skateboard: 'whoosh', blanketFort: 'rustle',
  // Stitch and Bluey
  stitchPlush: 'squish', stitchUkulele: 'ukulele', stitchShip: 'whirr', stitchSurf: 'splash', hibiscus: 'twinkle', stitchTiki: 'drum',
  blueyPlush: 'squish', bingoPlush: 'squish', keepyUppy: 'boing', xylophone: 'xylophone', heelerSign: 'dropWood', pawprint: 'pop',
  // Halloween
  pumpkin: 'dropWood', ghost: 'boo', bat: 'whoosh', web: 'pop', spider: 'typing', candy: 'rustle', lollipop: 'pop', broom: 'whoosh', crystal: 'twinkle', candle: 'fire',
  // Thanksgiving
  turkey: 'gobble', pie: 'crunch', corn: 'crunch', drumstick: 'crunch', sweetPotato: 'crunch', harvest: 'crunch', leaves: 'rustle', maple: 'rustle',
  acorn: 'dropWood', sunflower: 'rustle',
};

/** The sound of tapping a thing: its own, or one that fits its kind. */
export function itemSound(item: Pick<RoomItem, 'id' | 'squishy' | 'light'>): SoundName {
  return ITEM_SOUNDS[item.id] ?? (item.squishy ? 'squish' : item.light ? 'click' : 'pop');
}

export const hasOwnSound = (id: string): boolean => id in ITEM_SOUNDS;

const SOFT = new Set(['beanbag', 'ottoman', 'couch', 'armchair', 'teddy', 'slippers', 'backpack', 'dolls', 'sponge', 'looRoll', 'basket', 'stitchPlush', 'blueyPlush', 'bingoPlush', 'leaves', 'maple', 'balloon', 'keepyUppy', 'ghost', 'web']);
const GLASS = new Set(['vase', 'bowl', 'plate', 'teapot', 'milk', 'juice', 'cocoa', 'mirror', 'crystal', 'fish', 'honey', 'lotion', 'lamp']);
const METAL = new Set(['pan', 'trophy', 'alarm', 'crown', 'car', 'robot', 'telescope', 'microphone', 'flashlight']);

/** The sound a thing makes when it's put down, from what it's made of. */
export function dropSound(item: Pick<RoomItem, 'id' | 'squishy' | 'group'>): SoundName {
  if (item.squishy || SOFT.has(item.id)) return 'dropSoft';
  if (GLASS.has(item.id)) return 'dropGlass';
  if (METAL.has(item.id)) return 'dropMetal';
  return item.group === 'furniture' || item.id === 'blocks' || item.id === 'piano' || item.id === 'dresser' || item.id === 'bed' ? 'dropWood' : 'drop';
}

/** Built-in things: the sound when they start, and when they stop. */
export const APPLIANCE_SOUNDS: Record<Appliance['kind'], [SoundName, SoundName]> = {
  fireplace: ['fire', 'poof'],
  tv: ['radio', 'powerOff'],
  tub: ['shower', 'splash'],
  toilet: ['click', 'flush'],
  ballPit: ['boing', 'rustle'],
  chalkboard: ['curtain', 'whoosh'],
  microwave: ['whirr', 'click'],
  dishwasher: ['bubbles', 'click'],
  aquarium: ['bubbles', 'bubbles'],
  fan: ['whirr', 'powerOff'],
  treeHouse: ['dropWood', 'dropWood'],
  swingSet: ['whoosh', 'whoosh'],
  playScape: ['whoosh', 'whoosh'],
  trampoline: ['boing', 'boing'],
  computer: ['beep', 'powerOff'],
  globe: ['whoosh', 'whoosh'],
  garageDoor: ['rollDoor', 'rollDoor'],
  car: ['vroom', 'powerOff'],
  bed: ['boing', 'dropSoft'],
  bunkBed: ['boing', 'dropSoft'],
  starLamp: ['twinkle', 'click'],
};

/** Doors, curtains and cupboards: the sound of opening and of closing. */
export function openSound(what: string, open: boolean): SoundName {
  if (what === 'curtains') return 'curtain';
  if (what === 'drawers' || what === 'dresser') return 'drawer';
  return open ? 'doorOpen' : 'doorClose';
}

/** Switches in the town's buildings: starting and stopping. */
const SWITCH_SOUNDS: Record<string, [SoundName, SoundName]> = {
  bell: ['bell', 'bell'],
  fridge: ['doorOpen', 'doorClose'],
  till: ['coin', 'drawer'],
  mixer: ['whirr', 'powerOff'],
  oven: ['fire', 'click'],
  windmill: ['whoosh', 'whoosh'],
};
export function switchSound(name: string, on: boolean): SoundName {
  const pair = SWITCH_SOUNDS[name] ?? ['click', 'click'];
  return pair[on ? 0 : 1];
}

const HIDEOUT_SOUNDS: Record<string, SoundName> = {
  callUp: 'dropWood', telescope: 'twinkle', bucket: 'crunch', down: 'dropWood', sleepover: 'snore', wakeUp: 'jingle',
  pillows: 'squish', book: 'rustle', cocoa: 'sip', puppet: 'pop', wobble: 'boing', rebuild: 'click', callIn: 'rustle', out: 'rustle',
};
/** What just happened inside the tree house or the blanket fort. Some of it is quiet, or has a sound of its own. */
export function hideoutSound(e: { kind: string; on?: boolean; open?: boolean; action?: string }): SoundName | null {
  if (e.kind === 'lights' || e.kind === 'flashlight') return e.on && e.kind === 'lights' ? 'twinkle' : 'click';
  if (e.kind === 'sleep') return e.on ? 'snore' : 'jingle';
  if (e.kind === 'chest') return e.open ? 'coin' : 'doorClose';
  if (e.kind === 'bag') return 'zip';
  return HIDEOUT_SOUNDS[e.kind] ?? null;
}

export type Feeling = 'Giggle' | 'Gasp' | 'Yum';
export type VoiceKind = 'baby' | 'kid' | 'woman' | 'man' | 'critter';

/** Whose voice: from how a person is drawn; anyone else is a little critter. */
export function voiceOf(look?: Pick<PersonLook, 'height' | 'hair' | 'beard'>): VoiceKind {
  if (!look) return 'critter';
  if (look.height < 0.7) return 'baby';
  if (look.height < 0.9) return 'kid';
  return look.beard !== null || look.hair === 'short' || look.hair === 'bald' ? 'man' : 'woman';
}

export const voiceSound = (who: VoiceKind, feeling: Feeling): SoundName => `${who}${feeling}`;
