import { createMockNetwork } from '@/services/mockTransport';
import { TownSession } from '@/services/townSession';
import { encodeMessage, FOOT_VERSION, HOST_ID, parseMessage, PROTOCOL_VERSION, type OnFoot } from '@/utils/multiplayer/protocol';
import { besides, fromShare, poolRulers, streetRulers, toShare } from '@/utils/outside';
import { inWater, planPool } from '@/utils/pool';
import { planTownStreet, type StreetId } from '@/utils/townStreet';

const tick = () => new Promise((r) => setTimeout(r, 0));
const at = (place: OnFoot['at'], x = 0.5): OnFoot => ({ at: place, who: [{ x, y: 0.6, a: 'go', n: 1 }, { b: '🦊', x: 0.2, y: 0.6, a: 'go', n: 2, f: 'duck' }] });

async function phones(n: number, joined = n) {
  const all = createMockNetwork(n).map((t) => new TownSession(() => t));
  await all[0].host({ name: 'H', avatar: '🐼' });
  all[0].setPlace('street');
  for (const s of all.slice(1, joined)) await join(s);
  await tick();
  return all;
}
async function join(s: TownSession) {
  await s.discover({ name: 'G', avatar: '🦊' });
  s.setPlace('street');
  await s.join(s.getState().found[0].id);
  await tick();
}

describe('friends on foot', () => {
  it('reads the message, and drops bad ones', () => {
    expect(PROTOCOL_VERSION).toBeGreaterThanOrEqual(FOOT_VERSION);
    const foot = at('pool');
    expect(parseMessage(encodeMessage({ type: 'foot', id: 'a', foot }))).toEqual({ type: 'foot', id: 'a', foot });
    expect(parseMessage(encodeMessage({ type: 'foot', foot: { at: null, who: [] } }))).toEqual({ type: 'foot', foot: { at: null, who: [] } });
    const bad = (who: unknown, place: unknown = 'pool') => parseMessage(JSON.stringify({ type: 'foot', foot: { at: place, who } }));
    expect(bad([{ x: 2, y: 0, a: 'go', n: 1 }])).toBeNull();
    expect(bad([{ x: 0, y: 0, a: 'fly', n: 1 }])).toBeNull();
    expect(bad([], 'moon')).toBeNull();
    expect(bad('nobody')).toBeNull();
  });

  it('every phone sees the others, never itself', async () => {
    const [host, a, b] = await phones(3);
    a.setFeet(at('pool', 0.3));
    host.setFeet(at('bakery'));
    await tick();
    const id = a.getState().myId;
    expect(b.getState().feet[id]).toMatchObject(at('pool', 0.3));
    expect(b.getState().feet[HOST_ID].at).toBe('bakery');
    expect(host.getState().feet[id].at).toBe('pool');
    expect(a.getState().feet[id]).toBeUndefined();
    expect(host.getState().feet[HOST_ID]).toBeUndefined();
  });

  it('someone who joins later sees who is already there, and is seen', async () => {
    const [host, a, b] = await phones(3, 2);
    host.setFeet(at('pool'));
    a.setFeet(at('pool'));
    b.setFeet(at('pool', 0.9));
    await join(b);
    expect(Object.keys(b.getState().feet).sort()).toEqual([a.getState().myId, HOST_ID].sort());
    expect(a.getState().feet[b.getState().myId]).toMatchObject(at('pool', 0.9));
  });

  it('forgets a friend who leaves, and only clears the place someone is still at', async () => {
    const [host, a, b] = await phones(3);
    a.setFeet(at('home'));
    a.setFeet(at('pool'));
    a.clearFeet('home');
    await tick();
    const id = a.getState().myId;
    expect(b.getState().feet[id].at).toBe('pool');
    a.clearFeet('pool');
    await tick();
    expect(b.getState().feet[id].at).toBeNull();
    a.setFeet(at('pool'));
    a.leave();
    await tick();
    expect(host.getState().feet[id]).toBeUndefined();
    expect(b.getState().feet[id]).toBeUndefined();
  });
});

describe('standing next to each other', () => {
  it('finds a free place beside someone, and stays put when there is room', () => {
    expect(besides({ x: 50, y: 5 }, [], 20, 0, 100)).toEqual({ x: 50, y: 5 });
    expect(besides({ x: 50, y: 5 }, [{ x: 50, y: 5 }], 20, 0, 100)).toEqual({ x: 70, y: 5 });
    expect(besides({ x: 50, y: 5 }, [{ x: 50, y: 5 }, { x: 70, y: 5 }], 20, 0, 100)).toEqual({ x: 30, y: 5 });
    expect(besides({ x: 95, y: 5 }, [{ x: 95, y: 5 }], 20, 0, 100)).toEqual({ x: 75, y: 5 });
  });
});

describe('the same place on every screen', () => {
  const screens: [number, number, number][] = [[360, 640, 62], [1280, 740, 62], [800, 1180, 62], [740, 330, 10]];

  it('keeps swimmers in the water and feet on the deck', () => {
    for (const from of screens) {
      for (const to of screens) {
        const [p, q] = [planPool(...from), planPool(...to)];
        for (let i = 1; i < 10; i++) {
          for (let j = 1; j < 10; j++) {
            const spot = { x: (p.w * i) / 10, y: p.fence + ((p.water.bottom - p.fence) * j) / 10 };
            // Right on the edge either is fine.
            if (Math.abs(spot.y - p.water.top) < p.g * 0.2) continue;
            const there = fromShare(toShare(spot, poolRulers(p)), poolRulers(q));
            expect(inWater(there, q)).toBe(inWater(spot, p));
          }
        }
      }
    }
  });

  it('puts someone at a door in front of that door', () => {
    for (const id of ['school', 'bakery', 'home', 'park'] as StreetId[]) {
      const [big, small] = [planTownStreet(id, 1280, 740, 62), planTownStreet(id, 360, 640, 62)];
      big.lots.forEach((l, i) => {
        if (!l.door) return;
        const there = fromShare(toShare({ x: l.door.left + l.door.width / 2, y: big.walk.top }, streetRulers(big, 740)), streetRulers(small, 640));
        const door = small.lots[i].door!;
        expect(Math.abs(there.x - door.left - door.width / 2)).toBeLessThan(3);
        expect(Math.abs(there.y - small.walk.top)).toBeLessThan(1);
      });
    }
  });
});
