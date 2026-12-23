import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/AppText';
import { INK } from '@/constants/artStyle';

/** A friend's name over their head, so everyone knows who is who. */
export function NameTag({ name, size }: { name: string; size: number }) {
  return (
    <View pointerEvents="none" style={[styles.spot, { left: size / 2 - 80, top: -22 }]}>
      <Text numberOfLines={1} allowFontScaling={false} style={styles.name}>
        {name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  spot: { position: 'absolute', width: 160, alignItems: 'center' },
  name: { fontSize: 14, fontWeight: '800', color: INK, backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 9, paddingHorizontal: 8, paddingVertical: 1, overflow: 'hidden' },
});
