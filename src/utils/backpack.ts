import { findRoomItem, isSmall, PICTURE_ITEM } from '@/constants/room';
import { homeIdOf } from '@/constants/townItems';
import type { Profile, RoomThing } from '@/types';
import { setPlaced, thingLimit } from '@/utils/room';

/**
 * The backpack that goes between home and town.
 *
 * What a player owns stays theirs: it is only marked as packed, so it is never lost, even when it
 * is left lying about in town. Town things are borrowed for the day: they can be played with at
 * home, and go back to town overnight, so the shop is still where things to keep come from.
 */

/** How many things fit in the backpack. */
export const BAG_SIZE = 6;
/** How many town things can be at home (or in the bag) at once. */
export const MAX_BORROWED = 12;

export type PackResult = { ok: true; profile: Profile } | { ok: false; reason: 'full' | 'big' | 'home' | 'unknown' };

/** What is in the backpack, oldest first. */
export const bagThings = (profile: Profile | null | undefined): RoomThing[] => profile?.room.things.filter((t) => t.packed) ?? [];

/** Only small, loose things go in: no furniture, and no picture off the wall. */
export function canPack(itemId: string): boolean {
  const item = findRoomItem(itemId);
  return !!item && item.id !== PICTURE_ITEM && isSmall(item);
}

/** Puts a thing from the home into the backpack. */
export function packThing(profile: Profile, key: string): PackResult {
  const thing = profile.room.things.find((t) => t.key === key);
  if (!thing) return { ok: false, reason: 'unknown' };
  if (thing.packed) return { ok: true, profile };
  if (!canPack(thing.itemId)) return { ok: false, reason: 'big' };
  if (bagThings(profile).length >= BAG_SIZE) return { ok: false, reason: 'full' };
  const away = setPlaced(profile, key, false);
  // To the end of the list, so the bag shows things in the order they went in.
  const rest = away.room.things.filter((t) => t.key !== key);
  const packed = away.room.things.find((t) => t.key === key)!;
  return { ok: true, profile: { ...away, room: { ...away.room, things: [...rest, { ...packed, packed: true }] } } };
}

/** Puts a town thing (its emoji) into the backpack, borrowed for `today`. */
export function borrowThing(profile: Profile, emoji: string, key: string, today: string): PackResult {
  const itemId = homeIdOf(emoji);
  if (!itemId) return { ok: false, reason: 'big' };
  if (bagThings(profile).length >= BAG_SIZE) return { ok: false, reason: 'full' };
  const { things } = profile.room;
  if (things.length >= thingLimit(profile) || things.filter((t) => t.borrowed).length >= MAX_BORROWED) return { ok: false, reason: 'home' };
  const thing: RoomThing = { key, itemId, x: 0, y: 0, placed: false, packed: true, borrowed: today };
  return { ok: true, profile: { ...profile, room: { ...profile.room, things: [...things, thing] } } };
}

/** Town things borrowed on an earlier day go back to town, from the home and the backpack alike. */
export function returnBorrowed(profile: Profile, today: string): Profile {
  const due = profile.room.things.filter((t) => t.borrowed && t.borrowed !== today);
  if (!due.length) return profile;
  // Put away first, so nothing is left standing on (or held by) something that has gone.
  const cleared = due.reduce((p, t) => setPlaced(p, t.key, false), profile);
  const gone = new Set(due.map((t) => t.key));
  return { ...cleared, room: { ...cleared.room, things: cleared.room.things.filter((t) => !gone.has(t.key)) } };
}
