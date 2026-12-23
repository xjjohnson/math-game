import { router, Stack } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/AppText';
import { BigButton } from '@/components/BigButton';
import { BuddyRoom } from '@/components/BuddyRoom';
import { CompanyPills } from '@/components/CompanyPills';
import { HouseMap, peekRooms, RoomPill } from '@/components/HouseMap';
import { seasonOf } from '@/constants/room';
import { colors, radius, spacing } from '@/constants/theme';
import { useCompany } from '@/hooks/useCompany';
import { townSession, useTownState } from '@/services/townSession';
import { useActiveProfile } from '@/store/profiles';
import { useSettings } from '@/store/settings';
import type { Profile, Room } from '@/types';
import { kitchenAct } from '@/utils/kitchen';
import { atTheirFeet, isPal, roomBeside, spotsIn } from '@/utils/homeCompany';
import { GUEST_ME, guestsOf } from '@/utils/homeVisit';
import { BUDDY_KEY, moveInRoom, setPlaced } from '@/utils/room';

/**
 * A friend's buddy home, sent over Nearby while visiting in the community.
 * You come along, with the buddies you picked in Bring, dressed as they are at
 * home. Everyone else in the home shows too: the friend, if they are home, and
 * other visitors. You can look around and move things (and yourselves) to play,
 * but it's their home: nothing you do here is saved, on your phone or theirs.
 */
export function HomeVisitScreen() {
  const me = useActiveProfile();
  const { home, look, houses } = useTownState();
  const insets = useSafeAreaInsets();
  const [room, setRoom] = useState<Room | null>(null);
  const [area, setArea] = useState(0);
  const [line, setLine] = useState('');
  const [map, setMap] = useState(false);
  const homeTips = useSettings((s) => s.homeTips);

  // You and the buddies you brought.
  const guests = useMemo(() => (me ? guestsOf(me, look.buddies, look.chosen) : []), [me, look.buddies, look.chosen]);
  const pals = guests.length - 1;

  // The first part of the home sets everything out; rooms that come after add their things.
  const arrived = home?.snap ? home.snap.house.length - home.snap.arriving.length : 0;
  useEffect(() => {
    if (home?.status !== 'ready' || !home.snap) return;
    const snap = home.snap;
    setRoom((now) => {
      if (!now) {
        // Everyone who came along finds a free place by the door.
        const taken = [...snap.buddies.map((b) => b.spot), ...spotsIn(houses, home.of)];
        const arrivals = guests.map((g) => {
          const spot = roomBeside(g.spot, taken);
          taken.push(spot);
          return [g.id, spot] as const;
        });
        return { ...snap.room, buddies: { ...snap.room.buddies, ...Object.fromEntries(arrivals) } };
      }
      const mine = new Set(now.things.map((t) => t.key));
      return { ...now, things: [...now.things, ...snap.room.things.filter((t) => !mine.has(t.key) && home.news[t.key] !== null)] };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [home?.status, arrived]);

  useEffect(() => {
    if (home?.status === 'ready' && home.snap) {
      const came = pals === 0 ? 'You came over' : pals === 1 ? 'You and your buddy came over' : `You and ${pals} buddies came over`;
      setLine(`Welcome to ${home.name}'s home! ${came}. Move things around to play. It all goes back when you leave.`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [home?.status, home?.name]);

  // Friends see where you and your buddies are, and you see them.
  const ready = home?.status === 'ready' && !!room;
  const mine = guests.map((b) => ({ ...b, spot: room?.buddies[b.id] ?? b.spot }));
  const { pals: friends, live } = useCompany(ready ? home?.of : undefined, mine, me?.name ?? '', (home?.snap?.buddies ?? []).map((b) => ({ ...b, spot: room?.buddies[b.id] ?? b.spot })));

  // When the friend moves one of their buddies, it moves here too (over wherever you had put it).
  const theirs = useRef<Record<string, string>>({});
  useEffect(() => {
    if (!live) return;
    const moved = live.filter((b) => theirs.current[b.id] !== JSON.stringify(b.spot));
    if (!moved.length) return;
    for (const b of moved) theirs.current[b.id] = JSON.stringify(b.spot);
    setRoom((now) => (now ? { ...now, buddies: { ...now.buddies, ...Object.fromEntries(moved.map((b) => [b.id, b.spot])) } } : now));
  }, [live]);

  // The same for things: what the friend puts out, moves, cooks or puts away changes here too.
  const news = home?.news;
  const seen = useRef<Record<string, unknown>>({});
  const house = home?.snap?.house;
  useEffect(() => {
    if (!news || !ready || !me || !house) return;
    const fresh = Object.entries(news).filter(([key, t]) => seen.current[key] !== t);
    if (!fresh.length) return;
    seen.current = { ...news };
    setRoom((now) => {
      if (!now) return now;
      let next = now;
      for (const [key, t] of fresh) {
        if (t) next = { ...next, things: next.things.some((o) => o.key === key) ? next.things.map((o) => (o.key === key ? t : o)) : [...next.things, t] };
        // Put away first, so whatever stood on it lands on the floor.
        else {
          const cleared = setPlaced({ ...me, room: next, house } as Profile, key, false).room;
          next = { ...cleared, things: cleared.things.filter((o) => o.key !== key) };
        }
      }
      return next;
    });
  }, [news, ready, house, me]);

  // Leaving this screen closes the visit to the home.
  useEffect(() => () => townSession().closeHome(), []);

  const back = () => (router.canGoBack() ? router.back() : router.replace('/town'));

  if (!me || !home || home.status !== 'ready' || !home.snap || !room) {
    return (
      <View style={[styles.wait, { paddingTop: insets.top + spacing.lg }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <Text style={styles.big}>🏠</Text>
        <Text style={styles.waitText}>
          {!home
            ? 'No home to visit.'
            : home.status === 'loading'
              ? `Knocking on ${home.name}'s door…`
              : `${home.name}'s home can't be shown. Their phone may need the newest Math Game.`}
        </Text>
        <BigButton label="Back" color={colors.primary} onPress={back} />
      </View>
    );
  }

  const snap = home.snap;
  // Moves happen on a copy, through the same rules as your own home.
  const change = (move: (pretend: Profile) => Profile) =>
    setRoom((now) => (now ? move({ ...me, room: now, house: snap.house } as Profile).room : now));
  const here = Math.min(area, snap.house.length - 1);
  const buddies = [...(live ?? snap.buddies).map((b) => ({ ...b, spot: room.buddies[b.id] ?? b.spot })), ...mine, ...friends];

  return (
    <View style={styles.full}>
      <Stack.Screen options={{ headerShown: false }} />
      <BuddyRoom
        room={room}
        buddies={buddies}
        house={snap.house}
        area={here}
        arriving={new Set(snap.arriving)}
        onAreaChange={setArea}
        season={seasonOf(new Date().getMonth())}
        tidying={false}
        onPlaceThing={(key, place) => change((p) => moveInRoom(p, key, atTheirFeet(place, isPal)))}
        onPlaceBuddy={(id, place) => {
          if (!isPal(id)) change((p) => moveInRoom(p, BUDDY_KEY + id, place));
        }}
        onKitchen={(act) => change((p) => kitchenAct(p, act))}
        onTapThing={() => undefined}
        onTapBuddy={(id) => {
          if (id === GUEST_ME) return setLine(`That's you, visiting ${snap.name}! Drag yourself anywhere, even onto a seat.`);
          const b = buddies.find((x) => x.id === id);
          if (b) setLine(`${b.name} says hi! 👋`);
        }}
      />
      <View style={[styles.top, { paddingTop: insets.top + spacing.sm }]} pointerEvents="box-none">
        <View style={styles.topRow} pointerEvents="box-none">
          <Pressable onPress={back} accessibilityRole="button" accessibilityLabel="Back" style={({ pressed }) => [styles.round, pressed && { opacity: 0.7 }]}>
            <Text style={styles.roundText}>⬅️</Text>
          </Pressable>
          <RoomPill room={snap.house[here]} slot={here} count={snap.house.length} onGo={(i) => setArea(Math.max(0, Math.min(snap.house.length - 1, i)))} onOpen={() => setMap(true)} />
        </View>
        <View style={styles.tag}>
          <Text style={styles.tagText} numberOfLines={1}>🏠 {snap.name}'s home</Text>
        </View>
        <CompanyPills pals={friends} onGo={(slot) => setArea(Math.min(snap.house.length - 1, slot))} />
        {line && homeTips ? (
          <Pressable onPress={() => setLine('')} style={styles.bubble} accessibilityRole="button" accessibilityLabel={line}>
            <Text style={styles.bubbleText}>{line}</Text>
          </Pressable>
        ) : null}
      </View>
      {map ? (
        <HouseMap
          house={snap.house}
          paint={room.paint}
          peeks={peekRooms(snap.house, room, buddies)}
          current={here}
          onClose={() => setMap(false)}
          onPick={(slot) => {
            setMap(false);
            setArea(slot);
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1, backgroundColor: colors.background },
  wait: { flex: 1, alignItems: 'center', gap: spacing.md, padding: spacing.lg, backgroundColor: colors.background },
  big: { fontSize: 72 },
  waitText: { fontSize: 20, fontWeight: '800', color: colors.text, textAlign: 'center' },
  top: { position: 'absolute', left: 0, right: 0, top: 0, paddingHorizontal: spacing.sm, gap: spacing.sm },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  rooms: { gap: 6, paddingRight: spacing.sm },
  round: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.border },
  roundOn: { borderColor: colors.primary, borderWidth: 3 },
  roundText: { fontSize: 22 },
  tag: { alignSelf: 'center', backgroundColor: 'rgba(255,255,255,0.92)', paddingHorizontal: 14, paddingVertical: 4, borderRadius: radius.lg },
  tagText: { fontSize: 18, fontWeight: '900', color: colors.text },
  bubble: { alignSelf: 'center', maxWidth: 360, backgroundColor: '#FFFDE7', padding: spacing.sm, borderRadius: radius.lg, borderWidth: 2, borderColor: colors.border },
  bubbleText: { fontSize: 16, fontWeight: '700', color: colors.text, textAlign: 'center' },
});
