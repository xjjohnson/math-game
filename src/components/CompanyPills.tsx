import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/AppText';
import type { HomeBuddy } from '@/components/BuddyRoom';
import { Sticker } from '@/components/Sticker';
import { INK } from '@/constants/artStyle';
import { playSound } from '@/utils/soundEffects';

/** The other players in this home. A house has many rooms, so tapping one goes to the room they are in. */
export function CompanyPills({ pals, onGo }: { pals: HomeBuddy[]; onGo: (room: number) => void }) {
  const players = pals.filter((p) => p.tag);
  if (!players.length) return null;
  return (
    <View style={styles.row} pointerEvents="box-none">
      {players.map((p) => (
        <Pressable
          key={p.id}
          onPress={() => {
            playSound('pop');
            onGo(Math.max(0, Math.floor(p.spot.x)));
          }}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel={`${p.tag} is here. Go to them`}
          style={({ pressed }) => [styles.pill, pressed && { opacity: 0.7 }]}
        >
          <Sticker value={p.emoji} size={24} />
          <Text numberOfLines={1} style={styles.name}>{p.tag}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, maxWidth: 180, paddingHorizontal: 12, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.94)', borderWidth: 2, borderColor: '#7BC67E' },
  name: { fontSize: 16, fontWeight: '800', color: INK, flexShrink: 1 },
});
