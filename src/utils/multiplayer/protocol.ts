import { isGrade } from '@/constants/grades';
import type { Difficulty, Grade, Operation } from '@/types';
import {
  BRUSH_SIZES,
  isPage,
  MAX_PAINT_POINTS,
  PAINT_COLORS,
  PAPER_H,
  PAPER_W,
  type NumberLevel,
  type PaintAction,
} from '@/utils/easel';
import type { HomeBuddy } from '@/components/BuddyRoom';
import type { RoomThing } from '@/types';
import { parseHomePart, parseHomePeople, parseThings, type HomePart } from '@/utils/homeVisit';

/** Bump when messages change shape, so phones on different builds say so instead of misbehaving. */
export const PROTOCOL_VERSION = 15;

/**
 * The oldest version that can still play matches with this one. v5 only added
 * community visits (new message types that older phones ignore), so v4 phones
 * can still join a game; they just don't show up in the community.
 */
export const MIN_GAME_VERSION = 4;

/** The first version that understands community visits. */
export const TOWN_VERSION = 5;

/** Where a visitor is in the community: the street, or inside one building. */
export type TownPlace = 'street' | 'school' | 'shop' | 'bakery' | 'library' | 'park' | 'farm';
export const TOWN_PLACES: readonly TownPlace[] = ['street', 'school', 'shop', 'bakery', 'library', 'park', 'farm'];

/**
 * The first version with the school (v8 added it next to the corner shop) and its
 * shared chalkboard. Older phones would see a street with a building they don't
 * know, so they are asked to update before they can visit.
 */
export const SCHOOL_VERSION = 8;

/**
 * The first version with the farm (v9 added it as a sixth building). Like the
 * school, an older phone would see a street without it, so it is asked to update first.
 */
export const FARM_VERSION = 9;

/**
 * The first version with the shared School easel (v10). Its messages are new
 * types that older phones ignore, so they can still visit; they just paint alone.
 */
export const EASEL_VERSION = 10;
/** Most easel actions sent in one message; a bigger batch is split up. */
export const MAX_PAINT_BATCH = 40;
/** Rough most characters of easel actions in one message (Nearby takes up to 32 KB at a time). */
const PAINT_BATCH_CHARS = 20000;

/** Splits easel actions into batches small enough to send in one message each. */
export function paintBatches(actions: PaintAction[]): PaintAction[][] {
  const out: PaintAction[][] = [];
  let batch: PaintAction[] = [];
  let chars = 0;
  for (const a of actions) {
    const size = JSON.stringify(a).length + 1;
    if (batch.length && (batch.length >= MAX_PAINT_BATCH || chars + size > PAINT_BATCH_CHARS)) {
      out.push(batch);
      batch = [];
      chars = 0;
    }
    batch.push(a);
    chars += size;
  }
  if (batch.length) out.push(batch);
  return out;
}

/**
 * The first version with cars in the town (v11). Car messages are new types that
 * older phones ignore, so they can still visit; they just don't see the cars.
 */
export const CAR_VERSION = 11;

/** A player's car out on the town's roads, in map points. */
export interface CarSpot {
  x: number;
  y: number;
  /** Heading in degrees, 0 = right. */
  h: number;
  /** Car id (constants/cars.ts), paint index, rainbow stripe. */
  k: string;
  p: number;
  st?: boolean;
}

/**
 * The first version that shows friends on foot, at the pool and on the town streets (v13). It is a
 * new message type that older phones ignore, so they can still visit; they just don't see it.
 */
export const FOOT_VERSION = 13;

/** Someone out on foot: where they are or are heading (0 to 1, see utils/outside.ts), and how. */
export interface FootStep {
  /** The buddy (emoji or "@key"); left out for the player. */
  b?: string;
  x: number;
  y: number;
  /** On their own feet, carried by a finger, down the slide, or off the board (with which trick). */
  a: FootAct;
  /** Goes up with everything new they do. */
  n: number;
  /** The float they sit in. */
  f?: string;
}
export type FootAct = 'go' | 'held' | 'slide' | 'flip' | 'bomb' | 'twoFlips';
const FOOT_ACTS: readonly string[] = ['go', 'held', 'slide', 'flip', 'bomb', 'twoFlips'];

/** A player and their buddies out on foot: at the pool or on one of the streets, or nowhere (null). */
export interface OnFoot {
  at: 'pool' | 'school' | 'bakery' | 'home' | 'park' | null;
  who: FootStep[];
}
const FOOT_PLACES: readonly unknown[] = ['pool', 'school', 'bakery', 'home', 'park', null];

/**
 * The first version where everyone in the same buddy home sees each other (v14). A new message
 * type that older phones ignore, so they can still visit; they just look around alone.
 */
export const HOUSE_VERSION = 14;

/** Whose home a player is in (a player id, their own when they are at home; null for nobody's), and their people there. */
export interface InHouse {
  of: string | null;
  who: HomeBuddy[];
}

/**
 * The first version where friends see things from each other's backpacks in town, and what the
 * owner puts out or moves at home while they visit (v15). Older phones ignore both.
 */
export const THINGS_VERSION = 15;

/** The things a player has taken out of their backpack in a town building (x, y are in the room); null for nowhere. */
export interface OutThings {
  place: TownPlace | null;
  things: RoomThing[];
}
/** Most things in one of these messages; a longer list goes as several. */
export const MAX_THINGS_SENT = 60;

/** Chalk colors on the school board; 0 is the eraser (it draws in the board's own green). */
export const CHALK_COLORS = ['#2F5D46', '#FFFFFF', '#FFF176', '#F48FB1', '#81D4FA', '#FFB74D'] as const;
/** Points in one chalk line, x then y, each 0 to CHALK_SCALE across the board. A longer line carries on as a new one. */
export const MAX_CHALK_POINTS = 120;
export const CHALK_SCALE = 1000;

/** One line drawn on the chalkboard. */
export interface ChalkStroke {
  id: string;
  /** Index into CHALK_COLORS. */
  c: number;
  /** x0, y0, x1, y1, ... */
  p: number[];
}

/** The first version that can show a friend's buddy home (and move things in the community rooms). */
export const HOME_VERSION = 7;

/**
 * The first version that sends a buddy home in parts, room by room (v12), so a home with
 * any number of rooms fits. It still reads a home sent the old way, in one go; an older
 * phone can't read the parts, and says the home can't be shown.
 */
export const HOME_PARTS_VERSION = 12;

/** The first version that lets everyone drag the people around a shared scene. */
export const SCENE_VERSION = 6;

/** One visitor and where they are right now. x and y (0 to 1 across the scene) are where they were put, if anyone has moved them. */
export interface TownPerson extends PlayerInfo {
  place: TownPlace;
  x?: number;
  y?: number;
}

/** The host phone plus up to 7 friends. */
export const MAX_PLAYERS = 8;

/** The host's player id. Guests are known by the id the host's phone gives them. */
export const HOST_ID = 'host';

export type MatchMode = 'race' | 'coop' | 'monster' | 'relay';

/** Everything every phone needs to generate the same match. */
export interface MatchSetup {
  mode: MatchMode;
  operation: Operation;
  /** The host's own level. Each player plays at their own, except in Relay, where everyone shares the host's cards. */
  difficulty: Difficulty;
  grade?: Grade;
  seed: number;
}

export interface PlayerInfo {
  id: string;
  name: string;
  avatar: string;
  /** Community: buddies (emoji or "@key" drawings) walking with this player, up to MAX_BUDDIES. */
  buddies?: string[];
  /** Community: an accessory (emoji) this player is wearing, if any. */
  acc?: string;
}

export const MAX_BUDDIES = 3;

/** People, their buddies, and the things in the rooms (and their switches) that anyone can move. */
export const MAX_SPOTS = 320;

/** Where a piece was put in its scene: a player's id, or `${playerId}:b${n}` for one of their buddies. */
export interface SpotEntry {
  id: string;
  x: number;
  y: number;
}

/** Whose piece an id is: the player id before any colon. */
export const ownerOf = (pieceId: string): string => pieceId.split(':')[0];
export const buddyPieceId = (playerId: string, n: number): string => `${playerId}:b${n}`;

/** Starts the name a phone advertises when it hosts a community visit, so games and visits don't mix in the finder. */
export const TOWN_MARK = '🏘️';

/**
 * The only things phones say to each other. Kept tiny on purpose. Guests only
 * talk to the host; the host passes answers on to everyone.
 */
export type GameMessage =
  /** A guest introduces itself to the host. */
  | { type: 'hello'; version: number; name: string; avatar: string; buddies?: string[]; acc?: string }
  /** The host tells one guest its player id. */
  | { type: 'welcome'; version: number; you: string }
  /** The host's list of who is in the game, host first. */
  | { type: 'lobby'; players: PlayerInfo[] }
  | { type: 'start'; setup: MatchSetup; players: PlayerInfo[] }
  | { type: 'answer'; correct: boolean; playerId: string }
  /** Co-op Defense: the host moved everyone on to this wave (0-based). */
  | { type: 'wave'; wave: number }
  /** A player's phone dropped out of the match. */
  | { type: 'left'; playerId: string }
  /** The host's final call: a race winner, or a team result. */
  | { type: 'end'; winner?: string; result?: 'won' | 'lost' }
  | { type: 'bye' }
  /** Community (v5): a guest says where it is now, or null when it left the community. */
  | { type: 'visit'; place: TownPlace | null }
  /** Community (v5): the host tells everyone who is where. Only people in the community are listed. */
  | { type: 'town'; people: TownPerson[]; spots?: SpotEntry[] }
  /** Community (v5): a wave. Guests send it to the host, who passes it on with the sender's id. */
  | { type: 'hi'; playerId?: string }
  /** Community: a guest changed its buddies or accessory. */
  | { type: 'look'; buddies: string[]; acc?: string }
  /** Scene (v6): a phone moves its own person or buddies, or (v7) a thing in a room (ids starting "~"); the host keeps the spot and passes it on. x and y run 0 to 1. */
  | { type: 'move'; id: string; x: number; y: number }
  /**
   * Homes (v7): ask to see player `of`'s buddy home. Guests ask the host; the host
   * passes the ask on to `of`, saying who it is `for`.
   */
  | { type: 'home-ask'; of: string; for?: string }
  /** Homes (v7): player `of`'s home, or null if it can't be shown. The host passes it on to `for`. Since v12 a home comes in parts, one message each. */
  | { type: 'home'; of: string; for?: string; home: HomePart | null }
  /** School (v8): a line on the chalkboard, new or grown longer. The host keeps it and passes it on. */
  | { type: 'chalk'; stroke: ChalkStroke }
  /** School (v8): the board was wiped clean. */
  | { type: 'chalk-wipe' }
  /** School easel (v10): brush lines (new or grown) and fills. The host keeps them and passes them on. */
  | { type: 'paint'; a: PaintAction[] }
  /** School easel (v10): one action was undone. */
  | { type: 'paint-undo'; id: string }
  /** School easel (v10): a fresh sheet, blank or a coloring page (`lv` is the color-by-number level, or null). */
  | { type: 'paint-page'; page: string; lv: NumberLevel | null }
  /** Town (v11): where a car is. Guests send their own (no id); the host passes it on with the sender's id. */
  | { type: 'car'; id?: string; car: CarSpot }
  /** Town (v11): a honk at player `to`. The host passes it on, saying who it is `from`. */
  | { type: 'honk'; to: string; from?: string }
  /** Town (v13): a player and their buddies on foot. Guests send their own (no id); the host passes it on with the sender's id. */
  | { type: 'foot'; id?: string; foot: OnFoot }
  /** Homes (v14): whose home a player is in, with their people. Guests send their own (no id); the host passes it on with the sender's id. */
  | { type: 'house'; id?: string; house: InHouse }
  /** Out of the backpack in town (v15): guests send their own (no id); the host passes it on with the sender's id. */
  | { type: 'out'; id?: string; out: OutThings }
  /** What changed in the sender's own home (v15), for whoever is visiting it: things put out or changed, and keys put away. */
  | { type: 'home-things'; id?: string; put: RoomThing[]; gone: string[] };

export function encodeMessage(message: GameMessage): string {
  return JSON.stringify(message);
}

const MODES: readonly string[] = ['race', 'coop', 'monster', 'relay'];
const OPERATIONS: readonly string[] = ['add', 'subtract', 'multiply', 'divide'];
const DIFFICULTIES: readonly string[] = ['easy', 'medium', 'hard'];

const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);
const isId = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length <= 64;

const parseBuddies = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((b): b is string => typeof b === 'string' && b.length > 0).map((b) => b.slice(0, 16)).slice(0, MAX_BUDDIES) : [];
const parseAcc = (v: unknown): string | undefined => (typeof v === 'string' && v.length > 0 ? v.slice(0, 8) : undefined);

function parsePlayers(v: unknown): PlayerInfo[] | null {
  if (!Array.isArray(v) || v.length === 0 || v.length > MAX_PLAYERS) return null;
  const players: PlayerInfo[] = [];
  for (const p of v as Record<string, unknown>[]) {
    if (typeof p !== 'object' || p === null || !isId(p.id)) return null;
    if (typeof p.name !== 'string' || typeof p.avatar !== 'string') return null;
    const buddies = parseBuddies(p.buddies);
    const acc = parseAcc(p.acc);
    players.push({
      id: p.id,
      name: p.name.slice(0, 40),
      avatar: p.avatar.slice(0, 8),
      ...(buddies.length ? { buddies } : {}),
      ...(acc ? { acc } : {}),
    });
  }
  return players;
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isUnit = (v: unknown): v is number => typeof v === 'number' && v >= 0 && v <= 1;
const parseSpotList = (v: unknown): SpotEntry[] =>
  Array.isArray(v)
    ? v
        .filter((e): e is Record<string, unknown> => typeof e === 'object' && e !== null)
        .filter((e) => isId(e.id) && isUnit(e.x) && isUnit(e.y))
        .slice(0, MAX_SPOTS)
        .map((e) => ({ id: e.id as string, x: e.x as number, y: e.y as number }))
    : [];
const isPlace = (v: unknown): v is TownPlace => TOWN_PLACES.includes(v as TownPlace);

/** Parses a message from another phone, or returns null if it isn't one we understand. */
export function parseMessage(text: string): GameMessage | null {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof raw !== 'object' || raw === null) return null;
  const m = raw as Record<string, unknown>;
  switch (m.type) {
    case 'hello':
      return isInt(m.version) && typeof m.name === 'string' && typeof m.avatar === 'string'
        ? {
            type: 'hello',
            version: m.version,
            name: m.name.slice(0, 40),
            avatar: m.avatar.slice(0, 8),
            ...(parseBuddies(m.buddies).length ? { buddies: parseBuddies(m.buddies) } : {}),
            ...(parseAcc(m.acc) ? { acc: parseAcc(m.acc) } : {}),
          }
        : null;
    case 'welcome':
      return isInt(m.version) && isId(m.you) ? { type: 'welcome', version: m.version, you: m.you } : null;
    case 'lobby': {
      const players = parsePlayers(m.players);
      return players ? { type: 'lobby', players } : null;
    }
    case 'start': {
      const s = m.setup as Record<string, unknown> | undefined;
      const players = parsePlayers(m.players);
      if (
        !s ||
        !players ||
        !MODES.includes(s.mode as string) ||
        !OPERATIONS.includes(s.operation as string) ||
        !DIFFICULTIES.includes(s.difficulty as string) ||
        !isInt(s.seed)
      ) {
        return null;
      }
      const setup: MatchSetup = {
        mode: s.mode as MatchMode,
        operation: s.operation as Operation,
        difficulty: s.difficulty as Difficulty,
        seed: s.seed,
        ...(isGrade(s.grade) ? { grade: s.grade } : {}),
      };
      return { type: 'start', setup, players };
    }
    case 'answer':
      return typeof m.correct === 'boolean' && isId(m.playerId)
        ? { type: 'answer', correct: m.correct, playerId: m.playerId }
        : null;
    case 'wave':
      return isInt(m.wave) && m.wave >= 0 ? { type: 'wave', wave: m.wave } : null;
    case 'left':
      return isId(m.playerId) ? { type: 'left', playerId: m.playerId } : null;
    case 'end': {
      const winner = isId(m.winner) ? m.winner : undefined;
      const result = m.result === 'won' || m.result === 'lost' ? m.result : undefined;
      return winner || result ? { type: 'end', winner, result } : null;
    }
    case 'bye':
      return { type: 'bye' };
    case 'visit':
      return m.place === null ? { type: 'visit', place: null } : isPlace(m.place) ? { type: 'visit', place: m.place } : null;
    case 'town': {
      const spotList = parseSpotList(m.spots);
      if (Array.isArray(m.people) && m.people.length === 0) return { type: 'town', people: [], ...(spotList.length ? { spots: spotList } : {}) };
      const players = parsePlayers(m.people);
      if (!players) return null;
      const places = (m.people as Record<string, unknown>[]).map((p) => p.place);
      if (!places.every(isPlace)) return null;
      const raw = m.people as Record<string, unknown>[];
      return {
        type: 'town',
        people: players.map((p, i) => {
          const { x, y } = raw[i];
          return { ...p, place: places[i] as TownPlace, ...(isUnit(x) && isUnit(y) ? { x, y } : {}) };
        }),
        ...(spotList.length ? { spots: spotList } : {}),
      };
    }
    case 'look':
      return { type: 'look', buddies: parseBuddies(m.buddies), ...(parseAcc(m.acc) ? { acc: parseAcc(m.acc) } : {}) };
    case 'move':
      return isId(m.id) && isUnit(m.x) && isUnit(m.y) ? { type: 'move', id: m.id, x: m.x, y: m.y } : null;
    case 'hi':
      return { type: 'hi', ...(isId(m.playerId) ? { playerId: m.playerId } : {}) };
    case 'home-ask':
      return isId(m.of) ? { type: 'home-ask', of: m.of, ...(isId(m.for) ? { for: m.for } : {}) } : null;
    case 'home': {
      if (!isId(m.of)) return null;
      const home = m.home === null ? null : parseHomePart(m.home);
      if (m.home !== null && !home) return null;
      return { type: 'home', of: m.of, ...(isId(m.for) ? { for: m.for } : {}), home };
    }
    case 'chalk': {
      const st = m.stroke as Record<string, unknown> | undefined;
      if (!st || !isId(st.id) || !isInt(st.c) || st.c < 0 || st.c >= CHALK_COLORS.length) return null;
      const pts = st.p;
      if (!Array.isArray(pts) || pts.length < 2 || pts.length % 2 !== 0 || pts.length > MAX_CHALK_POINTS * 2) return null;
      if (!pts.every((v) => isInt(v) && v >= 0 && v <= CHALK_SCALE)) return null;
      return { type: 'chalk', stroke: { id: st.id, c: st.c, p: pts as number[] } };
    }
    case 'chalk-wipe':
      return { type: 'chalk-wipe' };
    case 'paint': {
      if (!Array.isArray(m.a) || m.a.length === 0 || m.a.length > MAX_PAINT_BATCH) return null;
      const actions = m.a.map(parsePaintAction);
      return actions.every((a) => a !== null) ? { type: 'paint', a: actions as PaintAction[] } : null;
    }
    case 'paint-undo':
      return isId(m.id) ? { type: 'paint-undo', id: m.id } : null;
    case 'paint-page':
      if (!isPage(m.page)) return null;
      if (m.lv !== null && m.lv !== 0 && m.lv !== 1 && m.lv !== 2) return null;
      return { type: 'paint-page', page: m.page, lv: m.lv as NumberLevel | null };
    case 'car': {
      const c = m.car as Record<string, unknown> | undefined;
      if (!c || !isNum(c.x) || !isNum(c.y) || !isNum(c.h) || !isId(c.k) || !isInt(c.p) || c.p < 0 || c.p > 31) return null;
      if (Math.abs(c.x) > 5000 || Math.abs(c.y) > 5000) return null;
      const car: CarSpot = { x: c.x, y: c.y, h: c.h, k: c.k.slice(0, 24), p: c.p, ...(c.st === true ? { st: true } : {}) };
      return { type: 'car', ...(isId(m.id) ? { id: m.id } : {}), car };
    }
    case 'honk':
      return isId(m.to) ? { type: 'honk', to: m.to, ...(isId(m.from) ? { from: m.from } : {}) } : null;
    case 'house': {
      const h = m.house as Record<string, unknown> | undefined;
      if (!h || (h.of !== null && !isId(h.of))) return null;
      const who = parseHomePeople(h.who);
      return who ? { type: 'house', ...(isId(m.id) ? { id: m.id } : {}), house: { of: h.of, who } } : null;
    }
    case 'out': {
      const o = m.out as Record<string, unknown> | undefined;
      const things = parseThings(o?.things, MAX_THINGS_SENT);
      if (!o || !things || (o.place !== null && !isPlace(o.place)) || !things.every((t) => isUnit(t.x) && isUnit(t.y))) return null;
      return { type: 'out', ...(isId(m.id) ? { id: m.id } : {}), out: { place: o.place, things } };
    }
    case 'home-things': {
      const put = parseThings(m.put, MAX_THINGS_SENT);
      if (!put || !Array.isArray(m.gone) || m.gone.length > MAX_THINGS_SENT || !m.gone.every(isId)) return null;
      return { type: 'home-things', ...(isId(m.id) ? { id: m.id } : {}), put, gone: m.gone };
    }
    case 'foot': {
      const f = m.foot as Record<string, unknown> | undefined;
      if (!f || !FOOT_PLACES.includes(f.at) || !Array.isArray(f.who)) return null;
      const who = f.who.slice(0, MAX_BUDDIES + 1).map(parseFootStep);
      if (!who.every((s) => s !== null)) return null;
      return { type: 'foot', ...(isId(m.id) ? { id: m.id } : {}), foot: { at: f.at as OnFoot['at'], who: who as FootStep[] } };
    }
    default:
      return null;
  }
}

function parseFootStep(raw: unknown): FootStep | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const s = raw as Record<string, unknown>;
  if (!isUnit(s.x) || !isUnit(s.y) || !isInt(s.n) || !FOOT_ACTS.includes(s.a as string)) return null;
  return { ...(isId(s.b) ? { b: s.b.slice(0, 16) } : {}), x: s.x, y: s.y, a: s.a as FootAct, n: s.n, ...(isId(s.f) ? { f: s.f.slice(0, 16) } : {}) };
}

/** One easel action from a friend, or null when it doesn't make sense. */
function parsePaintAction(raw: unknown): PaintAction | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const a = raw as Record<string, unknown>;
  if (!isId(a.id) || !isInt(a.c) || a.c < 0 || a.c >= PAINT_COLORS.length) return null;
  if (a.k === 'f') return isInt(a.r) && a.r >= 0 && a.r < 64 ? { id: a.id, k: 'f', r: a.r, c: a.c } : null;
  if (a.k !== 's' || !isInt(a.w) || a.w < 0 || a.w >= BRUSH_SIZES.length) return null;
  const p = a.p;
  if (!Array.isArray(p) || p.length < 2 || p.length % 2 !== 0 || p.length > MAX_PAINT_POINTS * 2) return null;
  if (!p.every((v, i) => isInt(v) && v >= 0 && v <= (i % 2 === 0 ? PAPER_W : PAPER_H))) return null;
  return { id: a.id, k: 's', c: a.c, w: a.w, p: p as number[] };
}
