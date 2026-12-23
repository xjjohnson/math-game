import { BlanketFort } from '@/components/BlanketFort';
import { DrawnItem, hasDrawing } from '@/components/DrawnItem';
import { FoodItem, isKitchenThing } from '@/components/FoodItem';
import { Furniture } from '@/components/Furniture';
import { PrintedToy, Printer3D } from '@/components/Printer3D';
import { Sticker } from '@/components/Sticker';
import { TownThing } from '@/components/TownThing';
import { isFort, parseFortId } from '@/constants/fort';
import { parsePrintId, PRINTER_ITEM } from '@/constants/printer';
import type { RoomItem } from '@/constants/room';
import { townEmoji } from '@/constants/townItems';
import type { RoomThing } from '@/types';

/** A room thing drawn small, for lists, the backpack and carrying round town. With `thing`, food shows its bites. */
export function ItemPicture({ item, size = 40, thing }: { item: RoomItem; size?: number; thing?: RoomThing }) {
  if (item.id === PRINTER_ITEM) return <Printer3D width={size} height={size * 1.1} job={null} />;
  if (isFort(item.id)) return <BlanketFort width={size * 1.2} height={size * 0.85} blanket={parseFortId(item.id)?.id ?? 'stars'} />;
  const print = parsePrintId(item.id);
  if (print) return <PrintedToy toy={print.toy.id} filament={print.filament.id} width={size} height={size} />;
  const fromTown = townEmoji(item.id);
  if (fromTown) return <TownThing value={fromTown} size={size} />;
  if (thing && isKitchenThing(item.id)) return <FoodItem thing={thing} width={size} height={size} />;
  if (hasDrawing(item.id)) return <DrawnItem id={item.id} width={size} height={size} />;
  if (!item.draw) return <Sticker value={item.emoji} size={size * 0.8} />;
  const height = size * 0.75;
  const width = Math.min(size * 1.3, height * (item.wide ?? 1));
  return <Furniture shape={item.draw} width={width} height={Math.min(height, width / (item.wide ?? 1))} />;
}
