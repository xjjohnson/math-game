import { unzoom } from '@/utils/unzoom';

const phone = { width: 360, height: 740 };

describe('finding a view while its screen zooms in', () => {
  it('undoes the zoom around the middle of the screen', () => {
    // A full-screen home, measured at 92% size.
    const seen = { x: 14.4, y: 29.6, w: 331.2, h: 680.8 };
    const at = unzoom(seen, 360, phone);
    expect(at.x).toBeCloseTo(0);
    expect(at.y).toBeCloseTo(0);
    expect(at.h).toBeCloseTo(740);
    // A small button near the bottom right corner.
    const button = unzoom({ x: 180 + (188 - 180) * 0.92, y: 370 + (660 - 370) * 0.92, w: 72 * 0.92, h: 72 * 0.92 }, 72, phone);
    expect(button).toEqual({ x: expect.closeTo(188), y: expect.closeTo(660), w: expect.closeTo(72), h: expect.closeTo(72) });
  });

  it('leaves a still screen alone, or one it has no size for', () => {
    const still = { x: 0, y: 24, w: 360, h: 700 };
    expect(unzoom(still, 360, phone)).toBe(still);
    expect(unzoom(still, 0, phone)).toBe(still);
  });
});
