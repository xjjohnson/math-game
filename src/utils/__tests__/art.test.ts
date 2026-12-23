import { hasDrawing } from '@/components/DrawnItem';
import { hasHead } from '@/components/buddyHeads';
import { TOWN_DRAWINGS } from '@/components/townDrawings';
import { FORT_ITEM } from '@/constants/fort';
import { PRINTER_ITEM } from '@/constants/printer';
import { PICTURE_ITEM, ROOM_ITEMS } from '@/constants/room';
import { itemsIn } from '@/constants/shop';
import { buddyTall, TALL, townScale } from '@/constants/sizes';
import { AVATARS } from '@/constants/theme';
import { PLACE_PROPS } from '@/utils/multiplayer/placeProps';

describe('one art style', () => {
  it('has a drawing for everything a home can hold', () => {
    const emoji = ROOM_ITEMS.filter(
      (i) => !hasDrawing(i.id) && !i.draw && !i.lamp && !i.candle && !i.emoji.startsWith('@') && ![PRINTER_ITEM, PICTURE_ITEM, FORT_ITEM].includes(i.id),
    );
    expect(emoji.map((i) => i.id)).toEqual([]);
  });

  it('has a drawing for everything in the town buildings', () => {
    const shown = Object.values(PLACE_PROPS).flatMap((props) => props.flatMap((p) => [p.emoji, p.bakeTo]));
    const missing = [...new Set(shown)].filter((e) => e && typeof TOWN_DRAWINGS[e] !== 'function');
    expect(missing).toEqual([]);
    expect(Object.keys(TOWN_DRAWINGS).filter((e) => typeof TOWN_DRAWINGS[e] !== 'function')).toEqual([]);
  });

  it('draws the head of every animal buddy and avatar', () => {
    const animals = itemsIn('companion').flatMap((i) => (i.category === 'companion' && !i.companion.emoji.startsWith('@') ? [i.companion.emoji] : []));
    expect(animals.length).toBeGreaterThan(5);
    expect([...animals, ...AVATARS].filter((e) => !hasHead(e) && !e.startsWith('@'))).toEqual([]);
  });

  it('keeps one size chart, with big animals bigger than small ones', () => {
    expect(TALL['🐎']).toBeGreaterThan(buddyTall('🦊'));
    expect(buddyTall('🦊')).toBeGreaterThan(TALL['🐔']);
    expect(townScale('🐎')).toBeGreaterThan(townScale('🐖'));
    for (const i of itemsIn('companion')) if (i.category === 'companion') expect(buddyTall(i.companion.emoji)).toBeGreaterThanOrEqual(0.6);
  });
});
