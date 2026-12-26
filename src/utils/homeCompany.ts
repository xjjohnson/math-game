/**
 * Company at home: while friends visit, everyone in the same house sees each other. Each phone
 * sends its own people as they look and where they stand ("house" messages); here they are turned
 * into people the buddy home can draw, on the owner's phone and on every visitor's.
 */
import type { HomeBuddy } from '@/components/BuddyRoom';
import { ROOM_SPAN } from '@/constants/room';
import type { BuddySpot, RoomThing } from '@/types';
import { GUEST_ME, GUEST_PREFIX } from '@/utils/homeVisit';
import type { InHouse } from '@/utils/multiplayer/protocol';
import { besides } from '@/utils/outside';
import { BUDDY_KEY, type Placement } from '@/utils/room';

/** Other players' people start with this. They belong to another phone, so they can't be dragged from here. */
export const PAL_PREFIX = 'pal~';
export const isPal = (id: string): boolean => id.startsWith(PAL_PREFIX);
/** Someone who is only here for the visit (from either side), not one of the home's own buddies. */
export const isCompany = (id: string): boolean => isPal(id) || id.startsWith(GUEST_PREFIX);

type Houses = Readonly<Record<string, InHouse>>;
interface Player {
  id: string;
  name: string;
}

/** Most people one phone sends. */
const MAX_SENT = 40;

/** This phone's people, named the way friends should read them. */
export function peopleToSend(list: readonly HomeBuddy[], myName: string): HomeBuddy[] {
  return list
    .filter((b) => !isPal(b.id))
    .slice(0, MAX_SENT)
    .map(({ outfit: _outfit, tag: _tag, ...b }) => ({ ...b, name: b.id === GUEST_ME ? myName : b.name.replace(/^Your /, '').slice(0, 40) }));
}

/** Room for one person to stand when they arrive, as a share of a room. */
const ELBOW = 0.2 / ROOM_SPAN;
/** The least that shows there are two people and not one, for players who end up on the very same spot. */
const SLIVER = 0.07 / ROOM_SPAN;

/** `spot`, or a free place beside it in the same room when someone stands there already. */
export function roomBeside(spot: BuddySpot, taken: readonly BuddySpot[], gap = ELBOW): BuddySpot {
  if (spot.on) return spot;
  const room = Math.floor(spot.x);
  return { ...spot, ...besides(spot, taken, gap, room + ELBOW / 2, room + 1 - ELBOW / 2) };
}

/**
 * The other players in `of`'s home, with the buddies they brought. The home's own buddies are left
 * out. They stand where their own phone says, or just beside anyone (`here`) on that very spot.
 */
export function palsIn(houses: Houses, players: readonly Player[], of: string, myId: string, here: readonly HomeBuddy[]): HomeBuddy[] {
  const taken = here.map((b) => b.spot);
  return players.flatMap((p) => {
    const there = houses[p.id];
    if (p.id === myId || there?.of !== of) return [];
    return there.who
      .filter((b) => b.id.startsWith(GUEST_PREFIX))
      .map((b): HomeBuddy => {
        const me = b.id === GUEST_ME;
        const spot = roomBeside(b.spot, taken, SLIVER);
        taken.push(spot);
        return { ...b, spot, id: `${PAL_PREFIX}${p.id}~${b.id}`, name: me ? p.name : `${p.name}'s ${b.name}`, ...(me ? { tag: p.name } : {}) };
      });
  });
}

/** Everyone friends' phones say is in `of`'s home, to find a free place to stand on arriving. */
export const spotsIn = (houses: Houses, of: string): BuddySpot[] => Object.values(houses).flatMap((h) => (h.of === of ? h.who.map((b) => b.spot) : []));

/** The home's own buddies as its owner has them right now, or null while the owner isn't home. */
export function buddiesNow(houses: Houses, of: string): HomeBuddy[] | null {
  const own = houses[of];
  return own?.of === of ? own.who.filter((b) => !b.id.startsWith(GUEST_PREFIX)) : null;
}

/**
 * Where a thing goes when it's handed to someone who is only visiting: it lands at their feet, so
 * it stays in the home when they leave. (Food is still tasted first.)
 */
export function atTheirFeet(place: Placement, visiting: (id: string) => boolean): Placement {
  return place.on?.startsWith(BUDDY_KEY) && visiting(place.on.slice(BUDDY_KEY.length)) ? { x: place.x, y: 0.9 } : place;
}

/** What changed between two looks at a home's things: those put out, moved or changed, and the keys of those put away. */
export function thingsNews(before: readonly RoomThing[], now: readonly RoomThing[]): { put: RoomThing[]; gone: string[] } {
  const was = new Map(before.filter((t) => t.placed).map((t) => [t.key, t]));
  const is = now.filter((t) => t.placed);
  const still = new Set(is.map((t) => t.key));
  return {
    put: is.filter((t) => was.get(t.key) !== t && JSON.stringify(was.get(t.key)) !== JSON.stringify(t)),
    gone: [...was.keys()].filter((key) => !still.has(key)),
  };
}
