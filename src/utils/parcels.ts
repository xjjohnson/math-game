import { inSeason, isSmall, PICTURE_ITEM, ROOM_ITEMS } from '@/constants/room';
import { findWearable, isPerson, WEARABLES } from '@/constants/wardrobe';
import type { AnswerRecord, Profile, Rng, RoomThing } from '@/types';
import { FOODS } from '@/utils/kitchen';
import { thingLimit } from '@/utils/room';
import { pick } from '@/utils/seededRandom';
import { outfitOf } from '@/utils/wardrobe';

/**
 * Parcels: a finished round leaves one at the buddy home's front door, up to three a day. Tapping
 * it unwraps a toy, some food or something to wear. They wait until they're opened.
 */

export const PARCELS_PER_DAY = 3;
/** A round has to be about this long to count: a race lost 10 to 2 isn't much of a round. */
export const PARCEL_ANSWERS = 5;
/** Faster than this per question, and mostly wrong, is tapping without looking. */
export const GUESS_SECONDS = 2.5;
/** Dearer things are left for the shop, so there's still something to save up for. */
const TOP_PRICE = 40;

/** What a parcel had in it. */
export type ParcelGift = { kind: 'thing'; key: string; itemId: string } | { kind: 'wear'; wearableId: string; buddyId: string };

/** Parcels waiting at the front door. */
export const parcelsWaiting = (profile: Pick<Profile, 'parcels'> | null | undefined): number => profile?.parcels?.waiting ?? 0;

/**
 * Whether a finished round earns a parcel. Wrong answers are fine; racing through on guesses
 * isn't. `seconds` is how long the whole round took, when that's known.
 */
export function earnsParcel(history: readonly AnswerRecord[], seconds?: number): boolean {
  const answered = history.filter((r) => r.given !== null).length;
  if (answered < PARCEL_ANSWERS) return false;
  const right = history.filter((r) => r.correct).length;
  const rushed = seconds !== undefined && seconds / answered < GUESS_SECONDS;
  return !(rushed && right / history.length < 0.5);
}

/** Adds a parcel for a finished round, if it earned one and today's three aren't used up. */
export function deliverParcel(profile: Profile, history: readonly AnswerRecord[], today: string, seconds?: number): { profile: Profile; delivered: boolean } {
  const earned = profile.parcels?.day === today ? profile.parcels.earned : 0;
  if (earned >= PARCELS_PER_DAY || !earnsParcel(history, seconds)) return { profile, delivered: false };
  return {
    profile: { ...profile, parcels: { day: today, earned: earned + 1, waiting: parcelsWaiting(profile) + 1 } },
    delivered: true,
  };
}

/** Small things that can come in a parcel this month. */
export const parcelThings = (month: number) =>
  ROOM_ITEMS.filter((i) => !i.hidden && i.id !== PICTURE_ITEM && isSmall(i) && i.price <= TOP_PRICE && inSeason(i, month));

export type OpenResult = { ok: false; reason: 'none' | 'full' } | { ok: true; profile: Profile; gift: ParcelGift };

/**
 * Opens one parcel. Things are set down at `spot`; clothes go straight on the buddy in use, and
 * only come when that spot on them is bare, so nobody's outfit is changed. New things come before
 * ones the player already has.
 */
export function openParcel(profile: Profile, key: string, spot: { x: number; y: number }, month: number, rng: Rng): OpenResult {
  const waiting = parcelsWaiting(profile);
  if (!profile.parcels || waiting < 1) return { ok: false, reason: 'none' };
  const opened: Profile = { ...profile, parcels: { ...profile.parcels, waiting: waiting - 1 } };

  const buddyId = profile.equipped.companion;
  const outfit = buddyId ? outfitOf(profile, buddyId) : {};
  const clothes = buddyId
    ? WEARABLES.filter(
        (w) => w.price > 0 && w.price <= TOP_PRICE && !profile.wardrobe.includes(w.id) && !outfit[w.slot] && (w.slot !== 'legs' || isPerson(buddyId)),
      )
    : [];
  const full = profile.room.things.length >= thingLimit(profile);
  if (full && !clothes.length) return { ok: false, reason: 'full' };

  const roll = rng();
  if (buddyId && clothes.length && (full || roll < 0.2)) {
    const w = pick(rng, clothes);
    return {
      ok: true,
      gift: { kind: 'wear', wearableId: w.id, buddyId },
      profile: { ...opened, wardrobe: [...profile.wardrobe, w.id], outfits: { ...profile.outfits, [buddyId]: { ...outfit, [w.slot]: w.id } } },
    };
  }
  const has = new Set(profile.room.things.filter((t) => !t.borrowed).map((t) => t.itemId));
  const all = parcelThings(month);
  // Someone with nothing to eat gets food first, so there's something to play with in the kitchen.
  const hungry = ![...has].some((id) => id in FOODS);
  const wantFood = hungry || roll < 0.5;
  const shelf = all.filter((i) => i.id in FOODS === wantFood);
  const fresh = shelf.filter((i) => !has.has(i.id));
  const item = pick(rng, fresh.length ? fresh : shelf);
  const thing: RoomThing = { key, itemId: item.id, x: spot.x, y: spot.y, placed: true };
  return {
    ok: true,
    gift: { kind: 'thing', key, itemId: item.id },
    profile: { ...opened, room: { ...profile.room, things: [...profile.room.things, thing] } },
  };
}

/** "a teddy bear", for telling the player (and screen readers) what was inside. */
export function giftName(gift: ParcelGift): string {
  const name = (gift.kind === 'wear' ? findWearable(gift.wearableId)?.name : ROOM_ITEMS.find((i) => i.id === gift.itemId)?.name) ?? 'surprise';
  return name.toLowerCase();
}
