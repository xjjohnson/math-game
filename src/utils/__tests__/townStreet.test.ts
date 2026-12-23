import { bunch, carBox, comesInAt, FRONTS, onPavement, planTownStreet, streetOf, STREETS, walkingTo, walkMs, type StreetId } from '@/utils/townStreet';
import { isDoor, TOWN_LOTS } from '@/utils/townLayout';

const ids = Object.keys(STREETS) as StreetId[];

describe('the four streets', () => {
  it('has every place on the map on one street, and a door wherever you can go in', () => {
    expect(ids.flatMap((id) => STREETS[id].lots).sort()).toEqual(TOWN_LOTS.map((l) => l.id).sort());
    for (const l of TOWN_LOTS) {
      expect(STREETS[streetOf(l.id)].lots).toContain(l.id);
      expect(!!FRONTS[l.kind].door).toBe(isDoor(l.kind));
    }
  });
  it('joins up: going round the corner and turning back brings you home', () => {
    for (const id of ids)
      for (const side of ['left', 'right'] as const) {
        const next = STREETS[id][side];
        expect(STREETS[next][comesInAt(id, next)]).toBe(id);
      }
  });
});

const screens: [string, number, number, number][] = [
  ['small phone', 320, 500, 64],
  ['phone', 390, 760, 90],
  ['phone on its side', 740, 350, 10],
  ['tablet', 1280, 720, 70],
  ['tablet upright', 800, 1180, 70],
];
describe.each(screens)('on a %s', (_name, w, h, top) => {
  it.each(ids)('%s street fits, with nothing overlapping', (id) => {
    const plan = planTownStreet(id, w, h, top);
    expect(plan.width).toBeGreaterThanOrEqual(w);
    const boxes = [plan.signs.left, ...[...plan.lots.map((l) => l.box), ...(plan.fountain ? [plan.fountain] : [])].sort((a, b) => a.left - b.left), plan.signs.right];
    for (let i = 1; i < boxes.length; i++) expect(boxes[i].left).toBeGreaterThanOrEqual(boxes[i - 1].left + boxes[i - 1].width);
    for (const l of plan.lots) expect(l.box.top).toBeGreaterThanOrEqual(top);
    expect(plan.walk.bottom).toBeGreaterThan(plan.walk.top);
    expect(plan.road).toBeLessThan(h - 60);
  });
  it('knows a door, the car and the end of the street', () => {
    const plan = planTownStreet('school', w, h, top);
    const tall = plan.grownUp;
    const car = carBox(plan, 'shop')!;
    const on = (b: { left: number; top: number; width: number; height: number }) => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 + tall / 2 });
    expect(walkingTo(on(plan.lots[0].door!), tall, 'school', plan, car)).toMatchObject({ to: 'door', lot: { id: 'school' } });
    expect(walkingTo(on(car), tall, 'school', plan, car)).toEqual({ to: 'car' });
    expect(walkingTo({ x: plan.signs.right.left + plan.signs.right.width / 2, y: plan.ground }, tall, 'school', plan, car)).toEqual({ to: 'street', street: 'bakery', from: 'left' });
    expect(walkingTo({ x: plan.lots[0].box.left + plan.lots[0].box.width, y: plan.walk.bottom }, tall, 'school', plan, null)).toBeNull();
    expect(carBox(plan, 'farm')).toBeNull();
    // Carried along the pavement past the door and the sign, nobody goes anywhere.
    for (const b of [plan.lots[0].door!, plan.signs.right]) expect(walkingTo({ x: b.left + b.width / 2, y: plan.walk.bottom }, tall, 'school', plan, null)).toBeNull();
  });
  it('keeps the bunch on the pavement and apart', () => {
    const plan = planTownStreet('park', w, h, top);
    for (const x of [0, plan.width / 2, plan.width])
      for (const dir of [1, -1] as const) {
        const spots = bunch(onPavement({ x, y: plan.walk.bottom }, plan), 4, dir, plan);
        for (const s of spots) expect(onPavement(s, plan)).toEqual(s);
        const xs = spots.map((s) => s.x).sort((a, b) => a - b);
        for (let i = 1; i < xs.length; i++) expect(xs[i] - xs[i - 1]).toBeGreaterThan(plan.grownUp * 0.4);
      }
  });
});

it('takes longer to walk further, but never drags on', () => {
  expect(walkMs(100, 180)).toBeLessThan(walkMs(600, 180));
  expect(walkMs(9000, 180)).toBeLessThanOrEqual(3200);
});
