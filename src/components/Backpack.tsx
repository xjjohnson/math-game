import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Text } from '@/components/AppText';
import { panelFace, roundFace } from '@/components/Chrome';
import { DrawnItem } from '@/components/DrawnItem';
import { ItemPicture } from '@/components/ItemPicture';
import { Lively } from '@/components/Motion';
import { PopIn } from '@/components/PopIn';
import { findRoomItem } from '@/constants/room';
import { INK } from '@/constants/artStyle';
import { colors, radius, spacing } from '@/constants/theme';
import type { useDropBox } from '@/hooks/useDropBox';
import type { RoomThing } from '@/types';
import { BAG_SIZE } from '@/utils/backpack';
import { playSound } from '@/utils/soundEffects';

interface Props {
  things: RoomThing[];
  /** Where things dropped on the bag are noticed. */
  drop: ReturnType<typeof useDropBox>;
  onTakeOut: (key: string) => void;
  /** Something is being carried, so the bag opens wide. */
  ready?: boolean;
  /** Change `n` when something went in, or was turned away. */
  news?: { n: number; ok: boolean };
  /** On a round white button, where it would look like one more thing on the floor. */
  round?: boolean;
  style?: StyleProp<ViewStyle>;
}

const SIZE = 72;

/** The backpack that goes between home and town. Drop small things on it; tap it to take them out again. */
export function Backpack({ things, drop, onTakeOut, ready = false, news, round = false, style }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <View style={[styles.wrap, style]} pointerEvents="box-none">
      {open ? (
        <PopIn style={styles.tray}>
          {things.length ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
              {things.map((t) => {
                const item = findRoomItem(t.itemId);
                if (!item) return null;
                return (
                  <Pressable
                    key={t.key}
                    onPress={() => {
                      playSound('pop');
                      if (things.length === 1) setOpen(false);
                      onTakeOut(t.key);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`Take out the ${item.name.toLowerCase()}${t.borrowed ? ', borrowed from town' : ''}`}
                    style={({ pressed }) => [styles.thing, pressed && styles.pressed]}
                  >
                    <ItemPicture item={item} thing={t} size={44} />
                    {/* Borrowed for the day: it goes back to town tonight. */}
                    {t.borrowed ? <Text style={styles.borrowed}>🌙</Text> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : (
            <Text style={styles.empty}>Drag small things onto the backpack.</Text>
          )}
        </PopIn>
      ) : null}
      <View ref={drop.ref} onLayout={drop.onLayout} collapsable={false}>
        <Pressable
          onPress={() => {
            playSound('zip');
            setOpen((o) => !o);
          }}
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          accessibilityLabel={`Backpack, ${things.length} of ${BAG_SIZE} things`}
          style={({ pressed }) => [styles.bag, round && styles.round, ready && styles.ready, pressed && styles.pressed]}
        >
          <Lively height={SIZE} bounce={news?.n} bounceKind={news?.ok === false ? 'shake' : 'pop'}>
            <DrawnItem id="backpack" width={SIZE} height={SIZE} />
          </Lively>
          {things.length ? (
            <View style={styles.count}>
              <Text style={styles.countText}>{things.length}</Text>
            </View>
          ) : null}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'flex-end', gap: spacing.sm },
  bag: { width: SIZE, height: SIZE },
  round: { ...roundFace, borderRadius: SIZE, width: SIZE + 14, height: SIZE + 14, padding: 4 },
  ready: { transform: [{ scale: 1.2 }] },
  pressed: { transform: [{ scale: 0.92 }] },
  count: {
    position: 'absolute',
    right: -4,
    top: -2,
    minWidth: 26,
    height: 26,
    paddingHorizontal: 4,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: INK,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: { fontSize: 15, fontWeight: '900', color: colors.text },
  tray: { ...panelFace, borderRadius: radius.lg, padding: spacing.sm, maxWidth: 340 },
  row: { gap: spacing.sm },
  thing: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  borrowed: { position: 'absolute', right: 0, top: 0, fontSize: 14 },
  empty: { fontSize: 16, fontWeight: '700', color: colors.text, padding: spacing.xs },
});
