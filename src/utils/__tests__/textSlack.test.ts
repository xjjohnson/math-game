import { textSlack } from '@/utils/textSlack';

describe('room at the end of a text', () => {
  it('leaves digits and single emoji alone', () => {
    expect(textSlack('7')).toBe('');
    expect(textSlack(12)).toBe('');
    expect(textSlack('🚪')).toBe('');
    expect(textSlack(undefined)).toBe('');
  });

  it('gives a button label room, and longer ones more', () => {
    expect(textSlack('🚗 My car')).toBe('  ');
    expect(textSlack(['🚶 Get out', ' · Library']).length).toBe(3);
    expect(textSlack('word '.repeat(80)).length).toBe(4);
  });
});
