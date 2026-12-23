import { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/AppText';
import { Figure } from '@/components/Figure';
import { GroundShadow } from '@/components/GroundShadow';
import { Glide, Lively } from '@/components/Motion';
import { NameTag } from '@/components/NameTag';
import { INK } from '@/constants/artStyle';
import { colors } from '@/constants/theme';
import type { FigureLook } from '@/utils/figures';

interface Props {
  id: string;
  name: string;
  figure: FigureLook;
  size: number;
  /** Where the feet are. */
  x: number;
  y: number;
  held: boolean;
  hops?: number;
  gift?: string | null;
  says?: string;
  /** Takes this many times as long to walk somewhere. */
  slow?: number;
  /** Nearer people get a higher one, instead of being drawn later: moving a view under a finger can lose the touch. */
  z?: number;
  /** A friend's name, over their head. Friends can't be dragged from here. */
  tag?: string;
  friend?: boolean;
}

/** Someone out on a street, at home or in town. Drawn again only when they change themselves, so carrying one stays smooth. */
export const StreetPerson = memo(function StreetPerson({ id, name, figure, size, x, y, held, hops, gift, says, slow = 2.2, z, tag, friend }: Props) {
  const body = useMemo(() => <Figure figure={figure} size={size} wave={hops} happy={held} gift={gift} />, [figure, size, hops, held, gift]);
  return (
    <Glide
      left={x - size / 2}
      top={y - size}
      instant={held}
      slow={slow}
      dangle
      land
      grow={held ? 1.08 : 1}
      accessibilityLabel={friend ? name : `${name}. Drag to move`}
      style={[{ width: size, height: size, zIndex: z }, held && styles.raised]}
    >
      <GroundShadow width={size * 0.42} hidden={held} style={{ left: size * 0.29, bottom: -size * 0.035 }} />
      <Lively height={size} seed={id} breathe={!held} bounce={hops} bounceKind="hop">
        {body}
      </Lively>
      {tag ? <NameTag name={tag} size={size} /> : null}
      {says ? (
        <View pointerEvents="none" style={[styles.bubbleSpot, { left: size / 2 - 110, bottom: size + 4 }]}>
          <Text style={styles.bubble}>{says}</Text>
        </View>
      ) : null}
    </Glide>
  );
});

const styles = StyleSheet.create({
  raised: { zIndex: 9000 },
  bubbleSpot: { position: 'absolute', width: 220, alignItems: 'center' },
  bubble: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: INK,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
    textAlign: 'center',
    overflow: 'hidden',
  },
});
