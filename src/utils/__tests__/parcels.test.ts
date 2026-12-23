import { findRoomItem } from '@/constants/room';
import { findWearable, WEARABLES } from '@/constants/wardrobe';
import { makeProfile, rec, results } from '@/test/fixtures';
import type { Profile } from '@/types';
import { FOODS } from '@/utils/kitchen';
import { deliverParcel, earnsParcel, openParcel, parcelThings, parcelsWaiting } from '@/utils/parcels';
import { applyRound } from '@/utils/progress';
import { createRng } from '@/utils/seededRandom';
import { thingLimit } from '@/utils/room';

const DAY = '2026-12-23';
const SPOT = { x: 0.2, y: 0.9 };
const withParcels = (waiting: number, more: Partial<Profile> = {}) => makeProfile({ parcels: { day: DAY, earned: waiting, waiting }, ...more });
const open = (p: Profile, seed = 1, key = 'new') => openParcel(p, key, SPOT, 11, createRng(seed));

describe('earning a parcel', () => {
  it('counts any real try, right or wrong', () => {
    expect(earnsParcel(results('0000000000'), 90)).toBe(true);
    expect(earnsParcel(results('1111111111'), 12)).toBe(true);
    expect(earnsParcel(results('0000000000'))).toBe(true);
  });

  it('leaves out rapid guessing, short rounds and blank pages', () => {
    expect(earnsParcel(results('0010000100'), 15)).toBe(false);
    expect(earnsParcel(results('1111'), 60)).toBe(false);
    expect(earnsParcel(Array.from({ length: 10 }, () => ({ ...rec(false), given: null })), 600)).toBe(false);
  });

  it('stops at three a day and starts again the next day', () => {
    let p = makeProfile();
    for (let i = 0; i < 5; i++) p = deliverParcel(p, results('1111100000'), DAY, 60).profile;
    expect(parcelsWaiting(p)).toBe(3);
    const next = deliverParcel(p, results('1111100000'), '2026-12-24', 60);
    expect(next.delivered).toBe(true);
    expect(parcelsWaiting(next.profile)).toBe(4);
  });

  it('comes with a finished round and leaves coins and stars alone', () => {
    const round = { highScoreKey: 'k', score: 1, bestStreak: 1, history: results('1111111100'), difficulty: 'easy' as const };
    const got = applyRound(makeProfile(), { ...round, seconds: 60 }, DAY);
    const spent = applyRound(withParcels(3), { ...round, seconds: 60 }, DAY);
    expect(got.outcome.parcel).toBe(true);
    expect(spent.outcome.parcel).toBe(false);
    expect(got.profile.coins).toBe(spent.profile.coins);
    expect(got.profile.stars).toBe(spent.profile.stars);
  });
});

describe('opening a parcel', () => {
  it('needs one waiting', () => {
    expect(open(makeProfile())).toEqual({ ok: false, reason: 'none' });
  });

  it('gives food first, sets it at the door and costs nothing', () => {
    for (let seed = 0; seed < 30; seed++) {
      const r = open(withParcels(2, { coins: 7 }), seed);
      if (!r.ok || r.gift.kind !== 'thing') throw new Error('expected a thing');
      expect(r.gift.itemId in FOODS).toBe(true);
      expect(r.profile.room.things).toEqual([{ key: 'new', itemId: r.gift.itemId, placed: true, ...SPOT }]);
      expect(r.profile.coins).toBe(7);
      expect(parcelsWaiting(r.profile)).toBe(1);
    }
  });

  it('only dresses a bare spot, and never repeats clothes', () => {
    const p = withParcels(1, { equipped: { ...makeProfile().equipped, companion: 'buddy-girl' }, outfits: { 'buddy-girl': { hat: 'cap' } } });
    let worn = 0;
    for (let seed = 0; seed < 80; seed++) {
      const r = open(p, seed);
      if (!r.ok || r.gift.kind !== 'wear') continue;
      worn++;
      const w = findWearable(r.gift.wearableId)!;
      expect(w.slot).not.toBe('hat');
      expect(r.profile.outfits['buddy-girl']).toMatchObject({ hat: 'cap', [w.slot]: w.id });
      expect(r.profile.wardrobe).toContain(w.id);
    }
    expect(worn).toBeGreaterThan(0);
  });

  it('keeps the parcel when the house is full and there is nothing to wear', () => {
    const p = withParcels(1, { wardrobe: WEARABLES.map((w) => w.id) });
    const things = Array.from({ length: thingLimit(p) }, (_, i) => ({ key: `t${i}`, itemId: 'ball', x: 0.5, y: 0.9, placed: true }));
    expect(open({ ...p, room: { ...p.room, things } })).toEqual({ ok: false, reason: 'full' });
  });

  it('never gives anything dear, hidden or out of season', () => {
    const items = parcelThings(5);
    expect(items.length).toBeGreaterThan(30);
    for (const i of items) {
      expect(i.price).toBeLessThanOrEqual(40);
      expect(findRoomItem(i.id)?.hidden).toBeFalsy();
      expect(i.month).toBeUndefined();
    }
  });
});
