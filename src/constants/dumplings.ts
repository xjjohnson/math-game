import type { RoomItem } from '@/constants/room';

/** Squishy dumpling toys in the Toys shelf: tap one and it squashes flat, then jiggles back. */
export interface DumplingLook {
  id: string;
  name: string;
  price: number;
  /** Main dough color and the colour of the pleats and blush. */
  dough: string;
  rim: string;
  /** Glitter sparkle on top (the gold one). */
  gold?: boolean;
}

export const DUMPLINGS: DumplingLook[] = [
  { id: 'dumplingPlain', name: 'Squishy dumpling', price: 100, dough: '#FFF6E6', rim: '#F0D9B5' },
  { id: 'dumplingPink', name: 'Pink dumpling', price: 200, dough: '#FFC6DB', rim: '#F59AB9' },
  { id: 'dumplingMint', name: 'Mint dumpling', price: 350, dough: '#BDEBCF', rim: '#8FD3AB' },
  { id: 'dumplingLilac', name: 'Taro dumpling', price: 500, dough: '#D9C4F2', rim: '#B79AE0' },
  { id: 'dumplingGold', name: 'Gold dumpling', price: 2000, dough: '#FFD23F', rim: '#E0A312', gold: true },
];

export const findDumpling = (id: string): DumplingLook | undefined => DUMPLINGS.find((d) => d.id === id);

export const DUMPLING_ITEMS: RoomItem[] = DUMPLINGS.map((d) => ({
  id: d.id,
  name: d.name,
  emoji: '🥟',
  price: d.price,
  size: d.gold ? 0.13 : 0.11,
  group: 'toys',
  squishy: true,
  fx: d.gold ? '✨' : '💖',
  says: d.gold ? 'squishes the shiny gold dumpling' : 'squishes the dumpling. Squish, squish',
}));
