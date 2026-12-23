import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type GestureResponderEvent,
  type ScrollViewInstance,
} from 'react-native';

import Svg, { Circle, Path } from 'react-native-svg';

import { Text } from '@/components/AppText';
import { BackyardSky, Birds, Lawn, NightSky, SunMoon } from '@/components/Backyard';
import { Candle } from '@/components/Candle';
import { BuddyFigure, type Dressed } from '@/components/BuddyFigure';
import { PersonFigure, type PersonDressed } from '@/components/PersonFigure';
import { BED_BLANKET, Furniture } from '@/components/Furniture';
import { FocusContext, type Focus } from '@/components/Limb';
import { FramedPicture } from '@/components/PaintingView';
import { Lamp } from '@/components/Lamp';
import { Bob, Drifting, Flicker, FloatUp, Glide, Lively, Poof, Tumble, TUMBLE_MS, Rumble, Spin, Swing, type BounceKind } from '@/components/Motion';
import { ParcelStack } from '@/components/Parcel';
import { PopIn } from '@/components/PopIn';
import { Sticker } from '@/components/Sticker';
import { ApplianceView } from '@/components/Appliance';
import { TreeHouseInside, type TreeHouseEvent } from '@/components/TreeHouse';
import { useMotion } from '@/hooks/useAccessibility';
import {
  builtInId,
  CHALK_DRAWINGS,
  FLOOR_COLORS,
  WALL_COLORS,
  type Appliance,
  type AreaId,
  type BuiltInSeat,
  type Cupboard,
  findBuiltInSeat,
  type FixtureSpot,
  type RoomPlace,
  type Gadget,
  type Season,
  PICTURE_ITEM,
  BUDDY_SIZE,
} from '@/constants/room';
import { townEmoji } from '@/constants/townItems';
import type { Mood } from '@/components/PersonFigure';
import { SCENERY } from '@/components/townDrawings';
import { Drawing, TownThing } from '@/components/TownThing';
import { buddyTall } from '@/constants/sizes';
import { findWearable, type PersonLook } from '@/constants/wardrobe';
import type { BuddySpot, HouseRoom, Outfit, Room, RoomThing } from '@/types';
import { outfitChange, SLOT_HEIGHT, type OutfitSlot } from '@/utils/wardrobe';
import {
  dropBuddy,
  dropThing,
  fixtureBox,
  gadgetBox,
  homeSize,
  layoutHome,
  ledgeOf,
  pieceAt,
  touchPad,
  ridersOf,
  shelvesOf,
  slideTrip,
  thingUnder,
  type Box,
  type HomeSize,
  type Piece,
} from '@/utils/home';
import type { Picture } from '@/utils/easel';
import { BUDDY_KEY, FIXTURE_KEY, paintOf, startingHouse, type Placement } from '@/utils/room';
import { INK, shade, SHADOW, tint } from '@/constants/artStyle';
import { GroundShadow } from '@/components/GroundShadow';
import { NameTag } from '@/components/NameTag';
import { isPal } from '@/utils/homeCompany';
import { Axolotl } from '@/components/Axolotl';
import { HiddenLolo } from '@/components/AxolotlFind';
import { colorOf, type HomeHideSpot } from '@/utils/axolotl';
import { useActiveProfile } from '@/store/profiles';
import { DRAWINGS, DrawnItem, hasDrawing } from '@/components/DrawnItem';
import { FoodItem, isKitchenThing, Puffs } from '@/components/FoodItem';
import {
  BITES,
  BOWL,
  BOWL_MAX,
  BURN_MS,
  canCook,
  canEat,
  canMix,
  COOK_MS,
  drinkIn,
  isCup,
  isDish,
  isScraps,
  PAN,
  TEAPOT,
  thingLabel,
  type KitchenAct,
} from '@/utils/kitchen';
import { PrintedToy, Printer3D, type PrintJob } from '@/components/Printer3D';
import { parsePrintId, PRINTER_ITEM, type FilamentId, type PrintToyId } from '@/constants/printer';
import { BlanketFort } from '@/components/BlanketFort';
import { useDragOffset } from '@/hooks/useDragOffset';
import { useScreenBox } from '@/hooks/useScreenBox';
import { DragOffsets } from '@/utils/dragOffsets';
import { APPLIANCE_SOUNDS, dropSound, hideoutSound, itemSound, openSound, voiceOf, voiceSound, type Feeling } from '@/constants/sounds';
import { nextStroll, type Pose } from '@/utils/limbs';
import { bump as buzz } from '@/utils/feedback';
import { playSound } from '@/utils/soundEffects';
import { FortInside, type FortEvent } from '@/components/FortInside';
import { FORT_ITEM, parseFortId, type BlanketId, type FortExtra, type FortExtraId } from '@/constants/fort';

export interface HomeBuddy {
  /** Shop item id. */
  id: string;
  emoji: string;
  gift: string | null;
  name: string;
  spot: BuddySpot;
  fur: string;
  belly: string;
  dressed: Dressed;
  /** People are drawn from their looks and clothes instead of a face emoji. */
  person?: { look: PersonLook; dressed: PersonDressed };
  /** What it has on, by spot, so a change can poof on (and the old piece fall off). */
  outfit?: Outfit;
  /** The face it shows right now (set in Feelings, or for a moment while eating or given something). */
  mood?: Mood;
  /** Another player's name, shown over their head while they are in the same home. */
  tag?: string;
}

interface Props {
  room: Room;
  buddies: HomeBuddy[];
  /** Where Lolo the axolotl is hiding today in this home, if it is. */
  lolo?: HomeHideSpot | null;
  /** Lolo swims in the living room fish tank (found today, and moved in after enough finds). */
  loloInTank?: boolean;
  /** The home's rooms left to right; the starting rooms when missing. */
  house?: HouseRoom[];
  /** Room in view, a place along `house`. Changing it scrolls there. Only it and its neighbors are drawn. */
  area: number;
  onAreaChange: (area: number) => void;
  /** The middle of the screen, in rooms across the home, as the home scrolls. */
  onView?: (at: number) => void;
  /** Put-away mode: tapping a thing sends it to the toy box instead. */
  tidying: boolean;
  /** This month's holiday, which shows outside the windows. */
  season: Season | null;
  onPlaceThing: (key: string, place: Placement) => void;
  onPlaceBuddy: (buddyId: string, place: Placement) => void;
  onTapThing: (key: string) => void;
  onTapBuddy: (buddyId: string) => void;
  /** Something was eaten, cooked, poured, mixed or washed: save it (utils/kitchen.ts). */
  onKitchen: (act: KitchenAct) => void;
  /** Someone took a bite or a sip; `thing` is how it was before, and `last` when that finished it. */
  onEat?: (buddyId: string, thing: RoomThing, last: boolean) => void;
  /** A door was opened or shut: a cupboard's name, or "door" and "curtains". */
  onToggle?: (name: string, open: boolean) => void;
  /** A built-in thing was tapped; `on` is whether it is now switched on. */
  onTapGadget?: (gadget: Gadget, on: boolean) => void;
  /** An appliance was tapped: whether it is now on, a chalkboard's drawing, and the buddies sitting in it. */
  onTapAppliance?: (appliance: Appliance, on: boolean, step: number, inside: string[]) => void;
  /** A washing machine started (`on`) or stopped; `done` when it finished by itself. */
  onWash?: (on: boolean, done: boolean) => void;
  /** Filled in with a function that says which buddy (if any) is under a spot on the screen. */
  findBuddy?: { current: ((pageX: number, pageY: number) => string | null) | null };
  /** Change `n` to have that buddy hop and wave, as when it levels up. */
  cheer?: { buddyId: string; n: number };
  /**
   * A dragged thing or buddy was let go: return true to take it (when it was dropped on
   * something outside the home, like the House map button), and it is not set down.
   */
  onDropAway?: (key: string, pageX: number, pageY: number) => boolean;
  /** Rooms still on their way from a friend's phone: drawn bare with a "moving in" sign. */
  arriving?: ReadonlySet<string>;
  /** Pictures from the School easel hanging in the home, by thing key. A friend's home leaves them out (empty frames show). */
  pictures?: Record<string, Picture>;
  /** Parcels waiting at the front door, and one being unwrapped: what's in it lands at the spot given. */
  parcels?: number;
  onOpenParcel?: (spot: { x: number; y: number }) => void;
  /** Something happened up in the tree house (or it was climbed into); `inside` are the buddies up there. */
  onTreeHouse?: (e: TreeHouseEvent, inside: string[]) => void;
  /** Today's coins are still in the tree house treasure chest. */
  treeHouseCoins?: boolean;
  /** The backyard's sun (or moon) was tapped: whether it is night there now. */
  onNight?: (night: boolean) => void;
  /** A 3D print in progress: the printer prints it, and the new toy (already in the room) stays hidden until it's done. */
  printing?: { printerKey: string; toyKey: string; job: PrintJob } | null;
  /** The blanket fort that's open to play inside (its thing key), with what stars unlock in there. */
  fort?: { key: string; extras: ReadonlySet<FortExtraId>; next: FortExtra | null } | null;
  /** Stars put a flag on top of every fort. */
  fortFlag?: boolean;
  /** Something happened inside the open fort; `inside` are the buddies in it. */
  onFort?: (e: FortEvent, inside: string[]) => void;
  onFortBlanket?: (key: string, blanket: BlanketId) => void;
  onCloseFort?: () => void;
}

const TRIM = '#A86B45';
const DEFAULT_HOUSE: HouseRoom[] = startingHouse();
const OUTLINE = INK;
const DOOR = '#C68B5E';
/** Below this many pixels of movement a touch counts as a tap. */
const TAP_SLOP = 6;
/** Holding a dragged thing this close to the side scrolls the home that way. */
const EDGE = 40;
/** Left alone this long, someone may wander a few steps or wave to a friend; then every so often. */
const IDLE_MS = 6000;
const IDLE_EVERY = 4200;
/** An idle stroll takes this many times as long as walking somewhere. */
const STROLL_SLOW = 3.4;
/** How near food has to be carried to someone's mouth for it to open, in size units. */
const MOUTH_NEAR = 0.24;
/** How close two have to be to wave to each other, in size units. */
const FRIEND_NEAR = 0.62;
/** How fast the home scrolls while a piece is held at the side, in points per millisecond. */
const EDGE_SPEED = 0.6;
/** How long a tap's little picture floats over a thing. */
const POP_MS = 1300;
/** How long a washing machine runs. */
const WASH_MS = 6000;
/** How long the dishwasher runs. */
const DISHES_MS = 4000;

/** Built-ins that are only drawn, plus the front door and windows that open and shut. */
interface Drawn {
  id: string;
  spot: FixtureSpot;
  night?: boolean;
}
const FRONT_DOOR: Drawn[] = [{ id: 'frontDoor', spot: { area: 'living', left: 0.06, width: 0.2, bottom: 0, height: 0.56 } }];
const LIVING_WINDOW: Drawn[] = [{ id: 'livingCurtains', spot: { area: 'living', left: 0.5, width: 0.44, bottom: 0.27, height: 0.34 } }];
const BED_WINDOW: Drawn[] = [{ id: 'bedCurtains', spot: { area: 'bedroom', left: 0.06, width: 0.3, bottom: 0.33, height: 0.3 }, night: true }];
const WALL_SHELF: Drawn[] = [{ id: 'wallShelf', spot: { area: 'bedroom', left: 0.41, width: 0.19, bottom: 0.415, height: 0.025 } }];
const COUNTER: Drawn[] = [{ id: 'counter', spot: { area: 'kitchen', left: 0.06, width: 0.54, bottom: 0, height: 0.26 } }];
const TAP: Drawn[] = [{ id: 'tap', spot: { area: 'kitchen', left: 0.17, width: 0.09, bottom: 0.26, height: 0.13 } }];
/** Where the water comes out, as a share of the tap's width. */
const SPOUT = 0.78;
const FRIDGE: Drawn[] = [{ id: 'fridgeBack', spot: { area: 'kitchen', left: 0.68, width: 0.24, bottom: 0, height: 0.58 } }];
/** More windows, in the wider parts of each room; the bedroom's and bathroom's look out at night and day. */
const MORE_WINDOWS: Drawn[] = [
  { id: 'livingCurtains2', spot: { area: 'living', left: 1.7, width: 0.42, bottom: 0.27, height: 0.34 } },
  { id: 'kitchenCurtains', spot: { area: 'kitchen', left: 1.25, width: 0.4, bottom: 0.36, height: 0.28 } },
  { id: 'bedCurtains2', spot: { area: 'bedroom', left: 1.28, width: 0.4, bottom: 0.38, height: 0.26 }, night: true },
  { id: 'bathCurtains', spot: { area: 'bathroom', left: 0.95, width: 0.36, bottom: 0.4, height: 0.22 } },
  { id: 'playCurtains', spot: { area: 'playroom', left: 0.12, width: 0.36, bottom: 0.33, height: 0.3 } },
  { id: 'studyCurtains', spot: { area: 'study', left: 0.1, width: 0.4, bottom: 0.3, height: 0.3 } },
  { id: 'bed2Curtains', spot: { area: 'bedroom2', left: 0.08, width: 0.32, bottom: 0.33, height: 0.28 }, night: true },
  { id: 'bed3Curtains', spot: { area: 'bedroom3', left: 1.05, width: 0.4, bottom: 0.36, height: 0.26 }, night: true },
];
/** Built-in tables, under the dining table and desk ledges. */
const TABLES: Drawn[] = [
  { id: 'kitchenTable', spot: { area: 'kitchen', left: 1.2, width: 0.5, bottom: 0, height: 0.2 } },
  { id: 'bedDesk', spot: { area: 'bedroom', left: 1.25, width: 0.45, bottom: 0, height: 0.2 } },
  { id: 'studyDesk', spot: { area: 'study', left: 1.05, width: 0.5, bottom: 0, height: 0.2 } },
];
/** How long a buddy takes to go down the backyard slide. */
const SLIDE_MS = 1300;
/** The tree house's seat, for climbing up. */
const TREE_SEAT = 'inTreeHouse';
const PLAY_SHELF: Drawn[] = [{ id: 'playShelf', spot: { area: 'playroom', left: 1.1, width: 0.4, bottom: 0.395, height: 0.025 } }];

/** The drawn built-ins of each room in a home, with their own ids in built rooms. */
function drawnIn(list: Drawn[], rooms: RoomPlace[]): Drawn[] {
  const out: Drawn[] = [];
  for (const r of rooms) {
    for (const d of list) {
      if (d.spot.area === r.look) out.push(r.id === r.look ? d : { ...d, id: builtInId(r.id, d.id), spot: { ...d.spot, area: r.id } });
    }
  }
  return out;
}
/** Whether a wander still counts: they haven't been put somewhere else since. */
function isStroll(spot: BuddySpot, stroll: { from: BuddySpot; x: number } | undefined): stroll is { from: BuddySpot; x: number } {
  return !!stroll && !spot.on && stroll.from.x === spot.x && stroll.from.y === spot.y;
}
function strolledTo(spot: BuddySpot, stroll: { from: BuddySpot; x: number } | undefined): BuddySpot {
  return isStroll(spot, stroll) ? { ...spot, x: stroll.x } : spot;
}
const DARK = 'rgba(16, 18, 52, 0.55)';
/** Sizes of the rings in a pool of light, as shares of how far it reaches. */
const POOL_RINGS = Array.from({ length: 16 }, (_, i) => 1 - i * 0.055);

/** A finger dragging a piece, and what rides along with it. */
/** A finger on the home: carrying a piece, or (with no piece) sliding the home along while another carries one. */
interface Track {
  piece: Piece | null;
  keys: Set<string>;
  /** Where the finger went down, across the whole home. */
  startX: number;
  startY: number;
  pageX: number;
  pageY: number;
  moved: boolean;
}

/** A dress-up effect over a buddy: a poof where something went on, or an old piece falling off. */
interface DressFx {
  id: number;
  kind: 'poof' | 'drop';
  /** The buddy's piece. */
  key: string;
  slot: OutfitSlot;
  emoji?: string;
  side?: 1 | -1;
}

interface Pop {
  id: number;
  x: number;
  y: number;
  /** A little picture, or a puff of smoke or steam. */
  emoji: string | 'smoke' | 'steam';
}

/**
 * The buddies' home, filling the space it is given: rooms several screens wide side by
 * side that scroll left and right, drawn with flat shapes. Buddies and things can be
 * dragged anywhere, two at once with two fingers; small things can go in cupboards, on
 * tables and seats, or into a buddy's hands, and buddies can sit on seats. Doors and
 * curtains open on a tap, and built-in things do something when tapped.
 */
export function BuddyRoom(props: Props) {
  const { room, buddies, area, onAreaChange, onView, tidying, season, onPlaceThing, onPlaceBuddy } = props;
  const { onTapThing, onTapBuddy, onToggle, onTapGadget, onTapAppliance, onWash, cheer, onDropAway, arriving } = props;
  const areas = props.house ?? DEFAULT_HOUSE;
  const count = areas.length;
  const [view, setView] = useState({ width: 0, height: 0 });
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const [lit, setLit] = useState<ReadonlySet<string>>(new Set());
  /** Rooms with their lights off, by room id. */
  const [dark, setDark] = useState<ReadonlySet<string>>(new Set());
  const [looks, setLooks] = useState<Record<string, number>>({});
  /** Appliances switched on, and each chalkboard's drawing. */
  const [running, setRunning] = useState<ReadonlySet<string>>(new Set());
  const [steps, setSteps] = useState<Record<string, number>>({});
  /** How far each piece being dragged (or riding along) has moved, by piece key. Kept outside React: only the carried pieces redraw as a finger moves. */
  const [offsets] = useState(() => new DragOffsets());
  /** Which pieces are being carried (their keys, joined), so the home only redraws when that changes. */
  const [heldSig, setHeldSig] = useState('');
  const heldKeys = useMemo(() => new Set(heldSig ? heldSig.split('\u0001') : []), [heldSig]);
  const [pops, setPops] = useState<Pop[]>([]);
  /** Clothes just put on (a poof) or knocked off (falling to the floor). */
  const [dressFx, setDressFx] = useState<DressFx[]>([]);
  const lastOutfits = useRef<Record<string, Outfit>>({});
  /** The last one-off animation for each piece, replayed when `n` changes. */
  const [bumps, setBumps] = useState<Record<string, { n: number; kind: BounceKind }>>({});
  /** How many times each has waved, by piece key; a change waves once more. */
  const [waves, setWaves] = useState<Record<string, number>>({});
  /** Where those left alone have wandered to (`x`, from where they were put), by buddy id. Never saved: they're where you put them. */
  const [strolls, setStrolls] = useState<Record<string, { from: BuddySpot; x: number }>>({});
  /** Whoever food is being held up to: their mouth opens. */
  const [hungry, setHungry] = useState<string | null>(null);
  /** What's being carried, for everyone to look at. */
  const focusX = useSharedValue(0);
  const focusY = useSharedValue(0);
  const focusOn = useSharedValue(0);
  const focusFood = useSharedValue(0);
  const focus: Focus = useMemo(() => ({ x: focusX, y: focusY, on: focusOn, food: focusFood }), [focusX, focusY, focusOn, focusFood]);
  const focused = useRef(false);
  const lastTouch = useRef(Date.now());
  const idle = useRef<() => void>(() => {});
  /** Up in the tree house, looking around inside. */
  const [treeOpen, setTreeOpen] = useState(false);
  /** Buddies on their way down the slide, by piece key. */
  const [sliding, setSliding] = useState<ReadonlySet<string>>(new Set());
  const slideTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const { animate } = useMotion();
  /** Set once the home has drawn, so only things added after that pop in. */
  const drawn = useRef(false);
  const popId = useRef(0);
  const popTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  /** What's heating (the oven, microwave or a pan, by id), and its timers for cooked and burnt. */
  const heats = useRef(new Map<string, ReturnType<typeof setTimeout>[]>());
  const dishTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const latestRoom = useRef(room);
  latestRoom.current = room;
  const latestKitchen = useRef(props.onKitchen);
  latestKitchen.current = props.onKitchen;
  const washTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const { ref: frameRef, box: frame, measure: measureFrame } = useScreenBox();
  /** The home's top left corner on the page, for working out what a finger is on. */
  const tracks = useRef(new Map<number, Track>());
  const latestPieces = useRef<Piece[]>([]);
  /** The frame callback that scrolls the home while a carried piece is held at the side. */
  const edgeFrame = useRef<number | null>(null);
  const edgeLast = useRef(0);
  const scrollX = useRef(0);
  const reported = useRef(area);
  /** The home's width at the last draw. */
  const lastWidth = useRef(0);
  /** The room in view right now, kept here so scrolling past a room doesn't redraw the whole screen; the screen is told once a finger lets go. */
  const [seenArea, setSeenArea] = useState(area);
  useEffect(() => setSeenArea(area), [area]);
  const size: HomeSize | null = useMemo(
    () => (view.width > 0 && view.height > 0 ? homeSize(view.width, view.height, areas) : null),
    [view.width, view.height, areas],
  );
  const drawnSpots = useMemo(
    () => ({
      frontDoors: drawnIn(FRONT_DOOR, areas),
      livingWindows: drawnIn(LIVING_WINDOW, areas),
      bedWindows: drawnIn(BED_WINDOW, areas),
      wallShelves: drawnIn(WALL_SHELF, areas),
      counters: drawnIn(COUNTER, areas),
      taps: drawnIn(TAP, areas),
      fridges: drawnIn(FRIDGE, areas),
      windows: drawnIn(MORE_WINDOWS, areas),
      tables: drawnIn(TABLES, areas),
      playShelves: drawnIn(PLAY_SHELF, areas),
    }),
    [areas],
  );
  /** Keys of the pieces at the last draw, so only things just added pop in (not ones scrolled into view). */
  const seen = useRef<Set<string> | null>(null);

  useEffect(
    () => () => {
      popTimers.current.forEach(clearTimeout);
      if (washTimer.current) clearTimeout(washTimer.current);
      if (edgeFrame.current !== null) cancelAnimationFrame(edgeFrame.current);
      slideTimers.current.forEach(clearTimeout);
      heats.current.forEach((list) => list.forEach(clearTimeout));
      dishTimers.current.forEach(clearTimeout);
    },
    [],
  );

  // Left alone, they potter about: one at a time, so a slow tablet keeps up.
  useEffect(() => {
    if (!animate) return;
    const timer = setInterval(() => idle.current(), IDLE_EVERY);
    return () => clearInterval(timer);
  }, [animate]);

  // Going to another room climbs back down.
  useEffect(() => {
    if (areas[area]?.look !== 'backyard') setTreeOpen(false);
  }, [area, areas]);

  useEffect(() => {
    if (size) drawn.current = true;
    seen.current = new Set(latestPieces.current.map((p) => p.key));
  });

  const waveHand = (key: string) => setWaves((w) => ({ ...w, [key]: (w[key] ?? 0) + 1 }));
  const bump = (key: string, kind: BounceKind) => {
    setBumps((b) => ({ ...b, [key]: { n: (b[key]?.n ?? 0) + 1, kind } }));
    if (kind === 'hop') waveHand(key);
  };

  // Dress-up: something new pops on with a poof; what it replaced falls to the floor.
  useEffect(() => {
    const fx: DressFx[] = [];
    for (const b of buddies) {
      if (!b.outfit) continue;
      const before = lastOutfits.current[b.id];
      lastOutfits.current[b.id] = b.outfit;
      const piece = latestPieces.current.find((p) => p.buddyId === b.id);
      if (!before || !piece) continue;
      const { on, off } = outfitChange(before, b.outfit);
      if (on.length) playSound('poof');
      else if (off.length) playSound('zip');
      if (!animate) continue;
      on.forEach((w) => fx.push({ id: ++popId.current, kind: 'poof', key: piece.key, slot: w.slot }));
      off.forEach((w, i) =>
        fx.push({ id: ++popId.current, kind: 'drop', key: piece.key, slot: w.slot, emoji: findWearable(w.id)?.emoji ?? '👕', side: i % 2 ? -1 : 1 }),
      );
      if (on.length) bump(piece.key, 'pop');
    }
    if (!fx.length) return;
    setDressFx((list) => [...list, ...fx]);
    const ids = new Set(fx.map((f) => f.id));
    popTimers.current.push(setTimeout(() => setDressFx((list) => list.filter((f) => !ids.has(f.id))), TUMBLE_MS));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buddies]);

  useEffect(() => {
    if (cheer?.n) bump(BUDDY_KEY + cheer.buddyId, 'hop');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cheer?.n]);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setView({ width: Math.round(width), height: Math.round(height) });
    measureFrame(e);
  };

  /** Scroll position that shows an area from its left wall, where its built-ins start. */
  const areaScroll = (i: number) => (size ? Math.min(size.width - view.width, Math.max(0, i * size.areaWidth)) : 0);
  const areaInView = (x: number) =>
    size ? Math.min(count - 1, Math.max(0, Math.floor((x + view.width / 2) / size.areaWidth))) : 0;

  // Scroll to the area picked outside (the room buttons), but not to one we just reported.
  useEffect(() => {
    if (!size) return;
    if (area !== reported.current || areaInView(scrollX.current) !== area || scrollX.current === 0) {
      reported.current = area;
      // A short hop slides there; a jump from the House map goes straight there.
      const to = areaScroll(area);
      scroll.current?.scrollTo({ x: to, animated: scrollX.current !== 0 && Math.abs(to - scrollX.current) <= size.areaWidth * 1.5 });
    } else if (lastWidth.current && lastWidth.current !== size.width) {
      // A drawer opened or shut and the home changed size: keep the same spot in the middle.
      const middle = ((scrollX.current + view.width / 2) / lastWidth.current) * size.width;
      const to = Math.min(size.width - view.width, Math.max(0, middle - view.width / 2));
      scrollX.current = to;
      scroll.current?.scrollTo({ x: to, animated: false });
    }
    lastWidth.current = size.width;
    // Only when the area or the home's width changes; a drawer opening only changes its height.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [area, size?.width]);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    // While fingers are down this code is moving the home, and the scroller reports where it was a
    // few frames ago: taking that would pull the home back and make the edge scroll stutter.
    if (tracks.current.size === 0) scrollX.current = e.nativeEvent.contentOffset.x;
    if (size) onView?.((scrollX.current + view.width / 2) / size.areaWidth);
    const now = areaInView(scrollX.current);
    setSeenArea(now);
    // Carrying something across rooms: tell the screen where we ended up once the finger lets go.
    if (now !== reported.current && tracks.current.size === 0) {
      reported.current = now;
      onAreaChange(now);
    }
  };
  /** Tells the screen which room is in view, after a carry that crossed rooms. */
  const reportArea = () => {
    const now = areaInView(scrollX.current);
    if (now !== reported.current) {
      reported.current = now;
      onAreaChange(now);
    }
  };

  const scrollBy = (dx: number) => {
    if (!size) return;
    const to = Math.min(size.width - view.width, Math.max(0, scrollX.current + dx));
    if (to !== scrollX.current) {
      scrollX.current = to;
      scroll.current?.scrollTo({ x: to, animated: false });
    }
  };

  const pop = (x: number, y: number, emoji: string) => {
    const id = ++popId.current;
    setPops((list) => [...list, { id, x, y, emoji }]);
    popTimers.current.push(setTimeout(() => setPops((list) => list.filter((p) => p.id !== id)), POP_MS));
  };

  const toggle = (id: string, name: string) => {
    const now = !open.has(id);
    setOpen((set) => {
      const next = new Set(set);
      if (now) next.add(id);
      else next.delete(id);
      return next;
    });
    playSound(openSound(name, now));
    onToggle?.(name, now);
  };

  // The layout only changes when the room, the buddies, the size or an open door does, not as a finger moves.
  const pieces = useMemo(
    () =>
      size
        ? layoutHome(
            room,
            buddies.map((b) => ({ id: b.id, spot: strolledTo(b.spot, strolls[b.id]), personHeight: b.person?.look.height, tall: b.person ? 1 : buddyTall(b.emoji) })),
            size,
            open,
          )
        : [],
    [room, buddies, size, open, strolls],
  );
  const byKey = useMemo(() => new Map(pieces.map((p) => [p.key, p])), [pieces]);
  const buddyById = useMemo(() => new Map(buddies.map((b) => [b.id, b])), [buddies]);
  latestPieces.current = pieces;

  if (!size) {
    return <View ref={frameRef} style={styles.frame} onLayout={onLayout} />;
  }

  /** Someone awake and close enough to wave to. */
  const friendOf = (p: Piece) =>
    latestPieces.current.find(
      (o) => o.buddyId && o.key !== p.key && o.pose !== 'lie' && o.builtIn !== TREE_SEAT && Math.abs(o.x - p.x) < size.unit * FRIEND_NEAR && Math.abs(o.y - p.y) < size.unit * 0.3,
    );
  const greet = (key: string) => {
    const p = latestPieces.current.find((o) => o.key === key);
    const friend = p && p.pose !== 'lie' && p.builtIn !== TREE_SEAT ? friendOf(p) : undefined;
    if (!p || !friend) return;
    waveHand(p.key);
    popTimers.current.push(setTimeout(() => waveHand(friend.key), 350));
  };

  idle.current = () => {
    if (tracks.current.size || Date.now() - lastTouch.current < IDLE_MS || tidying || treeOpen || props.fort) return;
    // Only those standing on the floor where they were put, in view. Anyone on a seat, a bed or a swing stays there.
    const left = scrollX.current;
    const about = pieces.filter((p) => p.buddyId && !isPal(p.buddyId) && !p.parent && !p.builtIn && !sliding.has(p.key) && p.x > left && p.x < left + view.width);
    const p = about[Math.floor(Math.random() * about.length)];
    const buddy = p?.buddyId ? buddyById.get(p.buddyId) : undefined;
    if (!p || !buddy) return;
    if (Math.random() < 0.3 && friendOf(p)) return greet(p.key);
    const slot = Math.floor(buddy.spot.x);
    const x = nextStroll(
      {
        x: p.x,
        homeX: buddy.spot.x * size.areaWidth,
        left: slot * size.areaWidth,
        right: (slot + 1) * size.areaWidth,
        others: pieces.filter((o) => o.buddyId && o.key !== p.key && Math.abs(o.y - p.y) < size.unit * 0.2).map((o) => o.x),
        unit: size.unit,
      },
      Math.random,
    );
    if (x !== null) setStrolls((all) => ({ ...all, [buddy.id]: { from: buddy.spot, x: x / size.areaWidth } }));
  };

  /** A buddy or person makes a noise in their own kind of voice. */
  const speakUp = (buddyId: string, feeling: Feeling) => playSound(voiceSound(voiceOf(buddyById.get(buddyId)?.person?.look), feeling));

  /** Tapping someone inside the tree house or the fort. */
  const tapInside = (buddyId: string) => {
    speakUp(buddyId, 'Giggle');
    onTapBuddy(buddyId);
  };

  /** Food being heated by an oven, a microwave or a pan right now (and food on a pan in the oven). */
  const heating = (id: string): RoomThing[] => {
    const { things } = latestRoom.current;
    const first = things.filter((t) => t.placed && (t.in === id || t.on === FIXTURE_KEY + id || t.on === id));
    return [...first, ...things.filter((t) => t.placed && first.some((f) => f.key === t.on))].filter(canCook);
  };

  const stopHeat = (id: string) => {
    heats.current.get(id)?.forEach(clearTimeout);
    heats.current.delete(id);
    setRun(id, false);
  };

  /** Heats what's in or on something: cooked after a while, and burnt if nobody turns it off. */
  const startHeat = (id: string, at: () => { x: number; y: number } | null) => {
    stopHeat(id);
    setRun(id, true);
    const puff = (kind: 'steam' | 'smoke') => {
      const spot = at();
      if (spot) pop(spot.x, spot.y, kind);
    };
    heats.current.set(id, [
      setTimeout(() => {
        const food = heating(id);
        if (!food.length) return stopHeat(id);
        food.forEach((t) => latestKitchen.current({ do: 'cook', key: t.key, to: 'cooked' }));
        playSound('ding');
        puff('steam');
      }, COOK_MS),
      setTimeout(() => {
        heating(id).forEach((t) => latestKitchen.current({ do: 'cook', key: t.key, to: 'burnt' }));
        playSound('fire');
        puff('smoke');
        stopHeat(id);
      }, BURN_MS),
    ]);
  };

  const overFixture = (f: FixtureSpot) => () => {
    const box = fixtureBox(f, size);
    return { x: box.left + box.width / 2, y: box.top };
  };
  const heatPan = (key: string) => {
    playSound('sizzle');
    startHeat(key, () => {
      const pan = latestPieces.current.find((p) => p.key === key);
      return pan ? { x: pan.x, y: pan.y - pan.height } : null;
    });
  };

  const tapCupboard = (c: Cupboard) => {
    // Opening a washing machine stops it. Shutting food in the oven bakes it; opening the oven lets it out.
    if (c.kind === 'oven') {
      if (!open.has(c.id)) stopHeat(c.id);
      else if (heating(c.id).length) startHeat(c.id, overFixture(c));
    } else if (running.has(c.id)) wash(c);
    toggle(c.id, c.name);
  };

  /** Who is holding a thing, on its own or on a plate. */
  const holderOf = (piece: Piece): string | null => {
    let p: Piece | undefined = piece;
    while (p?.parent) {
      p = byKey.get(p.parent);
      if (p?.buddyId) return p.buddyId;
    }
    return null;
  };

  /** Someone takes a bite (or a sip); the last one gets a "yum". */
  const eat = (buddyId: string, t: RoomThing) => {
    const last = (t.bites ?? 0) + 1 >= BITES;
    playSound(isCup(t) || t.itemId === 'juice' ? 'sip' : 'crunch');
    if (last && t.cook !== 'burnt') speakUp(buddyId, 'Yum');
    bump(BUDDY_KEY + buddyId, 'pop');
    props.onKitchen({ do: 'bite', key: t.key });
    props.onEat?.(buddyId, t, last);
  };

  /** A tap on food, a cup or a dish. Returns false when it does nothing special. */
  const tapKitchen = (piece: Piece): boolean => {
    const t = piece.thing;
    if (!t) return false;
    // Behind the glass of the microwave or dishwasher: the tap is for that.
    const machine = appliances.find((a) => FIXTURE_KEY + a.id === t.on);
    if (machine) {
      tapAppliance(machine);
      return true;
    }
    // Food fills the oven's one shelf, so tapping it shuts the door.
    const oven = cupboards.find((c) => c.kind === 'oven' && c.id === t.in);
    if (oven) {
      tapCupboard(oven);
      return true;
    }
    const pan = t.itemId === PAN ? t : latestRoom.current.things.find((o) => o.key === t.on && o.itemId === PAN);
    if (pan && heating(pan.key).length) {
      if (running.has(pan.key)) {
        stopHeat(pan.key);
        playSound('click');
      } else heatPan(pan.key);
      return true;
    }
    if (isScraps(t)) {
      playSound('rustle');
      props.onKitchen({ do: 'clear', key: t.key });
      return true;
    }
    if (t.itemId === BOWL && (t.mix?.length ?? 0) > 1) {
      playSound('squish');
      bump(piece.key, 'squish');
      pop(piece.x, piece.y - piece.height, '✨');
      props.onKitchen({ do: 'stir', key: t.key });
      return true;
    }
    // A cup covers the tap it stands under, so tapping either one runs it.
    if (isCup(t) && t.on?.startsWith(FIXTURE_KEY) && underTap(piece.x, piece.y - piece.height / 2)) {
      runTap(t);
      return true;
    }
    const eater = holderOf(piece);
    if (eater && canEat(t)) {
      eat(eater, t);
      return true;
    }
    return false;
  };

  /** Food, a cup or the teapot let go over something that uses it. Returns true when it was poured or mixed in. */
  const pourOrMix = (piece: Piece, x: number, y: number): boolean => {
    const t = piece.thing;
    if (!t) return false;
    const over = (want: (o: RoomThing) => boolean) => thingUnder(pieces, x, y, piece.key, size.unit * 0.03, want);
    const drink = t.itemId === TEAPOT ? 'tea' : drinkIn(t);
    if (canMix(t)) {
      const bowl = over((o) => o.itemId === BOWL && !o.dish && (o.mix?.length ?? 0) < BOWL_MAX);
      if (bowl) {
        playSound(drink ? 'pour' : 'splash');
        bump(bowl.key, 'squish');
        props.onKitchen({ do: 'mix', key: t.key, bowl: bowl.key });
        return true;
      }
    }
    if (!drink) return false;
    const cup = over((o) => isCup(o) && drinkIn(o) === null);
    const plant = cup || t.itemId === TEAPOT ? null : over((o) => o.itemId === 'plant');
    if (!cup && !plant) return false;
    playSound('pour');
    if (cup) props.onKitchen({ do: 'fill', key: cup.key, drink });
    if (plant) {
      bump(plant.key, 'hop');
      pop(plant.x, plant.y - plant.height, '💧');
    }
    if (isCup(t)) props.onKitchen({ do: 'empty', key: t.key });
    return true;
  };

  /** Around the kitchen tap, down to the counter: where cups fill. */
  const underTap = (x: number, y: number) =>
    drawnSpots.taps.find((d) => {
      const box = fixtureBox(d.spot, size);
      const slack = size.unit * 0.05;
      return x > box.left - slack && x < box.left + box.width + slack && y > box.top - slack && y < box.top + box.height + slack;
    });
  /** Runs the tap over a cup: an empty one fills with water, a full one is tipped out. */
  const runTap = (t: RoomThing) => {
    playSound('pour');
    props.onKitchen(drinkIn(t) ? { do: 'empty', key: t.key } : { do: 'fill', key: t.key, drink: 'water' });
  };

  const tapPiece = (piece: Piece) => {
    if (piece.buddyId) {
      bump(piece.key, 'hop');
      speakUp(piece.buddyId, 'Giggle');
      return onTapBuddy(piece.buddyId);
    }
    const item = piece.item;
    if (!tidying && tapKitchen(piece)) return;
    if (tidying) playSound('poof');
    if (!tidying && item) {
      playSound(itemSound(item));
      if (!item.light) bump(piece.key, item.squishy ? 'squish' : 'wiggle');
      if (item.light) {
        setLit((set) => {
          const next = new Set(set);
          if (next.has(piece.key)) next.delete(piece.key);
          else next.add(piece.key);
          return next;
        });
      } else if (!isKitchenThing(item.id)) {
        pop(piece.x, piece.y - piece.height, item.fx ?? (item.group === 'kitchen' ? '😋' : '✨'));
      }
    }
    onTapThing(piece.key);
  };

  const dropPiece = (piece: Piece, dx: number, dy: number) => {
    // The landing squash plays when it touches down (PieceView), not when the finger lets go.
    stopSlide(piece.key);
    buzz('drop');
    playSound(piece.item ? dropSound(piece.item) : 'dropSoft');
    if (piece.buddyId) {
      onPlaceBuddy(piece.buddyId, dropBuddy(pieces, piece, dx, dy, size));
      // Set down by a friend, they say hello.
      popTimers.current.push(setTimeout(() => greet(piece.key), 650));
      return;
    }
    const t = piece.thing;
    const x = piece.x + dx;
    const y = piece.y + dy - piece.height / 2;
    if (pourOrMix(piece, x, y)) return;
    const place = dropThing(pieces, piece, dx, dy, size, open);
    // Food lifted off a hot pan (or out of the microwave) stops cooking.
    if (t?.on && running.has(t.on)) stopHeat(t.on);
    const from = appliances.find((a) => a.kind === 'microwave' && FIXTURE_KEY + a.id === t?.on);
    if (from && place.on !== t?.on && running.has(from.id)) stopHeat(from.id);
    const tap = t && isCup(t) && place.on?.startsWith(FIXTURE_KEY) ? underTap(x, y) : undefined;
    if (t && tap) {
      // Right under the spout.
      const box = fixtureBox(tap.spot, size);
      onPlaceThing(piece.key, { ...place, x: (box.left + box.width * SPOUT) / size.areaWidth });
      return runTap(t);
    }
    onPlaceThing(piece.key, place);
    if (!t || place.in) return;
    // Handed food, they try it straight away.
    if (place.on?.startsWith(BUDDY_KEY) && place.on !== t.on && canEat(t)) return eat(place.on.slice(BUDDY_KEY.length), t);
    if (place.on && place.on !== t.on && canCook(t) && byKey.get(place.on)?.item?.id === PAN) heatPan(place.on);
  };

  const tapGadget = (g: Gadget) => {
    playSound('click');
    const box = gadgetBox(g, size);
    let on = true;
    if (g.lightSwitch) {
      on = dark.has(g.area);
      setDark((set) => {
        const next = new Set(set);
        if (on) next.delete(g.area);
        else next.add(g.area);
        return next;
      });
    } else if (g.glow) {
      on = !lit.has(g.id);
      setLit((set) => {
        const next = new Set(set);
        if (on) next.add(g.id);
        else next.delete(g.id);
        return next;
      });
    }
    if (g.looks.length > 1) setLooks((l) => ({ ...l, [g.id]: ((l[g.id] ?? 0) + 1) % g.looks.length }));
    // A switch's picture (a disco ball's dance) shows when the lights go off.
    if (g.fx && (g.lightSwitch ? !on : on)) pop(box.left + box.width / 2, box.top, g.fx);
    onTapGadget?.(g, on);
  };

  /** Where light shines in a dark room: lit fires, candles and lamps, with how far it reaches. */
  const inDark = (x: number) => dark.has(areas[Math.min(count - 1, Math.max(0, Math.floor(x / size.areaWidth)))]?.id ?? '');
  /** Only the room in view and the ones beside it are drawn; the rest of the home waits until it's near. */
  const near = (slot: number) => Math.abs(slot - seenArea) <= 1;
  const nearX = (x: number) => near(Math.floor(x / size.areaWidth));
  const nearSpot = (f: FixtureSpot) => near(size.order.indexOf(f.area));
  const nearGadget = (g: Gadget) => near(size.order.indexOf(g.area));
  /** Out for an idle wander, or held by someone who is: they go slowly, together. */
  const strolling = (p: Piece): boolean => {
    const who = p.buddyId ? buddyById.get(p.buddyId) : undefined;
    if (who) return isStroll(who.spot, strolls[who.id]);
    const holder = p.parent ? byKey.get(p.parent) : undefined;
    return holder ? strolling(holder) : false;
  };
  const { cupboards, appliances, gadgets, seats } = size.built;
  const lightPools = () => {
    const pools: { key: string; x: number; y: number; r: number }[] = [];
    for (const p of pieces) {
      if (p.item?.light && lit.has(p.key)) pools.push({ key: p.key, x: p.x, y: p.y - p.height * 0.6, r: size.unit * 0.3 });
      // Glow-in-the-dark prints shine softly once the lights are off.
      else if (p.item && parsePrintId(p.item.id)?.filament.id === 'glow' && inDark(p.x)) pools.push({ key: p.key, x: p.x, y: p.y - p.height * 0.5, r: size.unit * 0.12 });
      // A blanket fort glows from inside, as if someone's reading by flashlight in there.
      else if (p.item && parseFortId(p.item.id)) pools.push({ key: p.key, x: p.x, y: p.y - p.height * 0.3, r: size.unit * 0.2 });
    }
    for (const g of gadgets) {
      if (g.glow && lit.has(g.id)) {
        const b = gadgetBox(g, size);
        pools.push({ key: g.id, x: b.left + b.width / 2, y: b.top + b.height * 0.4, r: size.unit * 0.3 });
      }
    }
    for (const a of appliances) {
      if (a.kind === 'fireplace' && running.has(a.id)) {
        const b = fixtureBox(a, size);
        pools.push({ key: a.id, x: b.left + b.width / 2, y: b.top + b.height * 0.75, r: size.unit * 0.55 });
      }
    }
    return pools.filter((l) => inDark(l.x) && nearX(l.x));
  };

  const setRun = (id: string, on: boolean) =>
    setRunning((set) => {
      const next = new Set(set);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  /** Starts or stops a washing machine; it stops by itself after a while. */
  const wash = (c: Cupboard) => {
    const on = !running.has(c.id);
    setRun(c.id, on);
    if (washTimer.current) clearTimeout(washTimer.current);
    washTimer.current = null;
    playSound(on ? 'whirr' : 'powerOff');
    if (on) {
      const box = fixtureBox(c, size);
      pop(box.left + box.width / 2, box.top, '🫧');
      washTimer.current = setTimeout(() => {
        washTimer.current = null;
        setRun(c.id, false);
        playSound('ding');
        onWash?.(false, true);
      }, WASH_MS);
    }
    onWash?.(on, false);
  };

  function stopSlide(key: string) {
    const t = slideTimers.current.get(key);
    if (t) clearTimeout(t);
    slideTimers.current.delete(key);
    setSliding((set) => {
      if (!set.has(key)) return set;
      const next = new Set(set);
      next.delete(key);
      return next;
    });
  }

  /** Sends a buddy on the fort down the slide; it ends up standing on the grass at the bottom. */
  const slideDown = (p: Piece) => {
    if (!p.buddyId || sliding.has(p.key)) return;
    const id = p.buddyId;
    const trip = slideTrip(size);
    playSound('whoosh');
    speakUp(id, 'Giggle');
    const land = () => {
      slideTimers.current.delete(p.key);
      setSliding((set) => {
        const next = new Set(set);
        next.delete(p.key);
        return next;
      });
      bump(p.key, 'land');
      onPlaceBuddy(id, { x: trip.off.x / size.areaWidth, y: trip.off.y / size.height });
    };
    if (!animate) return land();
    setSliding((set) => new Set(set).add(p.key));
    slideTimers.current.set(p.key, setTimeout(land, SLIDE_MS));
  };

  /** The open blanket fort, and the buddies sitting in it. */
  const openFort = props.fort ? byKey.get(props.fort.key) : undefined;
  const fortRiders = openFort ? pieces.filter((p) => p.buddyId && p.parent === openFort.key) : [];
  /** Everyone into the blanket fort, side by side in its doorway. */
  const callIn = (fort: Piece) => {
    const ledge = ledgeOf(fort) ?? fort.y;
    const span = Math.max(0, fort.width - BUDDY_SIZE * size.unit * 0.6);
    const ours = buddies.filter((b) => !isPal(b.id));
    ours.forEach((b, i) => {
      const x = fort.x - span / 2 + span * (ours.length === 1 ? 0.5 : i / (ours.length - 1));
      onPlaceBuddy(b.id, { x: x / size.width, y: ledge / size.height, on: fort.key });
    });
  };

  /** Everyone into the tree house, side by side. */
  const callUp = () => {
    const seat = findBuiltInSeat(TREE_SEAT);
    if (!seat) return;
    const yard = size.order.indexOf(seat.area);
    if (yard < 0) return;
    const left = (yard * size.areaWidth + seat.left * size.screen) / size.areaWidth;
    const span = (seat.width * size.screen) / size.areaWidth;
    const ours = buddies.filter((b) => !isPal(b.id));
    ours.forEach((b, i) => {
      const x = left + span * (ours.length === 1 ? 0.5 : i / (ours.length - 1));
      onPlaceBuddy(b.id, { x, y: (size.floorY - seat.bottom * size.unit) / size.height, on: FIXTURE_KEY + TREE_SEAT });
    });
  };

  const tapAppliance = (a: Appliance) => {
    const riders = pieces.filter((p) => p.buddyId && p.builtIn && seats.find((s) => s.id === p.builtIn)?.appliance === a.id);
    const inside = riders.map((p) => p.buddyId as string);
    // These have one sound each time; the rest have one for on and one for off.
    if (a.kind === 'treeHouse' || a.kind === 'playScape' || a.kind === 'trampoline' || a.kind === 'chalkboard') playSound(APPLIANCE_SOUNDS[a.kind][0]);
    if (a.kind === 'treeHouse') {
      setTreeOpen(true);
      props.onTreeHouse?.({ kind: 'open' }, inside);
      return;
    }
    if (a.kind === 'playScape') {
      // Everyone on the fort goes down the slide, one after the other.
      const box = fixtureBox(a, size);
      if (!riders.length) pop(box.left + box.width * 0.7, box.top + box.height * 0.4, '🛝');
      riders.forEach((p, i) => (i === 0 ? slideDown(p) : popTimers.current.push(setTimeout(() => slideDown(p), i * 450))));
      setRun(a.id, true);
      popTimers.current.push(setTimeout(() => setRun(a.id, false), SLIDE_MS + riders.length * 450));
      onTapAppliance?.(a, true, 0, inside);
      return;
    }
    if (a.kind === 'trampoline') {
      // A super bounce: everyone on it jumps high and a star pops out.
      const box = fixtureBox(a, size);
      riders.forEach((p) => bump(p.key, 'hop'));
      pop(box.left + box.width / 2, box.top - size.unit * 0.1, '⭐');
      onTapAppliance?.(a, true, 0, inside);
      return;
    }
    if (a.kind === 'chalkboard') {
      const step = ((steps[a.id] ?? 0) + 1) % CHALK_DRAWINGS.length;
      setSteps((all) => ({ ...all, [a.id]: step }));
      onTapAppliance?.(a, step > 0, step, inside);
      return;
    }
    const on = !running.has(a.id);
    if (a.kind === 'microwave' && on && heating(a.id).length) startHeat(a.id, overFixture(a));
    else if (a.kind === 'microwave') {
      stopHeat(a.id);
      setRun(a.id, on);
    } else setRun(a.id, on);
    if (a.kind === 'dishwasher') {
      const timer = dishTimers.current.get(a.id);
      if (timer) clearTimeout(timer);
      dishTimers.current.delete(a.id);
      if (on) {
        dishTimers.current.set(
          a.id,
          setTimeout(() => {
            dishTimers.current.delete(a.id);
            setRun(a.id, false);
            playSound('ding');
            const box = fixtureBox(a, size);
            const keys = latestRoom.current.things.filter((t) => t.on === FIXTURE_KEY + a.id && isDish(t)).map((t) => t.key);
            if (!keys.length) return;
            pop(box.left + box.width / 2, box.top, '✨');
            latestKitchen.current({ do: 'wash', keys });
          }, DISHES_MS),
        );
      }
    }
    playSound(APPLIANCE_SOUNDS[a.kind][on ? 0 : 1]);
    const box = fixtureBox(a, size);
    // Putting the lid down flushes.
    if (a.kind === 'toilet' && !on) pop(box.left + box.width / 2, box.top + box.height * 0.4, '💦');
    if ((a.kind === 'ballPit' || a.kind === 'bed' || a.kind === 'bunkBed') && on) inside.forEach((id) => bump(BUDDY_KEY + id, 'hop'));
    if (a.kind === 'car' && on) pop(box.left + box.width * 0.1, box.top + box.height * 0.5, '💨');
    if (a.kind === 'tub' && on && inside.length) pop(box.left + box.width / 2, box.top + box.height * 0.4, '🫧');
    onTapAppliance?.(a, on, 0, inside);
  };

  /** The doormat in front of the front door (or by the first room's wall, in a home without one), where parcels wait. */
  const parcelSize = Math.round(size.unit * 0.17);
  const door = drawnSpots.frontDoors[0] ? fixtureBox(drawnSpots.frontDoors[0].spot, size) : null;
  const parcelSpot = props.parcels ? { x: door ? door.left + door.width / 2 : size.screen * 0.16, y: size.floorY + size.unit * 0.07 } : null;

  // Dragging: one responder takes every finger that lands on a piece, so two can be moved at once.
  /** A finger's spot across the whole home. */
  const toHome = (pageX: number, pageY: number) => ({
    x: pageX - frame.current.x + scrollX.current,
    y: pageY - frame.current.y,
  });

  if (props.findBuddy) {
    props.findBuddy.current = (pageX, pageY) => {
      const at = toHome(pageX, pageY);
      const hit = pieceAt(
        latestPieces.current.filter((p) => p.buddyId),
        at.x,
        at.y,
      );
      return hit?.buddyId ?? null;
    };
  }

  /** Tells everyone where to look: at what the first finger is carrying. */
  const watchCarried = () => {
    const t = [...tracks.current.values()].find((o) => o.moved && o.piece);
    if (!t?.piece) {
      if (focused.current) {
        focused.current = false;
        focusOn.value = withTiming(0, { duration: 350 });
      }
      setHungry(null);
      return;
    }
    const at = toHome(t.pageX, t.pageY);
    focusX.value = at.x;
    focusY.value = at.y;
    const food = t.piece.thing ? canEat(t.piece.thing) : false;
    if (!focused.current) {
      focused.current = true;
      focusFood.value = food ? 1 : 0;
      focusOn.value = withTiming(1, { duration: 160 });
    }
    // A mouth is about two thirds of the way up a figure.
    const near = food
      ? latestPieces.current.find((p) => p.buddyId && p.pose !== 'lie' && !t.keys.has(p.key) && Math.hypot(at.x - p.x, at.y - (p.y - p.height * 0.62)) < size.unit * MOUTH_NEAR)
      : undefined;
    setHungry(near?.key ?? null);
  };

  const showMoving = () => {
    const next: Record<string, { dx: number; dy: number }> = {};
    for (const t of tracks.current.values()) {
      if (!t.moved || !t.piece) continue;
      const at = toHome(t.pageX, t.pageY);
      for (const key of t.keys) next[key] = { dx: at.x - t.startX, dy: at.y - t.startY };
    }
    offsets.set(next);
    watchCarried();
    const sig = offsets.signature();
    setHeldSig((was) => (was === sig ? was : sig));
  };

  /** The piece under a finger, unless it is already being carried by another. */
  const pieceUnder = (pageX: number, pageY: number): Piece | null => {
    const at = toHome(pageX, pageY);
    // Friends' people can't be moved from here, so they never get in the way of something that can.
    const ours = latestPieces.current.filter((p) => !p.buddyId || !isPal(p.buddyId));
    const piece = pieceAt(ours, at.x, at.y) ?? pieceAt(latestPieces.current, at.x, at.y);
    if (!piece) return null;
    const keys = ridersOf(latestPieces.current, piece.key);
    const taken = [...tracks.current.values()].some((t) => [...keys].some((k) => t.keys.has(k)));
    return taken ? null : piece;
  };

  const startTouch = (id: number, pageX: number, pageY: number) => {
    lastTouch.current = Date.now();
    if (tracks.current.has(id)) return;
    const piece = pieceUnder(pageX, pageY);
    // Another finger is carrying something: this one slides the home along under it.
    if (!piece && tracks.current.size === 0) return;
    const at = toHome(pageX, pageY);
    tracks.current.set(id, {
      piece,
      keys: piece ? ridersOf(latestPieces.current, piece.key) : new Set(),
      startX: at.x,
      startY: at.y,
      pageX,
      pageY,
      moved: false,
    });
  };

  const stopEdge = () => {
    if (edgeFrame.current !== null) cancelAnimationFrame(edgeFrame.current);
    edgeFrame.current = null;
  };

  /** Which way to scroll while a dragged piece is held at the side of the screen. */
  const edgeDir = () => {
    for (const t of tracks.current.values()) {
      if (!t.moved || !t.piece) continue;
      const x = t.pageX - frame.current.x;
      if (x < EDGE) return -1;
      if (x > view.width - EDGE) return 1;
    }
    return 0;
  };

  const moveTouches = (touches: readonly { identifier: number | string; pageX: number; pageY: number }[]) => {
    let changed = false;
    for (const touch of touches) {
      const t = tracks.current.get(Number(touch.identifier));
      if (!t) continue;
      if (!t.piece) {
        // Sliding the home: what's being carried rides along under its finger.
        scrollBy(t.pageX - touch.pageX);
        t.pageX = touch.pageX;
        t.pageY = touch.pageY;
        for (const other of tracks.current.values()) if (other.piece) other.moved = true;
        changed = true;
        continue;
      }
      t.pageX = touch.pageX;
      t.pageY = touch.pageY;
      // Another player's person goes where their own phone puts them.
      if (t.piece.buddyId && isPal(t.piece.buddyId)) continue;
      if (!t.moved) {
        const at = toHome(touch.pageX, touch.pageY);
        if (Math.abs(at.x - t.startX) < TAP_SLOP && Math.abs(at.y - t.startY) < TAP_SLOP) continue;
        t.moved = true;
        buzz('pickup');
        playSound('pickup');
        if (t.piece.buddyId) speakUp(t.piece.buddyId, 'Gasp');
      }
      changed = true;
    }
    if (!changed) return;
    showMoving();
    if (edgeFrame.current === null && edgeDir() !== 0) {
      edgeLast.current = Date.now();
      const tick = () => {
        const dir = edgeDir();
        if (dir === 0 || tracks.current.size === 0) return stopEdge();
        // The same speed on any tablet: distance follows the time since the last frame.
        const now = Date.now();
        const dt = Math.min(48, now - edgeLast.current);
        edgeLast.current = now;
        scrollBy(dir * EDGE_SPEED * dt);
        showMoving();
        edgeFrame.current = requestAnimationFrame(tick);
      };
      edgeFrame.current = requestAnimationFrame(tick);
    }
  };

  const endTouch = (id: number) => {
    lastTouch.current = Date.now();
    const t = tracks.current.get(id);
    if (!t) return;
    tracks.current.delete(id);
    if (tracks.current.size === 0) {
      stopEdge();
      reportArea();
    }
    showMoving();
    if (!t.piece) return;
    if (!t.moved) return tapPiece(t.piece);
    if (onDropAway?.(t.piece.key, t.pageX, t.pageY)) return;
    const at = toHome(t.pageX, t.pageY);
    dropPiece(t.piece, at.x - t.startX, at.y - t.startY);
  };

  const touchesOf = (e: GestureResponderEvent) =>
    e.nativeEvent.changedTouches?.length ? e.nativeEvent.changedTouches : [e.nativeEvent];

  const dragging = heldSig !== '';

  return (
    <View ref={frameRef} style={styles.frame} onLayout={onLayout} accessibilityLabel="The buddies' home">
      <ScrollView
        ref={scroll}
        horizontal
        scrollEnabled={!dragging}
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={32}
        style={{ height: size.height }}
        contentContainerStyle={{ width: size.width, height: size.height }}
      >
        {areas.map((a, i) =>
          near(i) ? (
            <Area
              key={a.id}
              id={a.look}
              index={i}
              size={size}
              wall={WALL_COLORS[paintOf(room, i, a.look).wall] ?? WALL_COLORS[0]}
              floor={FLOOR_COLORS[paintOf(room, i, a.look).floor] ?? FLOOR_COLORS[0]}
            />
          ) : null,
        )}

        {drawnSpots.frontDoors.filter((d) => nearSpot(d.spot)).map((d) => (
          <FrontDoor
            key={d.id}
            box={fixtureBox(d.spot, size)}
            open={open.has(d.id)}
            season={season}
            onPress={() => toggle(d.id, 'door')}
          />
        ))}
        {[...drawnSpots.livingWindows, ...drawnSpots.bedWindows, ...drawnSpots.windows].filter((w) => nearSpot(w.spot)).map((w) => (
          <Window
            key={w.id}
            box={fixtureBox(w.spot, size)}
            shut={open.has(w.id)}
            night={w.night}
            season={season}
            onPress={() => toggle(w.id, 'curtains')}
          />
        ))}
        {[...drawnSpots.wallShelves, ...drawnSpots.playShelves].filter((d) => nearSpot(d.spot)).map((d) => (
          <View key={d.id} style={[styles.wallShelf, boxStyle(fixtureBox(d.spot, size))]} />
        ))}
        {drawnSpots.counters.filter((d) => nearSpot(d.spot)).map((d) => (
          <Counter key={d.id} box={fixtureBox(d.spot, size)} />
        ))}
        {drawnSpots.taps.filter((d) => nearSpot(d.spot)).map((d) => (
          <Pressable
            key={d.id}
            onPress={() => {
              const tap = fixtureBox(d.spot, size);
              pop(tap.left + tap.width * SPOUT, tap.top + tap.height * 0.6, '💧');
              // A cup standing under it gets filled (or tipped out).
              const cup = pieces.find((p) => p.thing && isCup(p.thing) && p.thing.on?.startsWith(FIXTURE_KEY) && underTap(p.x, p.y - p.height / 2));
              if (cup?.thing) runTap(cup.thing);
              else playSound('pour');
            }}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Kitchen tap"
            style={[styles.gadget, boxStyle(fixtureBox(d.spot, size))]}
          >
            <Faucet {...fixtureBox(d.spot, size)} />
          </Pressable>
        ))}
        {drawnSpots.fridges.filter((d) => nearSpot(d.spot)).map((d) => (
          <View key={d.id} style={[styles.fridge, boxStyle(fixtureBox(d.spot, size))]} />
        ))}
        {drawnSpots.tables.filter((d) => nearSpot(d.spot)).map((t) => (
          <TableFixture key={t.id} box={fixtureBox(t.spot, size)} />
        ))}
        {gadgets.filter(nearGadget).map((g) => (
          <GadgetView
            key={g.id}
            gadget={g}
            box={gadgetBox(g, size)}
            look={g.looks[looks[g.id] ?? 0]}
            on={g.lightSwitch ? !dark.has(g.area) : lit.has(g.id)}
            onPress={() => tapGadget(g)}
          />
        ))}
        {cupboards.filter(nearSpot).map((c) => (
          <CupboardView
            key={c.id}
            cupboard={c}
            size={size}
            open={open.has(c.id)}
            washing={c.kind === 'washer' && running.has(c.id)}
            hot={c.kind === 'oven' && running.has(c.id)}
            onPress={() => tapCupboard(c)}
            onWash={() => wash(c)}
          />
        ))}
        {appliances.filter(nearSpot).map((a) => {
          const box = fixtureBox(a, size);
          const on = running.has(a.id);
          const step = steps[a.id] ?? 0;
          return (
            <ApplianceView
              key={a.id}
              appliance={a}
              {...box}
              on={on}
              step={step}
              label={a.kind === 'chalkboard' ? `Draw on the ${a.name}` : `${on ? 'Turn off' : 'Turn on'} the ${a.name}`}
              onPress={() => tapAppliance(a)}
            />
          );
        })}

        <View
          style={styles.layer}
          pointerEvents="box-none"
          onStartShouldSetResponder={(e) => {
            measureFrame();
            return pieceUnder(e.nativeEvent.pageX, e.nativeEvent.pageY) !== null;
          }}
          onResponderTerminationRequest={() => false}
          onResponderGrant={(e) => {
            startTouch(Number(e.nativeEvent.identifier), e.nativeEvent.pageX, e.nativeEvent.pageY);
            // Keeps the home from scrolling under the finger.
            return true;
          }}
          onResponderStart={(e) => touchesOf(e).forEach((t) => startTouch(Number(t.identifier), t.pageX, t.pageY))}
          onResponderMove={(e) => moveTouches(e.nativeEvent.touches?.length ? e.nativeEvent.touches : [e.nativeEvent])}
          onResponderEnd={(e) => touchesOf(e).forEach((t) => endTouch(Number(t.identifier)))}
          onResponderRelease={() => [...tracks.current.keys()].forEach(endTouch)}
          onResponderTerminate={() => {
            tracks.current.clear();
            stopEdge();
            offsets.set({});
            watchCarried();
            setHeldSig('');
            reportArea();
          }}
        >
          <FocusContext.Provider value={focus}>
          {pieces.map((piece) => {
            if (props.printing && piece.key === props.printing.toyKey) return null;
            // Far rooms aren't drawn, but anything being carried is, wherever it goes.
            if (!heldKeys.has(piece.key) && !nearX(piece.x)) return null;
            const seat = piece.builtIn ? findBuiltInSeat(piece.builtIn) : undefined;
            return (
              <PieceItem
                key={piece.key}
                piece={piece}
                buddy={piece.buddyId ? buddyById.get(piece.buddyId) : undefined}
                parent={piece.parent ? byKey.get(piece.parent) : undefined}
                seat={seat}
                seatOn={seat ? running.has(seat.appliance) : false}
                bump={bumps[piece.key]}
                lit={lit.has(piece.key)}
                hot={running.has(piece.key)}
                sliding={sliding.has(piece.key)}
                popSkip={!drawn.current || !!seen.current?.has(piece.key)}
                wobble={tidying && !piece.buddyId}
                printJob={props.printing?.printerKey === piece.key ? props.printing.job : null}
                picture={props.pictures?.[piece.key]}
                fortFlag={!!props.fortFlag}
                dark={inDark(piece.x)}
                size={size}
                offsets={offsets}
                waves={waves[piece.key]}
                hungry={hungry === piece.key}
                strolling={strolling(piece)}
              />
            );
          })}
          </FocusContext.Provider>
        </View>

        {areas.map((a, i) =>
          near(i) && dark.has(a.id) ? (
            <View
              key={a.id}
              pointerEvents="none"
              style={[styles.dark, { left: i * size.areaWidth, width: size.areaWidth }]}
            />
          ) : null,
        )}
        {areas.map((a, i) => {
          // The backyard's sky: birds by day, and the sun to tap for night (then stars and fireflies).
          if (a.look !== 'backyard' || !near(i)) return null;
          const night = dark.has(a.id);
          const left = i * size.areaWidth;
          const sun = Math.round(size.floorY * 0.13);
          return (
            <View key={`sky-${a.id}`} pointerEvents="box-none" style={[styles.skyLayer, { left, width: size.areaWidth, height: size.height }]}>
              {night ? <NightSky width={size.areaWidth} floorY={size.floorY} height={size.height} /> : <Birds width={size.areaWidth} floorY={size.floorY} />}
              <SunMoon
                left={size.screen * 1.2}
                top={size.floorY * 0.28}
                size={sun}
                night={night}
                onPress={() => {
                  setDark((set) => {
                    const next = new Set(set);
                    if (night) next.delete(a.id);
                    else next.add(a.id);
                    return next;
                  });
                  playSound('twinkle');
                  props.onNight?.(!night);
                }}
              />
            </View>
          );
        })}
        {appliances.filter((a) => a.kind === 'starLamp' && running.has(a.id) && nearSpot(a)).map((a) => (
          <StarsOnWall key={`stars-${a.id}`} left={size.order.indexOf(a.area) * size.areaWidth} width={size.areaWidth} height={size.floorY} />
        ))}
        {areas.map((a, i) =>
          near(i) && arriving?.has(a.id) ? <MovingIn key={`in-${a.id}`} index={i} size={size} /> : null,
        )}
        {/* Fires, candles and lamps light up the dark around them. */}
        {lightPools().map((l) => (
          <Flicker
            key={l.key}
            seed={l.key}
            style={[styles.poolBox, { left: l.x - l.r, top: l.y - l.r, width: l.r * 2, height: l.r * 2 }]}
          >
            {/* Rings of warm light, brightest where they overlap in the middle. */}
            {POOL_RINGS.map((k) => (
              <View
                key={k}
                style={[styles.pool, { left: l.r * (1 - k), top: l.r * (1 - k), width: l.r * k * 2, height: l.r * k * 2, borderRadius: l.r * k }]}
              />
            ))}
          </Flicker>
        ))}

        {parcelSpot && nearX(parcelSpot.x) ? (
          <ParcelStack
            count={props.parcels ?? 0}
            size={parcelSize}
            left={parcelSpot.x - parcelSize / 2}
            bottom={parcelSpot.y}
            onOpen={() => {
              playSound('poof');
              pop(parcelSpot.x, parcelSpot.y - parcelSize, '✨');
              // It lands beside the parcels, not under the next one.
              props.onOpenParcel?.({ x: (parcelSpot.x + parcelSize * (1 + ((props.parcels ?? 0) % 3) * 0.8)) / size.areaWidth, y: (parcelSpot.y + size.unit * 0.04) / size.height });
            }}
          />
        ) : null}

        {dressFx.map((f) => {
          // Drawn from where the buddy is now, so it stays on them if the home resizes.
          const piece = byKey.get(f.key);
          if (!piece) return null;
          const y = piece.y - piece.height + piece.height * SLOT_HEIGHT[f.slot];
          return f.kind === 'poof' ? (
            <Poof key={f.id} size={piece.height * 0.45} style={{ left: piece.x, top: y, zIndex: 20 }} />
          ) : (
            <Tumble
              key={f.id}
              fall={Math.max(0, piece.y - y - piece.height * 0.06)}
              side={f.side ?? 1}
              style={[styles.pop, { left: piece.x - piece.height * 0.1, top: y - piece.height * 0.1, zIndex: 20 }]}
            >
              <Text style={{ fontSize: Math.round(piece.height * 0.18) }}>{f.emoji}</Text>
            </Tumble>
          );
        })}

        {props.lolo && size.order.includes(props.lolo.area) ? (
          <HiddenLolo
            spot={props.lolo}
            size={Math.round(size.unit * LOLO_SIZE)}
            style={loloPlace(props.lolo, size)}
          />
        ) : null}
        {props.loloInTank && size.order.includes('living') ? <TankLolo size={size} /> : null}

        {pops.map((p) => (
          <FloatUp
            key={p.id}
            rise={size.unit * 0.12}
            duration={POP_MS}
            style={[styles.pop, { left: p.x - size.unit * 0.06, top: p.y - size.unit * 0.13 }]}
          >
            {p.emoji === 'smoke' || p.emoji === 'steam' ? (
              <Puffs size={Math.round(size.unit * 0.13)} burnt={p.emoji === 'smoke'} />
            ) : (
              <Text style={{ fontSize: Math.round(size.unit * 0.09) }}>{p.emoji}</Text>
            )}
          </FloatUp>
        ))}
      </ScrollView>
      {props.fort && openFort?.item && parseFortId(openFort.item.id) ? (
        <FortInside
          width={view.width}
          height={view.height}
          blanket={parseFortId(openFort.item.id)!.id as BlanketId}
          buddies={fortRiders.flatMap((p) => buddyById.get(p.buddyId as string) ?? [])}
          extras={props.fort.extras}
          next={props.fort.next}
          onTapBuddy={tapInside}
          onBlanket={(b) => props.onFortBlanket?.(openFort.key, b)}
          onClose={() => props.onCloseFort?.()}
          onEvent={(e) => {
            const sound = hideoutSound(e);
            if (sound) playSound(sound);
            if (e.kind === 'callIn') callIn(openFort);
            props.onFort?.(e, fortRiders.map((p) => p.buddyId as string));
          }}
        />
      ) : null}
      {treeOpen ? (
        <TreeHouseInside
          width={view.width}
          height={view.height}
          buddies={pieces.filter((p) => p.builtIn === TREE_SEAT && p.buddyId).flatMap((p) => buddyById.get(p.buddyId as string) ?? [])}
          coinsReady={props.treeHouseCoins}
          onTapBuddy={tapInside}
          onClose={() => setTreeOpen(false)}
          onEvent={(e) => {
            const sound = hideoutSound(e);
            if (sound) playSound(sound);
            if (e.kind === 'callUp') callUp();
            props.onTreeHouse?.(e, pieces.filter((p) => p.builtIn === TREE_SEAT && p.buddyId).map((p) => p.buddyId as string));
          }}
        />
      ) : null}
    </View>
  );
}

interface RideProps {
  piece: Piece;
  seat: BuiltInSeat | undefined;
  /** Its built-in is switched on (the swings swinging, the car running, the bed bouncing). */
  on: boolean;
  size: HomeSize;
  /** On the way down the slide. */
  sliding: boolean;
  children: ReactNode;
}

/**
 * Moves a buddy with what it's riding: swinging from the swing bar, bouncing on the trampoline
 * or a bed, rumbling in the car, or sliding down the slide. Anything else is drawn as it is.
 */
function Ride({ piece, seat, on, size, sliding, children }: RideProps) {
  if (sliding) return <SlideTrip piece={piece} size={size}>{children}</SlideTrip>;
  if (!seat) return <>{children}</>;
  const { width: w, height: h } = piece;
  if (seat.pivot !== undefined && on) {
    // Hang from the bar: the swinging box reaches from the bar down to the buddy's feet.
    const reach = Math.max(0, piece.y - h - (size.floorY - seat.pivot * size.unit));
    return (
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: -reach, width: w, height: h + reach }}>
        <Swing active style={styles.fill}>
          <View style={{ position: 'absolute', left: 0, top: reach, width: w, height: h }}>{children}</View>
        </Swing>
      </View>
    );
  }
  if (seat.appliance === 'trampoline') {
    return (
      <Bob seed={piece.key} rise={h * 0.45} active style={styles.fill}>
        {children}
      </Bob>
    );
  }
  if (on && (seat.appliance === 'bed2' || seat.appliance === 'bunkBed')) {
    return (
      <Bob seed={piece.key} rise={h * 0.18} active style={styles.fill}>
        {children}
      </Bob>
    );
  }
  if (on && seat.appliance === 'car') {
    return (
      <Rumble active style={styles.fill}>
        {children}
      </Rumble>
    );
  }
  return <>{children}</>;
}

/** Down the slide: to the edge of the fort, then faster and faster down the chute, and off onto the grass. */
function SlideTrip({ piece, size, children }: { piece: Piece; size: HomeSize; children: ReactNode }) {
  const trip = slideTrip(size);
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withTiming(1, { duration: SLIDE_MS, easing: Easing.linear });
  }, [t]);
  const a = { x: trip.top.x - piece.x, y: trip.top.y - piece.y };
  const b = { x: trip.foot.x - piece.x, y: trip.foot.y - piece.y };
  const c = { x: trip.off.x - piece.x, y: trip.off.y - piece.y };
  const look = useAnimatedStyle(() => {
    const v = t.value;
    let x: number;
    let y: number;
    if (v < 0.25) {
      const k = v / 0.25;
      x = a.x * k;
      y = a.y * k;
    } else if (v < 0.85) {
      const k = ((v - 0.25) / 0.6) ** 1.6;
      x = a.x + (b.x - a.x) * k;
      y = a.y + (b.y - a.y) * k;
    } else {
      const k = (v - 0.85) / 0.15;
      x = b.x + (c.x - b.x) * k;
      y = b.y + (c.y - b.y) * k;
    }
    return { transform: [{ translateX: x }, { translateY: y }, { rotate: v > 0.25 && v < 0.85 ? '-12deg' : '0deg' }] };
  });
  return (
    <Animated.View pointerEvents="none" style={[styles.fill, look]}>
      {children}
    </Animated.View>
  );
}

/** Stars a star lamp throws over its room's walls, twinkling. */
function StarsOnWall({ left, width, height }: { left: number; width: number; height: number }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left, top: 0, width, height }}>
      {Array.from({ length: 28 }, (_, i) => {
        const r = ((i * 37) % 100) / 100;
        const big = i % 5 === 0;
        return (
          <Flicker key={i} seed={`wallstar-${i}`} style={{ position: 'absolute', left: width * ((i + r) / 28), top: height * (0.12 + ((i * 53) % 70) / 100), width: big ? 10 : 6, height: big ? 10 : 6 }}>
            <View style={[styles.wallStar, { borderRadius: big ? 5 : 3 }]} />
          </Flicker>
        );
      })}
    </View>
  );
}

function boxStyle(box: Box) {
  return { left: box.left, top: box.top, width: box.width, height: box.height };
}

interface AreaProps {
  id: AreaId;
  index: number;
  size: HomeSize;
  wall: string;
  floor: string;
}

/** Floorboard lines, closer together at the back so the floor seems to go away from you. */
const BOARD_LINES = [0.1, 0.24, 0.42, 0.65];

/** One area's wall and floor, with a little depth: trim, a lower wall, floorboards and a front edge. */
function Area({ id, index, size, wall, floor }: AreaProps) {
  const indoor = id !== 'backyard';
  const floorH = size.height - size.floorY;
  const lip = Math.max(8, Math.round(floorH * 0.09));
  const board = shade(floor, 0.1);
  const seams = Math.max(3, Math.round(size.areaWidth / Math.max(60, size.screen * 0.22)));
  return (
    <View style={[styles.area, { left: index * size.areaWidth, width: size.areaWidth, backgroundColor: wall }]}>
      {id === 'backyard' ? <BackyardSky width={size.areaWidth} floorY={size.floorY} fence={wall} /> : null}
      {indoor ? (
        <>
          {/* Crown moulding along the ceiling, and a darker lower wall under a rail. */}
          <View style={[styles.crown, { backgroundColor: shade(wall, 0.12) }]} />
          <View style={[styles.lowerWall, { top: size.floorY * 0.62, height: size.floorY * 0.38, backgroundColor: shade(wall, 0.06) }]} />
          <View style={[styles.chairRail, { top: size.floorY * 0.62 - 4 }]} />
        </>
      ) : null}
      <View style={[styles.floor, { top: size.floorY, backgroundColor: floor }]}>
        {indoor ? (
          <>
            {/* The wall's soft shadow on the floor, then the boards. */}
            <View style={[styles.floorShade, { height: Math.max(6, floorH * 0.08) }]} />
            {BOARD_LINES.map((k, row) => (
              <View key={k} style={[styles.boardLine, { top: floorH * k, backgroundColor: board }]}>
                {Array.from({ length: seams }, (_, i) => (
                  <View
                    key={i}
                    style={[
                      styles.boardSeam,
                      {
                        backgroundColor: board,
                        left: `${((i + (row % 2) * 0.5) / seams) * 100}%`,
                        top: 0,
                        height: floorH * ((BOARD_LINES[row + 1] ?? 1) - k) - lip * (row === BOARD_LINES.length - 1 ? 1 : 0),
                      },
                    ]}
                  />
                ))}
              </View>
            ))}
            {/* The front edge of the floor, nearest you. */}
            <View style={[styles.floorLip, { height: lip, backgroundColor: shade(floor, 0.22) }]} />
          </>
        ) : null}
      </View>
      {id === 'backyard' ? (
        <Lawn width={size.areaWidth} top={size.floorY} height={size.height - size.floorY} />
      ) : (
        <View style={[styles.baseboard, { top: size.floorY - 12 }]}>
          <View style={styles.baseboardTop} />
        </View>
      )}
      {id === 'bedroom' || id === 'bedroom2' || id === 'bedroom3' || id === 'bathroom' || id === 'playroom' ? (
        <View
          style={[
            id === 'bedroom' || id === 'bedroom2' || id === 'bedroom3' ? styles.rug : id === 'bathroom' ? styles.bathMat : styles.playMat,
            { top: size.floorY + (size.height - size.floorY) * 0.45, height: (size.height - size.floorY) * 0.25 },
          ]}
        />
      ) : null}
      {index > 0 ? <View style={[styles.divider, { height: size.floorY }]} /> : null}
    </View>
  );
}

interface MovingInProps {
  index: number;
  size: HomeSize;
}

/** A friend's room whose things are still on their way: a soft sign until they land. */
function MovingIn({ index, size }: MovingInProps) {
  return (
    <View pointerEvents="none" style={[styles.movingIn, { left: index * size.areaWidth, width: size.areaWidth }]}>
      <View style={[styles.saleCard, { top: size.height * 0.25 }]}>
        <Text style={styles.saleEmoji}>📦</Text>
        <Text style={styles.saleTitle}>Moving in...</Text>
        <Text style={styles.saleText}>This room is on its way from your friend's phone.</Text>
      </View>
    </View>
  );
}

/** What you see through a window or the open front door. */
function Outside({ season, night = false }: { season: Season | null; night?: boolean }) {
  return (
    <View style={[styles.sky, night && styles.night]}>
      {night ? (
        <>
          <View style={styles.moon}><Drawing draw={SCENERY.moon} size={34} /></View>
          <Text style={styles.star}>⭐</Text>
        </>
      ) : (
        <>
          <View style={styles.sun}><Drawing draw={season === 'halloween' ? DRAWINGS.bat : SCENERY.sun} size={38} /></View>
          <View style={styles.tree}><Drawing draw={season === 'thanksgiving' ? DRAWINGS.maple : SCENERY.tree} size={44} /></View>
        </>
      )}
      {season === 'thanksgiving' ? <Text style={styles.leaf}>🍂</Text> : null}
      {season === 'halloween' && !night ? <Text style={styles.pumpkin}>🎃</Text> : null}
      {season === 'thanksgiving' && !night ? <Text style={styles.pumpkin}>🦃</Text> : null}
      <View style={[styles.hill, night && styles.nightHill]} />
    </View>
  );
}

function FrontDoor({ box, open, season, onPress }: { box: Box; open: boolean; season: Season | null; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={open ? 'Shut the front door' : 'Open the front door'}
      style={[styles.doorFrame, boxStyle(box)]}
    >
      {open ? (
        <>
          <Outside season={season} />
          <View style={[styles.doorOpen, { width: box.width * 0.22 }]} />
        </>
      ) : (
        <View style={styles.door}>
          <View style={styles.doorPanel} />
          <View style={styles.doorPanel} />
          <View style={styles.knob} />
        </View>
      )}
    </Pressable>
  );
}

interface WindowProps {
  box: Box;
  /** Curtains drawn. */
  shut: boolean;
  night?: boolean;
  season: Season | null;
  onPress: () => void;
}

function Window({ box, shut, night = false, season, onPress }: WindowProps) {
  const side = shut ? '50%' : '14%';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={shut ? 'Open the curtains' : 'Close the curtains'}
      style={[styles.window, boxStyle(box)]}
    >
      <Outside season={season} night={night} />
      <View style={styles.mullion} />
      <View style={[styles.curtain, { left: 0, width: side }]} />
      <View style={[styles.curtain, { right: 0, width: side }]} />
      <View style={styles.rod} />
      <View style={styles.sill} />
    </Pressable>
  );
}

function Counter({ box }: { box: Box }) {
  return (
    <View style={[styles.counter, boxStyle(box)]}>
      <View style={styles.counterTop} />
    </View>
  );
}

const INSIDE: Record<Cupboard['kind'], string> = {
  cupboard: '#7A4E30',
  wardrobe: '#6D4C41',
  fridge: '#E3F2FD',
  freezer: '#D6ECFA',
  oven: '#2B2F33',
  drawers: '#7A4E30',
  washer: '#F4F7F9',
};

interface CupboardViewProps {
  cupboard: Cupboard;
  size: HomeSize;
  open: boolean;
  /** A washing machine that is running. */
  washing?: boolean;
  /** An oven with food baking in it. */
  hot?: boolean;
  onPress: () => void;
  /** Starts or stops a washing machine, from its buttons. */
  onWash?: () => void;
}

/** An open door, swung out past the side of its cupboard on its hinge. */
function SwungDoor({ c, box, side, color }: { c: Cupboard; box: Box; side: 'left' | 'right'; color: string }) {
  const w = box.width / c.doors;
  const cold = c.kind === 'fridge' || c.kind === 'freezer';
  return (
    <View
      pointerEvents="none"
      style={[
        styles.swung,
        {
          width: w,
          backgroundColor: cold ? '#E8EEF2' : color,
          [side]: -w - 1,
          transformOrigin: side === 'right' ? 'left' : 'right',
          transform: [{ perspective: 800 }, { rotateY: side === 'right' ? '-62deg' : '62deg' }],
        },
      ]}
    >
      {cold
        ? // Shelves on the inside of the fridge door, with milk and juice.
          Array.from({ length: c.shelves }, (_, i) => (
            <View key={i} style={styles.doorShelf}>
              <View style={[styles.bottle, { backgroundColor: i % 2 ? '#FFB74D' : '#FFFFFF' }]} />
              <View style={[styles.bottle, { backgroundColor: i % 2 ? '#FFFFFF' : '#EF9A9A', height: '55%' }]} />
            </View>
          ))
        : null}
    </View>
  );
}

/** A built-in with a door: tap to open it onto its shelves, tap again to shut it. */
function CupboardView({ cupboard: c, size, open, washing = false, hot = false, onPress, onWash }: CupboardViewProps) {
  const box = fixtureBox(c, size);
  const { inner, band } = shelvesOf(c, size);
  const cold = c.kind === 'fridge' || c.kind === 'freezer' || c.kind === 'washer';
  const doorColor = cold ? '#F4F7F9' : c.kind === 'oven' ? '#5F6B73' : DOOR;
  const label = `${open ? 'Shut' : 'Open'} the ${c.name}`;
  // Doors swing out from the side; drawers pull out and the oven and washer have their own.
  const swings = c.kind !== 'drawers' && c.kind !== 'oven' && c.kind !== 'washer';
  const port = box.height * 0.52;
  return (
    <Rumble active={washing && !open} style={[styles.cupboardSpot, boxStyle(box)]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={[styles.cupboard, styles.fillAbs, cold && styles.coldBox, c.kind === 'wardrobe' && styles.wardrobe]}
      >
        {open ? (
          <View
            style={[
              styles.inside,
              {
                left: inner.left - box.left,
                top: inner.top - box.top,
                width: inner.width,
                height: inner.height,
                backgroundColor: INSIDE[c.kind],
              },
            ]}
          >
            {c.kind === 'wardrobe' ? <View style={styles.rail} /> : null}
            {c.kind === 'oven' ? <View style={styles.ovenGlow} /> : null}
            {c.kind === 'fridge' || c.kind === 'freezer' ? <View style={styles.fridgeLight} /> : null}
            {c.kind === 'washer' ? <View style={[styles.washerPanel, styles.washerPanelOpen]} /> : null}
            {c.kind === 'washer' ? (
              // The drum, open.
              <View style={[styles.drum, { width: port, height: port, borderRadius: port, top: (inner.height - port) / 2 + band * 0.1 }]} />
            ) : (
              Array.from({ length: c.shelves }, (_, i) => (
                <View
                  key={i}
                  style={[styles.board, { top: band * (i + 1) - 4 }, cold && styles.wire, c.kind === 'oven' && styles.rack]}
                />
              ))
            )}
          </View>
        ) : c.kind === 'drawers' ? (
          <View style={styles.drawers}>
            {Array.from({ length: c.shelves }, (_, i) => (
              <View key={i} style={[styles.cupboardDoor, { backgroundColor: doorColor }]}>
                <View style={styles.drawerKnob} />
              </View>
            ))}
          </View>
        ) : c.kind === 'washer' ? (
          <View style={styles.washer}>
            <View style={styles.washerPanel} />
            <View style={[styles.washerDoor, { width: port, height: port, borderRadius: port }]}>
              <View style={[styles.washerWater, washing && styles.washerWaterOn]}>
                <Spin active={washing} style={styles.fillAbs}>
                  {/* Socks and a shirt going round. */}
                  <View style={[styles.sock, { left: '18%', top: '22%', backgroundColor: '#EF5350' }]} />
                  <View style={[styles.sock, { right: '16%', top: '40%', backgroundColor: '#FFCA28', transform: [{ rotate: '70deg' }] }]} />
                  <View style={[styles.sock, { left: '34%', bottom: '14%', width: '36%', backgroundColor: '#66BB6A' }]} />
                </Spin>
                {washing ? <View style={styles.suds} /> : null}
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.doors}>
            {Array.from({ length: c.doors }, (_, i) => (
              <View key={i} style={[styles.cupboardDoor, { backgroundColor: doorColor }, cold && styles.coldDoor]}>
                {c.kind === 'oven' ? <View style={[styles.ovenWindow, hot && styles.ovenHot]} /> : null}
                <View style={[styles.handle, cold ? styles.coldHandle : i % 2 ? styles.handleLeft : styles.handleRight]} />
              </View>
            ))}
          </View>
        )}
      </Pressable>
      {open && swings ? <SwungDoor c={c} box={box} side="right" color={doorColor} /> : null}
      {open && swings && c.doors > 1 ? <SwungDoor c={c} box={box} side="left" color={doorColor} /> : null}
      {open && c.kind === 'washer' ? (
        // The round door, swung open to the right.
        <View
          pointerEvents="none"
          style={[
            styles.washerDoor,
            styles.washerDoorOpen,
            { width: port, height: port, borderRadius: port, left: box.width / 2 + port * 0.35, top: box.height - port - (box.height - port) * 0.3, transform: [{ scaleX: 0.35 }] },
          ]}
        />
      ) : null}
      {c.kind === 'washer' && !open ? (
        <Pressable
          onPress={onWash}
          accessibilityRole="button"
          accessibilityLabel={washing ? 'Stop the washing machine' : 'Start the washing machine'}
          style={[styles.washerButtons, { height: box.height * 0.26 }]}
        >
          <View style={[styles.dial, washing && styles.dialOn]} />
          <View style={[styles.startButton, washing && styles.startOn]} />
        </Pressable>
      ) : null}
    </Rumble>
  );
}

/** The blanket of the bed someone lies in. */
function blanketOf(piece: Piece): string {
  if (piece.builtIn?.endsWith('bunkTop')) return '#7E57C2';
  if (piece.builtIn?.endsWith('bunkBottom')) return '#26A69A';
  return piece.builtIn ? '#EC407A' : BED_BLANKET;
}

/**
 * Lays whoever is in a bed down along it, head on the pillow, with the blanket pulled up over them.
 * Anyone else is drawn as they are. `person` is a person's height; animals have rounder heads.
 */
function InBed({ piece, lying, person, blanket, children }: { piece: Piece; lying: boolean; person: number | undefined; blanket: string; children: ReactNode }) {
  if (!lying) return <>{children}</>;
  const s = piece.height;
  const long = s * (person ?? 1);
  // Turned on its side about the middle of its box; then down, so the head rests on the mattress.
  const down = s / 2 - long * (person ? 0.22 : 0.27) - (piece.sunk ?? 0);
  const under = s * 0.05;
  const W = long * (person ? 0.58 : 0.54);
  const H = long * (person ? 0.48 : 0.58) + under;
  const line = Math.max(2, s * 0.016);
  const cover = `M${line},${H} L${line},${H * 0.3} Q${W * 0.02},${line} ${W * 0.2},${line} C${W * 0.5},${line} ${W * 0.7},${H * 0.16} ${W * 0.88},${H * 0.18} Q${W - line},${H * 0.22} ${W - line},${H * 0.5} L${W - line},${H} Z`;
  const left = s / 2 + long / 2 + long * 0.06 - W;
  return (
    <>
      <View style={[styles.fill, { transform: [{ translateX: -(s - long) / 2 }, { translateY: down }, { rotate: '-90deg' }] }]}>{children}</View>
      <Svg width={W} height={H} style={{ position: 'absolute', left, top: s - H - (piece.sunk ?? 0) + under }}>
        <Path d={cover} fill={blanket} stroke={OUTLINE} strokeWidth={line} strokeLinejoin="round" />
        <Path d={`M${W * 0.2},${line} L${W * 0.2},${H}`} stroke={shade(blanket, 0.18)} strokeWidth={line} />
      </Svg>
    </>
  );
}

/**
 * A buddy in the bathtub, on the toilet or in the ball pit: its bottom is hidden behind the front, with balls
 * (or bubbles, while the water runs) around it. Anything else is drawn as it is.
 */
function Sunk({ piece, running, off, children }: { piece: Piece; running: boolean; off: boolean; children: ReactNode }) {
  const sunk = off ? 0 : (piece.sunk ?? 0);
  if (sunk <= 0) return <>{children}</>;
  const { width: w, height: h } = piece;
  const show = h - sunk;
  const balls = piece.builtIn === 'inBallPit';
  const bubbles = piece.builtIn === 'inTub' && running;
  const dot = balls ? h * 0.15 : h * 0.16;
  return (
    <>
      {/* Room above for hops and waves; cut off at the front's rim. */}
      <View pointerEvents="none" style={{ position: 'absolute', left: -w, top: -h, width: w * 3, height: h + show, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', left: w, top: h, width: w, height: h }}>{children}</View>
      </View>
      {balls || bubbles
        ? [-0.2, 0.0, 0.2, 0.4, 0.6, 0.8, 1.0].map((x, i) => (
            <Bob
              key={x}
              seed={`${piece.key}-${i}`}
              rise={h * 0.05}
              active={false}
              style={{ position: 'absolute', left: w * x - dot / 2, top: show - dot * (i % 2 ? 0.55 : 0.35), width: dot, height: dot }}
            >
              <View
                style={[
                  styles.frontDot,
                  { borderRadius: dot, backgroundColor: balls ? FRONT_BALLS[i % FRONT_BALLS.length] : '#FFFFFF' },
                  !balls && styles.bubble,
                ]}
              />
            </Bob>
          ))
        : null}
    </>
  );
}

const FRONT_BALLS = ['#EF5350', '#FFCA28', '#42A5F5', '#66BB6A', '#AB47BC'];

interface PieceItemProps {
  piece: Piece;
  buddy: HomeBuddy | undefined;
  /** What it rests on, for a buddy sitting on a seat. */
  parent: Piece | undefined;
  seat: BuiltInSeat | undefined;
  /** Its built-in seat's appliance is switched on. */
  seatOn: boolean;
  bump: { n: number; kind: BounceKind } | undefined;
  lit: boolean;
  /** A pan with something sizzling on it. */
  hot: boolean;
  sliding: boolean;
  /** Skip the pop-in: it was already there before this draw. */
  popSkip: boolean;
  wobble: boolean;
  printJob: PrintJob | null;
  picture: Picture | undefined;
  fortFlag: boolean;
  /** Its room has the lights off. */
  dark: boolean;
  size: HomeSize;
  offsets: DragOffsets;
  waves: number | undefined;
  /** Food is held up to its mouth. */
  hungry: boolean;
  strolling: boolean;
}

/**
 * One buddy or thing in the home. It only redraws when its own details change, and when it
 * is carried it listens for its own offset, so moving a finger doesn't redraw the whole home.
 */
const PieceItem = memo(function PieceItem({
  piece,
  buddy,
  parent,
  seat,
  seatOn,
  bump: b,
  lit,
  hot,
  sliding,
  popSkip,
  wobble,
  printJob,
  picture,
  fortFlag,
  dark,
  size,
  offsets,
  waves,
  hungry,
  strolling,
}: PieceItemProps) {
  const offset = useDragOffset(offsets, piece.key);
  // In a bed, a buddy naps, unless someone's bouncing on it.
  const asleep = piece.pose === 'lie' && !seatOn;
  const tall = Math.round(piece.height);
  const pose: Pose = !buddy ? 'stand' : offset ? 'hang' : asleep ? 'lie' : piece.pose === 'sit' ? 'sit' : 'stand';
  const watching = useMemo(() => (buddy && !offset ? { x: piece.x, y: piece.y } : undefined), [buddy, offset, piece.x, piece.y]);
  const mood: Mood | undefined = offset || hungry ? 'happy' : buddy?.mood;
  return (
      <PieceView
        key={piece.key}
        box={{ left: piece.x - piece.width / 2, top: piece.y - piece.height, width: piece.width, height: piece.height }}
        offset={offset}
        wobble={wobble}
        slow={strolling ? STROLL_SLOW : 1}
        alive={!!piece.buddyId}
        label={buddy ? buddy.name : piece.thing && piece.item && isKitchenThing(piece.item.id) ? thingLabel(piece.thing) : piece.item?.name ?? 'Thing'}
      >
        {lit ? (
          <View
            style={[
              styles.glow,
              {
                width: piece.height * 2.4,
                height: piece.height * 2.4,
                left: (piece.width - piece.height * 2.4) / 2,
                top: -piece.height * 0.9,
              },
            ]}
          />
        ) : null}
        {buddy && !parent && !seat ? (
          <GroundShadow
            width={piece.height * 0.42}
            hidden={!!offset}
            style={{ left: piece.width / 2 - piece.height * 0.21, bottom: -piece.height * 0.035 }}
          />
        ) : null}
        <Ride piece={piece} seat={seat} on={seatOn} size={size} sliding={sliding}>
        <InBed piece={piece} lying={pose === 'lie'} person={buddy?.person?.look.height} blanket={blanketOf(piece)}>
        <Sunk piece={piece} running={seatOn} off={pose === 'lie'}>
          <PopIn skip={popSkip} damping={9} style={styles.fill}>
            <Lively
              height={tall}
              seed={piece.key}
              breathe={!!buddy && !offset}
              asleep={asleep}
              bounce={b?.n}
              bounceKind={b?.kind}
              style={styles.fill}
            >
              {buddy ? (
                buddy.person ? (
                  <PersonFigure
                    look={buddy.person.look}
                    size={tall}
                    dressed={buddy.person.dressed}
                    gift={buddy.gift}
                    alive
                    asleep={asleep}
                    pose={pose}
                    watching={watching}
                    mood={mood}
                    wave={waves ?? 0}
                  />
                ) : (
                  <BuddyFigure
                    value={buddy.emoji}
                    size={tall}
                    fur={buddy.fur}
                    belly={buddy.belly}
                    dressed={buddy.dressed}
                    gift={buddy.gift}
                    asleep={asleep}
                    pose={pose}
                    watching={watching}
                    wave={waves ?? 0}
                    mood={mood}
                  />
                )
              ) : piece.item?.id === PRINTER_ITEM ? (
                <Printer3D
                  width={piece.width}
                  height={piece.height}
                  job={printJob}
                />
              ) : piece.item && (piece.item.id === FORT_ITEM || parseFortId(piece.item.id)) ? (
                <BlanketFort
                  width={piece.width}
                  height={piece.height}
                  blanket={(parseFortId(piece.item.id)?.id as BlanketId | undefined) ?? null}
                  flag={fortFlag}
                  glowing={!!parseFortId(piece.item.id) && dark}
                />
              ) : piece.item && parsePrintId(piece.item.id) ? (
                <PrintedToy
                  toy={parsePrintId(piece.item.id)!.toy.id as PrintToyId}
                  filament={parsePrintId(piece.item.id)!.filament.id as FilamentId}
                  width={piece.width}
                  height={piece.height}
                  glowing={parsePrintId(piece.item.id)!.filament.id === 'glow' && dark}
                />
              ) : piece.item?.id === PICTURE_ITEM ? (
                <FramedPicture picture={picture} width={piece.width} height={piece.height} />
              ) : piece.item?.draw ? (
                <Furniture shape={piece.item.draw} width={piece.width} height={piece.height} />
              ) : piece.item?.lamp ? (
                <Lamp width={piece.width} height={piece.height} lit={lit} />
              ) : piece.item?.candle ? (
                <Candle width={piece.width} height={piece.height} wax={piece.item.candle} lit={lit} seed={piece.key} />
              ) : piece.thing && piece.item && isKitchenThing(piece.item.id) ? (
                <FoodItem thing={piece.thing} width={piece.width} height={piece.height} />
              ) : piece.item && townEmoji(piece.item.id) ? (
                <TownThing value={townEmoji(piece.item.id)!} size={Math.min(piece.width, piece.height)} />
              ) : hasDrawing(piece.item?.id) && piece.item ? (
                <DrawnItem id={piece.item.id} width={piece.width} height={piece.height} />
              ) : (
                piece.item?.emoji.startsWith('@') ? (
                  <Sticker value={piece.item.emoji} size={Math.round(piece.height * 0.85)} />
                ) : (
                  <Text style={{ fontSize: Math.round(piece.height * 0.85), lineHeight: tall }}>
                    {piece.item?.emoji}
                  </Text>
                )
              )}
            </Lively>
          </PopIn>
        </Sunk>
        </InBed>
        </Ride>
        {buddy?.tag ? <NameTag name={buddy.tag} size={piece.width} /> : null}
        {piece.item?.ambient && !offset ? (
          <Drifting rise={piece.height * 0.5} style={styles.zzz}>
            <Text style={{ fontSize: Math.round(piece.height * 0.32) }}>{piece.item.ambient}</Text>
          </Drifting>
        ) : null}
        {hot || piece.thing?.cook === 'burnt' ? (
          <Drifting rise={piece.height * 0.5} style={{ position: 'absolute', left: piece.width * 0.1, top: -piece.height * (hot ? 0.9 : 0.35) }}>
            <Puffs size={Math.round(piece.width * 0.6)} burnt={!hot} />
          </Drifting>
        ) : null}
        {buddy && asleep ? (
          <Drifting rise={piece.height * 0.25} style={[styles.zzz, { top: piece.height * 0.1, left: piece.width * 0.15, right: undefined }]}>
            <Text style={{ fontSize: Math.round(piece.height * 0.24) }}>💤</Text>
          </Drifting>
        ) : null}
      </PieceView>
  );
});

interface PieceViewProps {
  /** Where it is drawn, in pixels across the home. */
  box: Box;
  /** How far it has been carried, while it or what it rests on is being dragged. */
  offset: { dx: number; dy: number } | null;
  wobble: boolean;
  /** Walks this many times slower than usual. */
  slow: number;
  /** A buddy or person: hangs from the finger while carried and walks to new spots. */
  alive: boolean;
  label: string;
  children: ReactNode;
}

/** A buddy or thing in the home. Dragging is handled by the layer it sits in. */
function PieceView({ box, offset, wobble, slow, alive, label, children }: PieceViewProps) {
  const pad = alive ? 0 : touchPad(box.width, box.height);
  // Carried, it follows the finger; let go, it falls (and squashes) or walks to where it ends up.
  return (
    <Glide
      left={box.left + (offset?.dx ?? 0)}
      top={box.top + (offset?.dy ?? 0)}
      instant={!!offset}
      walk={alive}
      slow={slow}
      dangle={alive}
      land
      grow={offset ? 1.08 : 1}
      style={[styles.piece, { width: box.width, height: box.height }, offset && styles.raised]}
    >
      <View accessible accessibilityLabel={label} style={[styles.fill, wobble && styles.wobble]}>
        {/* Something small can be touched a little past its edges. A real view, so Android sends the touch here. */}
        {pad > 0 ? <View collapsable={false} style={{ position: 'absolute', left: -pad, top: -pad, right: -pad, bottom: -pad }} /> : null}
        {children}
      </View>
    </Glide>
  );
}

interface GadgetViewProps {
  gadget: Gadget;
  box: Box;
  look: string | undefined;
  on: boolean;
  onPress: () => void;
}

/** A built-in thing to tap: its emoji, or a light switch plate. */
function GadgetView({ gadget: g, box, look, on, onPress }: GadgetViewProps) {
  // A disco ball glows with the lights off; a lamp glows while on.
  const glowing = g.lightSwitch ? !on && !!look : g.glow && on && !g.lamp;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={g.lightSwitch ? `${g.name}, lights ${on ? 'on' : 'off'}` : g.name}
      style={[styles.gadget, boxStyle(box)]}
    >
      {glowing ? (
        <View
          style={[
            styles.glow,
            { width: box.height * 2.4, height: box.height * 2.4, left: -box.height * 0.7, top: -box.height * 0.7 },
          ]}
        />
      ) : null}
      {g.lamp ? (
        <Lamp width={box.width} height={box.height} lit={on} desk />
      ) : look ? (
        <Text style={{ fontSize: Math.round(box.height * 0.8), lineHeight: Math.round(box.height) }}>{look}</Text>
      ) : (
        <View style={styles.switchPlate}>
          <View style={[styles.switchToggle, on ? styles.switchUp : styles.switchDown]} />
        </View>
      )}
    </Pressable>
  );
}

/** The kitchen tap: a tall bent pipe, high enough for a cup to stand under. */
function Faucet({ width, height }: { width: number; height: number }) {
  const pipe = 'M26,100 L26,34 Q26,10 52,10 Q78,10 78,36';
  return (
    <Svg width={width} height={height} viewBox="0 0 100 104" preserveAspectRatio="none">
      <Path d={pipe} fill="none" stroke={OUTLINE} strokeWidth={22} strokeLinecap="butt" />
      <Path d={pipe} fill="none" stroke="#A9BAC5" strokeWidth={14} strokeLinecap="butt" />
      <Path d="M66,36 L90,36" stroke={OUTLINE} strokeWidth={6} strokeLinecap="round" />
      <Circle cx={26} cy={70} r={11} fill="#EF5350" stroke={OUTLINE} strokeWidth={5} />
      <Path d="M10,101 L42,101" stroke={OUTLINE} strokeWidth={6} strokeLinecap="round" />
    </Svg>
  );
}

/** A built-in table under a ledge: a top and two legs. */
function TableFixture({ box }: { box: Box }) {
  return (
    <View style={[styles.tableFixture, boxStyle(box)]} pointerEvents="none">
      <View style={styles.tableTop} />
      <View style={[styles.tableLeg, { left: '8%' }]} />
      <View style={[styles.tableLeg, { right: '8%' }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { flex: 1, overflow: 'hidden' },
  area: { position: 'absolute', top: 0, bottom: 0 },
  floor: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 3,
    borderColor: OUTLINE,
  },
  baseboard: { position: 'absolute', left: 0, right: 0, height: 12, backgroundColor: TRIM, borderTopWidth: 2, borderColor: OUTLINE },
  baseboardTop: { height: 3, backgroundColor: tint(TRIM, 0.25) },
  crown: { position: 'absolute', left: 0, right: 0, top: 0, height: 10, borderBottomWidth: 2, borderColor: OUTLINE },
  lowerWall: { position: 'absolute', left: 0, right: 0 },
  chairRail: { position: 'absolute', left: 0, right: 0, height: 8, backgroundColor: TRIM, borderTopWidth: 2, borderBottomWidth: 2, borderColor: OUTLINE },
  floorShade: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: SHADOW },
  boardLine: { position: 'absolute', left: 0, right: 0, height: 2 },
  boardSeam: { position: 'absolute', width: 2 },
  floorLip: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopWidth: 2, borderColor: OUTLINE },
  divider: {
    position: 'absolute',
    left: -5,
    top: 0,
    width: 10,
    backgroundColor: TRIM,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: OUTLINE,
  },
  rug: {
    position: 'absolute',
    left: '20%',
    width: '50%',
    borderRadius: 999,
    backgroundColor: '#F48FB1',
    borderWidth: 2,
    borderColor: OUTLINE,
    opacity: 0.85,
  },
  doorFrame: {
    position: 'absolute',
    backgroundColor: TRIM,
    borderWidth: 3,
    borderColor: OUTLINE,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    padding: 6,
    overflow: 'hidden',
  },
  door: { flex: 1, padding: '12%', gap: 10 },
  doorPanel: { flex: 1, borderWidth: 2, borderColor: OUTLINE, borderRadius: 4, opacity: 0.5 },
  doorOpen: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: '#8A5636',
    borderRightWidth: 3,
    borderColor: OUTLINE,
  },
  knob: {
    position: 'absolute',
    right: '10%',
    top: '52%',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#F2C14E',
    borderWidth: 2,
    borderColor: OUTLINE,
  },
  window: {
    position: 'absolute',
    backgroundColor: TRIM,
    borderWidth: 3,
    borderColor: OUTLINE,
    padding: 6,
  },
  sky: {
    flex: 1,
    backgroundColor: '#9ED8F5',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: OUTLINE,
  },
  sun: { position: 'absolute', right: '8%', top: '6%', fontSize: 24 },
  tree: { position: 'absolute', left: '8%', bottom: '4%', fontSize: 38, zIndex: 1 },
  leaf: { position: 'absolute', left: '45%', top: '28%', fontSize: 18, zIndex: 1 },
  pumpkin: { position: 'absolute', right: '14%', bottom: '4%', fontSize: 24, zIndex: 1 },
  hill: {
    position: 'absolute',
    left: '-20%',
    right: '-20%',
    bottom: '-60%',
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#8CCB7A',
  },
  night: { backgroundColor: '#2E3A6E' },
  nightHill: { backgroundColor: '#3E5B4A' },
  moon: { position: 'absolute', left: '12%', top: '10%', fontSize: 28 },
  star: { position: 'absolute', right: '12%', top: '30%', fontSize: 16 },
  mullion: {
    position: 'absolute',
    left: '50%',
    top: 0,
    bottom: 0,
    width: 5,
    marginLeft: -2,
    backgroundColor: TRIM,
  },
  curtain: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    backgroundColor: '#EF9A9A',
    borderWidth: 2,
    borderColor: OUTLINE,
    opacity: 0.95,
  },
  rod: { position: 'absolute', left: -10, right: -10, top: -8, height: 8, borderRadius: 4, backgroundColor: OUTLINE },
  sill: {
    position: 'absolute',
    left: -8,
    right: -8,
    bottom: -10,
    height: 10,
    backgroundColor: TRIM,
    borderWidth: 2,
    borderColor: OUTLINE,
  },
  wallShelf: { position: 'absolute', backgroundColor: TRIM, borderWidth: 2, borderColor: OUTLINE },
  counter: { position: 'absolute', backgroundColor: TRIM, borderWidth: 3, borderColor: OUTLINE },
  counterTop: { height: 12, backgroundColor: '#8FA3B0', borderBottomWidth: 2, borderColor: OUTLINE },
  fridge: {
    position: 'absolute',
    backgroundColor: '#F4F7F9',
    borderWidth: 3,
    borderColor: OUTLINE,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  cupboard: {
    position: 'absolute',
    backgroundColor: TRIM,
    borderWidth: 3,
    borderColor: OUTLINE,
    borderRadius: 4,
  },
  coldBox: { backgroundColor: '#F4F7F9', borderRadius: 10 },
  wardrobe: { borderTopLeftRadius: 10, borderTopRightRadius: 10 },
  doors: { flex: 1, flexDirection: 'row', gap: 4, padding: 4 },
  cupboardDoor: {
    flex: 1,
    borderWidth: 2,
    borderColor: OUTLINE,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coldDoor: { borderWidth: 0 },
  handle: { position: 'absolute', top: '42%', width: 6, height: '16%', minHeight: 10, borderRadius: 3, backgroundColor: OUTLINE },
  handleLeft: { left: '12%' },
  handleRight: { right: '12%' },
  coldHandle: { left: '10%', backgroundColor: '#8FA3B0', height: '30%', top: '30%' },
  drawers: { flex: 1, gap: 4, padding: 4 },
  drawerKnob: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#F2C14E', borderWidth: 2, borderColor: OUTLINE },
  washer: { flex: 1, alignItems: 'center', justifyContent: 'space-between', paddingBottom: '8%' },
  washerPanel: { alignSelf: 'stretch', height: '22%', borderBottomWidth: 2, borderColor: OUTLINE },
  washerPanelOpen: { position: 'absolute', left: 0, right: 0, top: 0, height: '18%' },
  washerButtons: {
    position: 'absolute',
    right: 4,
    top: 3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 8,
  },
  dial: { width: 16, height: 16, borderRadius: 8, backgroundColor: '#90A4AE', borderWidth: 2, borderColor: OUTLINE },
  dialOn: { transform: [{ rotate: '90deg' }], backgroundColor: '#4FC3F7' },
  startButton: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#E57373', borderWidth: 2, borderColor: OUTLINE },
  startOn: { backgroundColor: '#81C784' },
  washerDoor: { backgroundColor: '#B0BEC5', borderWidth: 4, borderColor: '#78909C', padding: 3, overflow: 'hidden' },
  washerDoorOpen: { position: 'absolute', backgroundColor: 'rgba(179, 229, 252, 0.6)' },
  washerWater: { flex: 1, borderRadius: 999, backgroundColor: '#ECEFF1', overflow: 'hidden' },
  washerWaterOn: { backgroundColor: '#4FC3F7' },
  sock: { position: 'absolute', width: '26%', height: '16%', borderRadius: 6, borderWidth: 1.5, borderColor: OUTLINE },
  suds: { position: 'absolute', left: 0, right: 0, top: 0, height: '30%', backgroundColor: 'rgba(255,255,255,0.75)' },
  drum: { position: 'absolute', alignSelf: 'center', backgroundColor: '#78909C', borderWidth: 4, borderColor: '#546E7A' },
  cupboardSpot: { position: 'absolute' },
  fillAbs: { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 },
  swung: { position: 'absolute', top: -2, bottom: -2, borderWidth: 2, borderColor: OUTLINE, borderRadius: 4, padding: 4, gap: 4, justifyContent: 'space-around' },
  doorShelf: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 3, height: '22%', borderBottomWidth: 3, borderColor: '#B0BEC5' },
  bottle: { width: '26%', height: '80%', borderRadius: 3, borderWidth: 1.5, borderColor: OUTLINE },
  ovenWindow: { width: '70%', height: '45%', borderRadius: 3, backgroundColor: '#2B2F33' },
  ovenHot: { backgroundColor: '#FF9142', borderWidth: 2, borderColor: '#FFD180' },
  inside: { position: 'absolute', borderWidth: 2, borderColor: OUTLINE },
  board: { position: 'absolute', left: 0, right: 0, height: 5, backgroundColor: TRIM },
  wire: { backgroundColor: '#B0BEC5', height: 3 },
  rack: { backgroundColor: '#90A4AE', height: 3 },
  rail: { position: 'absolute', left: '8%', right: '8%', top: 6, height: 4, borderRadius: 2, backgroundColor: '#BDBDBD' },
  ovenGlow: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '35%', backgroundColor: '#FF8A65', opacity: 0.45 },
  fridgeLight: {
    position: 'absolute',
    alignSelf: 'center',
    top: 4,
    width: 14,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFF59D',
  },
  piece: { position: 'absolute', alignItems: 'center', justifyContent: 'flex-end' },
  fill: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'flex-end' },
  layer: { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 },
  dark: { position: 'absolute', top: 0, bottom: 0, backgroundColor: DARK },
  skyLayer: { position: 'absolute', top: 0 },
  wallStar: { flex: 1, backgroundColor: '#FFF59D', shadowColor: '#FFF59D', shadowOpacity: 1, shadowRadius: 5 },
  movingIn: { position: 'absolute', top: 0, bottom: 0, backgroundColor: 'rgba(255,255,255,0.35)', alignItems: 'center' },
  saleCard: {
    width: 260,
    maxWidth: '80%',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    backgroundColor: '#FFF8E7',
    borderWidth: 3,
    borderColor: OUTLINE,
    gap: 6,
  },
  saleEmoji: { fontSize: 44 },
  saleTitle: { fontSize: 20, fontWeight: '800', color: OUTLINE, textAlign: 'center' },
  saleText: { fontSize: 14, color: OUTLINE, textAlign: 'center' },
  pool: { position: 'absolute', backgroundColor: 'rgba(255, 205, 120, 0.05)' },
  poolBox: { position: 'absolute' },
  gadget: { position: 'absolute', alignItems: 'center', justifyContent: 'flex-end' },
  switchPlate: {
    width: '70%',
    height: '100%',
    borderRadius: 4,
    backgroundColor: '#FAFAFA',
    borderWidth: 2,
    borderColor: OUTLINE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchToggle: { width: '40%', height: '40%', borderRadius: 2, backgroundColor: '#B0BEC5', borderWidth: 1, borderColor: OUTLINE },
  switchUp: { marginBottom: '30%' },
  switchDown: { marginTop: '30%' },
  tableFixture: { position: 'absolute' },
  tableTop: { height: '16%', backgroundColor: TRIM, borderWidth: 3, borderColor: OUTLINE, borderRadius: 4 },
  tableLeg: { position: 'absolute', top: '14%', bottom: 0, width: '7%', backgroundColor: TRIM, borderWidth: 2, borderColor: OUTLINE },
  bathMat: {
    position: 'absolute',
    left: '8%',
    width: '18%',
    borderRadius: 10,
    backgroundColor: '#80CBC4',
    borderWidth: 2,
    borderColor: OUTLINE,
  },
  playMat: {
    position: 'absolute',
    left: '30%',
    width: '40%',
    borderRadius: 999,
    backgroundColor: '#FFCC80',
    borderWidth: 2,
    borderColor: OUTLINE,
    opacity: 0.9,
  },
  raised: { zIndex: 10 },
  wobble: { transform: [{ rotate: '-6deg' }], opacity: 0.85 },
  glow: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255, 214, 102, 0.45)' },
  zzz: { position: 'absolute', right: -8, top: -12 },
  frontDot: { flex: 1, borderWidth: 1.5, borderColor: OUTLINE },
  bubble: { borderColor: '#B3E5FC' },
  pop: { position: 'absolute', zIndex: 20 },
});

/** Lolo's size in the home, as a share of the room's size unit. */
const LOLO_SIZE = 0.13;
/** How far down Lolo's box its edge (the ledge it holds, the water line, the floor) is, by pose. */
const LOLO_EDGE = { peek: 0.86, water: 0.84, tail: 0.97 } as const;

/** Where hiding Lolo's box goes: centred on the spot, with its edge on the ledge, water or floor. */
function loloPlace(spot: HomeHideSpot, size: HomeSize): { left: number; top: number } {
  const at = fixtureBox({ area: spot.area, left: spot.left, width: 0, bottom: spot.bottom, height: 0 }, size);
  const d = Math.round(size.unit * LOLO_SIZE);
  return { left: at.left - d / 2, top: at.top - d * LOLO_EDGE[spot.pose] };
}

/** Lolo at home in the living room fish tank, swimming slowly back and forth. */
function TankLolo({ size }: { size: HomeSize }) {
  const profile = useActiveProfile();
  const tank = size.built.appliances.find((a) => a.kind === 'aquarium' && a.area === 'living');
  const { animate } = useMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (!animate) return;
    t.value = withRepeat(withTiming(1, { duration: 7000, easing: Easing.inOut(Easing.quad) }), -1, true);
    return () => cancelAnimation(t);
  }, [animate, t]);
  const box = tank ? fixtureBox(tank, size) : null;
  const d = box ? Math.round(box.height * 0.5) : 0;
  const look = useAnimatedStyle(() => ({ transform: [{ translateX: (box ? box.width * 0.5 - d : 0) * t.value }, { scaleX: t.value > 0.5 ? -1 : 1 }] }));
  if (!box || !profile) return null;
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: box.left + box.width * 0.18, top: box.top + box.height * 0.28 }, look]}>
      <Axolotl size={d} pose="whole" color={colorOf(profile)} />
    </Animated.View>
  );
}
