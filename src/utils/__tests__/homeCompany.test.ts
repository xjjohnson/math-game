import type { HomeBuddy } from '@/components/BuddyRoom';
import type { RoomThing } from '@/types';
import { createMockNetwork } from '@/services/mockTransport';
import { TownSession } from '@/services/townSession';
import { atTheirFeet, buddiesNow, isCompany, isPal, palsIn, peopleToSend, thingsNews } from '@/utils/homeCompany';
import { GUEST_ME } from '@/utils/homeVisit';
import { encodeMessage, HOST_ID, HOUSE_VERSION, parseMessage, PROTOCOL_VERSION, THINGS_VERSION, type InHouse } from '@/utils/multiplayer/protocol';

const tick = () => new Promise((r) => setTimeout(r, 0));
const who = (id: string, x = 0.1, on?: string): HomeBuddy => ({ id, emoji: '🦊', gift: null, name: id === GUEST_ME ? 'You' : 'Fox', spot: { x, y: 0.92, ...(on ? { on } : {}) }, fur: '#fff', belly: '#eee', dressed: {} });
const at = (of: string, ...people: HomeBuddy[]): InHouse => ({ of, who: people });

async function phones(n: number, joined = n) {
  const all = createMockNetwork(n).map((t) => new TownSession(() => t));
  await all[0].host({ name: 'H', avatar: '🐼' });
  all[0].setPlace('street');
  for (const s of all.slice(1, joined)) await join(s);
  return all;
}
async function join(s: TownSession) {
  await s.discover({ name: 'G', avatar: '🦊' });
  s.setPlace('street');
  await s.join(s.getState().found[0].id);
  await tick();
}

describe('company at home', () => {
  it('reads the message, and drops bad ones', () => {
    expect(PROTOCOL_VERSION).toBeGreaterThanOrEqual(HOUSE_VERSION);
    const house = at(HOST_ID, who(GUEST_ME, 1.2, 'sofa1'));
    expect(parseMessage(encodeMessage({ type: 'house', id: 'a', house }))).toEqual({ type: 'house', id: 'a', house });
    expect(parseMessage(encodeMessage({ type: 'house', house: { of: null, who: [] } }))).toEqual({ type: 'house', house: { of: null, who: [] } });
    expect(parseMessage(JSON.stringify({ type: 'house', house: { of: 'a', who: [{ id: 'x' }] } }))).toBeNull();
    expect(parseMessage(JSON.stringify({ type: 'house', house: { of: 5, who: [] } }))).toBeNull();
  });

  it('the owner and every visitor see each other, on every phone', async () => {
    const all = await phones(3);
    const ids = all.map((s) => s.getState().myId);
    all.forEach((s, i) => s.setHouse(at(HOST_ID, who(GUEST_ME, i))));
    await tick();
    all.forEach((s, i) => {
      const { houses, people } = s.getState();
      const seen = palsIn(houses, people, HOST_ID, ids[i], []).map((p) => p.id);
      expect(seen).toEqual(expect.arrayContaining(ids.filter((id) => id !== ids[i]).map((id) => `pal~${id}~${GUEST_ME}`)));
      expect(seen).toHaveLength(2);
    });
  });

  it("works in a guest's home too, and for someone who joins later", async () => {
    const [host, a, b] = await phones(3, 2);
    const of = a.getState().myId;
    a.setHouse(at(of, who('fox'), who(GUEST_ME)));
    host.setHouse(at(of, who(GUEST_ME)));
    await join(b);
    const s = b.getState();
    expect(palsIn(s.houses, s.people, of, s.myId, [])).toHaveLength(2);
    expect(buddiesNow(s.houses, of)?.map((x) => x.id)).toEqual(['fox']);
  });

  it('someone who goes home or drops out is gone', async () => {
    const [host, a, b] = await phones(3);
    a.setHouse(at(HOST_ID, who(GUEST_ME)));
    b.setHouse(at(HOST_ID, who(GUEST_ME)));
    await tick();
    b.clearHouse('someone else');
    b.clearHouse(HOST_ID);
    a.leave();
    await tick();
    const s = host.getState();
    expect(palsIn(s.houses, s.people, HOST_ID, s.myId, [])).toEqual([]);
  });

  it('names people for their friends, and never sends on what other phones sent', () => {
    const sent = peopleToSend([who(GUEST_ME), { ...who('guest~fox'), name: 'Your Fox' }, who('pal~p2~guest~me')], 'Ava');
    expect(sent.map((b) => b.name)).toEqual(['Ava', 'Fox']);
    const [ava, fox] = palsIn({ p1: { of: 'h', who: sent } }, [{ id: 'p1', name: 'Ava' }], 'h', 'h', [who(GUEST_ME)]);
    expect([ava.name, ava.tag, fox.name, fox.tag]).toEqual(['Ava', 'Ava', "Ava's Fox", undefined]);
    // Both came in at the door: they stand side by side.
    expect(new Set([0.1, ava.spot.x, fox.spot.x]).size).toBe(3);
  });

  it('leaves someone on a seat where they sit', () => {
    const [p] = palsIn({ p1: at('h', who(GUEST_ME, 0.1, 'sofa')) }, [{ id: 'p1', name: 'A' }], 'h', 'h', [who(GUEST_ME)]);
    expect(p.spot).toEqual({ x: 0.1, y: 0.92, on: 'sofa' });
  });

  it('things handed to a visitor stay in the home', () => {
    expect(isPal('guest~me')).toBe(false);
    expect(atTheirFeet({ x: 1, y: 0.7, on: 'buddy:pal~p1~guest~me' }, isCompany)).toEqual({ x: 1, y: 0.9 });
    expect(atTheirFeet({ x: 1, y: 0.7, on: 'buddy:fox' }, isCompany)).toEqual({ x: 1, y: 0.7, on: 'buddy:fox' });
  });
});

describe('things friends can see', () => {
  const thing = (key: string, more: Partial<RoomThing> = {}): RoomThing => ({ key, itemId: 'ball', placed: true, x: 0.4, y: 0.8, ...more });

  it('reads the messages, and drops bad ones', () => {
    expect(PROTOCOL_VERSION).toBeGreaterThanOrEqual(THINGS_VERSION);
    const out = { type: 'out' as const, id: 'a', out: { place: 'bakery' as const, things: [thing('t1')] } };
    expect(parseMessage(encodeMessage(out))).toEqual(out);
    const news = { type: 'home-things' as const, put: [thing('t1', { x: 4.2, on: 'table' })], gone: ['t2'] };
    expect(parseMessage(encodeMessage(news))).toEqual(news);
    expect(parseMessage(JSON.stringify({ type: 'out', out: { place: 'moon', things: [] } }))).toBeNull();
    expect(parseMessage(JSON.stringify({ type: 'out', out: { place: 'bakery', things: [thing('t', { x: 7 })] } }))).toBeNull();
    expect(parseMessage(JSON.stringify({ type: 'home-things', put: [{ key: 1 }], gone: [] }))).toBeNull();
  });

  it('things from a backpack show on every phone, also for someone who joins later, until they go back', async () => {
    const [host, a, b] = await phones(3, 2);
    const id = a.getState().myId;
    a.setOut({ place: 'bakery', things: [thing('t1')] });
    await tick();
    expect(host.getState().outs[id].things).toEqual([thing('t1')]);
    await join(b);
    expect(b.getState().outs[id].place).toBe('bakery');
    a.clearOut('library');
    a.clearOut('bakery');
    await tick();
    expect(b.getState().outs[id].things).toEqual([]);
  });

  it("only someone visiting that home hears what changed there", async () => {
    const [host, a, b] = await phones(3);
    b.askHome(a.getState().myId, 'A');
    await tick();
    a.homeChanged([thing('t1')], ['t2']);
    await tick();
    // This phone has no home to send in the test, but the changes are kept for when it comes.
    expect(b.getState().home?.news).toEqual({ t1: thing('t1'), t2: null });
    expect(host.getState().home).toBeNull();
    b.closeHome();
  });

  it('finds what was put out, moved and put away', () => {
    const [ball, cup, bag] = [thing('ball'), thing('cup'), thing('bag', { placed: false })];
    const news = thingsNews([ball, cup, bag], [ball, { ...cup, placed: false }, { ...bag, placed: true }]);
    expect(news).toEqual({ put: [thing('bag')], gone: ['cup'] });
    expect(thingsNews([ball], [{ ...ball }])).toEqual({ put: [], gone: [] });
  });
});
