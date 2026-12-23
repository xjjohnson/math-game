import { router, useFocusEffect } from 'expo-router';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/AppText';
import { Axolotl } from '@/components/Axolotl';
import { BigButton } from '@/components/BigButton';
import { pillFace } from '@/components/Chrome';
import { Figure, figureTall } from '@/components/Figure';
import { GroundShadow } from '@/components/GroundShadow';
import { Glide, Lively } from '@/components/Motion';
import { ParcelBox } from '@/components/Parcel';
import { Hills, House, SideCar, SignPost } from '@/components/streetDrawings';
import { TabBar } from '@/components/TabBar';
import { Drawing } from '@/components/TownThing';
import { SCENERY } from '@/components/townDrawings';
import { UpdateBanner } from '@/components/UpdateBanner';
import { INK, SOFT } from '@/constants/artStyle';
import { CAR_PAINTS } from '@/constants/cars';
import { itemsIn } from '@/constants/shop';
import { voiceOf, voiceSound } from '@/constants/sounds';
import { colors, radius, spacing } from '@/constants/theme';
import { useMotion } from '@/hooks/useAccessibility';
import { useHomeDay } from '@/hooks/useHomeDay';
import { useMultiDrag } from '@/hooks/useMultiDrag';
import { useProfilesLoad } from '@/store/profiles';
import { colorOf, hasCrown } from '@/utils/axolotl';
import { buddyGift } from '@/utils/buddy';
import { figureFor, type FigureLook } from '@/utils/figures';
import { garageOf } from '@/utils/garage';
import { parcelsWaiting } from '@/utils/parcels';
import { playSound } from '@/utils/soundEffects';
import { goingTo, onStreet, planStreet, streetBuddies, type StreetPlan } from '@/utils/streetHome';

/** The player's own figure on the street; buddies go by their shop item id. */
const ME = 'me';
/** How long the zoom to the door, or the car driving off, takes before the next place opens. */
const LEAVE_MS = 340;
/** Left alone, someone takes a few steps this often. One at a time, so an older tablet keeps up. */
const STROLL_MS = 5000;
/** How long the greeting stays over the player's head. */
const SAY_MS = 9000;

interface Outside {
  id: string;
  name: string;
  figure: FigureLook;
  tall: number;
}

/**
 * The first screen: the street outside your house. Your buddies are out here with you; go in at
 * the door to play at home, or off in the car to town. Play and the daily challenge sit along
 * the bottom, always one tap away.
 */
export function StreetHome() {
  const { profile, days, daily, dailyDone, tricky, greeting, lolo, startTricky } = useHomeDay();
  const load = useProfilesLoad();
  const insets = useSafeAreaInsets();
  const { animate } = useMotion();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [buttons, setButtons] = useState(0);
  const [spots, setSpots] = useState<Record<string, { x: number; y: number }>>({});
  const [hops, setHops] = useState<Record<string, number>>({});
  const [talking, setTalking] = useState(1);
  const [leaving, setLeaving] = useState<'home' | 'town' | null>(null);
  const [here, setHere] = useState(true);
  const scroller = useRef<ScrollViewInstance>(null);
  const zoom = useSharedValue(0);
  const drive = useSharedValue(0);

  const { w, h } = size;
  const tablet = Math.min(w, h) >= 560;
  const wide = w >= 760 && w > h;
  // A phone on its side: slimmer buttons, and no greeting over the little house.
  const short = h > 0 && h < 420;
  const main = [styles.half, short && styles.slim];

  // Coming back from the house, everything is as it was; while away, nobody strolls about.
  useFocusEffect(
    useCallback(() => {
      setHere(true);
      setLeaving(null);
      zoom.value = 0;
      drive.value = 0;
      return () => setHere(false);
    }, [zoom, drive]),
  );

  const cast = useMemo((): Outside[] => {
    if (!profile || !w) return [];
    const me = figureFor(profile.avatar, profile);
    const buddies = streetBuddies(profile, tablet).flatMap((id): Outside[] => {
      const item = itemsIn('companion').find((i) => i.id === id);
      if (item?.category !== 'companion') return [];
      const figure = figureFor(item.companion.emoji, profile);
      return [{ id, name: item.name, figure, tall: figureTall(figure) }];
    });
    return [{ id: ME, name: profile.name, figure: me, tall: figureTall(me) }, ...buddies];
  }, [profile, w, tablet]);
  const plan = useMemo(() => planStreet(w, h, buttons, cast.length), [w, h, buttons, cast.length]);
  const spotOf = (id: string, i: number) => onStreet(spots[id] ?? plan.spots[i], plan);

  useEffect(() => {
    if (!talking) return;
    const timer = setTimeout(() => setTalking(0), SAY_MS);
    return () => clearTimeout(timer);
  }, [talking]);

  const go = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (go.current && clearTimeout(go.current)), []);
  /** In at the door (it swings open and comes closer), or off down the road in the car. */
  const leave = (where: 'home' | 'town') => {
    if (leaving) return;
    playSound(where === 'home' ? 'doorOpen' : 'vroom');
    const open = () => (where === 'home' ? router.push('/buddy') : router.replace('/town'));
    if (!animate) return open();
    setLeaving(where);
    const by = where === 'home' ? zoom : drive;
    by.value = withTiming(1, { duration: LEAVE_MS, easing: Easing.in(Easing.quad) });
    go.current = setTimeout(open, LEAVE_MS);
  };

  const people = cast.map((c, i) => ({ ...c, spot: spotOf(c.id, i), size: Math.round(plan.grownUp * c.tall) })).sort((a, b) => a.spot.y - b.spot.y);
  const touch = useMultiDrag({
    items: people.map(({ id, spot, size: s }) => {
      const box = Math.max(56, s * 0.8);
      return { id, left: spot.x - box / 2, top: spot.y - s, width: box, height: s + 8, spot };
    }),
    roomW: plan.width,
    viewW: w,
    scroller,
    onLetGo: (id, moved, spot) => {
      const who = cast.find((c) => c.id === id);
      if (!who) return;
      if (!moved) {
        playSound(voiceSound(voiceOf(who.figure.kind === 'person' ? who.figure.look : undefined), 'Giggle'));
        setHops((all) => ({ ...all, [id]: (all[id] ?? 0) + 1 }));
        if (id === ME) setTalking((n) => n + 1);
        return;
      }
      setSpots((all) => ({ ...all, [id]: onStreet(spot, plan) }));
      const where = goingTo(spot, plan.grownUp * who.tall, plan);
      if (where) leave(where);
    },
  });

  // A few steps now and then, one of them at a time, and never while a finger is on the street.
  const stroll = useRef<() => void>(() => {});
  stroll.current = () => {
    if (touch.holding || leaving || cast.length === 0) return;
    const i = Math.floor(Math.random() * cast.length);
    const from = spotOf(cast[i].id, i);
    const step = plan.grownUp * (0.35 + Math.random() * 0.45) * (Math.random() < 0.5 ? -1 : 1);
    const y = plan.walk.top + Math.random() * (plan.walk.bottom - plan.walk.top);
    setSpots((all) => ({ ...all, [cast[i].id]: onStreet({ x: from.x + step, y }, plan) }));
  };
  useEffect(() => {
    if (!animate || !here) return;
    const timer = setInterval(() => stroll.current(), STROLL_MS);
    return () => clearInterval(timer);
  }, [animate, here]);

  const doorX = plan.door.left + plan.door.width / 2;
  const doorY = plan.door.top + plan.door.height * 0.7;
  const zoomLook = useAnimatedStyle(() => ({ transform: [{ scale: 1 + zoom.value * 1.6 }], opacity: 1 - zoom.value * 0.35 }));
  const driveLook = useAnimatedStyle(() => ({ transform: [{ translateX: drive.value * 420 }] }));

  if (!profile) return null;
  const parcels = parcelsWaiting(profile);
  const { house, door, car, grownUp } = plan;
  const sign = grownUp * 0.95;
  const parcel = grownUp * 0.34;

  return (
    <View style={styles.safe}>
      <View
        ref={touch.frameRef as never}
        style={styles.fill}
        onLayout={(e) => {
          setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });
          touch.measure(e);
        }}
      >
        {w && buttons ? (
          <ScrollView ref={scroller} horizontal bounces={false} scrollEnabled={!touch.holding} onScroll={touch.onScroll} scrollEventThrottle={16} showsHorizontalScrollIndicator={false} style={StyleSheet.absoluteFill}>
            <Animated.View style={[{ width: plan.width, height: h, transformOrigin: [doorX, doorY, 0] }, zoomLook]}>
              <Backdrop plan={plan} height={h} sky={insets.top} open={leaving === 'home'} />

              <Pressable
                onPress={() => leave('home')}
                accessibilityRole="button"
                accessibilityLabel="Go inside your house"
                hitSlop={8}
                style={({ pressed }) => [styles.spot, { left: door.left, top: door.top, width: door.width, height: door.height }, pressed && styles.pressedDoor]}
              />
              {parcels ? (
                <Pressable
                  onPress={() => leave('home')}
                  accessibilityRole="button"
                  accessibilityLabel={parcels === 1 ? 'A parcel is waiting' : `${parcels} parcels are waiting`}
                  hitSlop={10}
                  style={[styles.spot, { left: door.left - parcel - 8, top: house.top + house.height - parcel + 4 }]}
                >
                  <Lively height={parcel} seed="parcel" breathe>
                    <ParcelBox size={parcel} />
                  </Lively>
                </Pressable>
              ) : null}
              <Pressable
                onPress={() => leave('town')}
                accessibilityRole="button"
                accessibilityLabel="Go to town"
                style={[styles.spot, { left: car.left - sign * 0.62, top: car.top + car.height - sign - 22, width: car.width + sign * 0.62, height: sign + 22 }]}
              >
                <View style={styles.spot}>
                  <SignPost size={sign} />
                  <Text style={[styles.signText, { left: 0, top: sign * 0.17, width: sign * 0.84, fontSize: sign * 0.2, lineHeight: sign * 0.24 }]}>Town</Text>
                </View>
                <Animated.View style={[styles.spot, { left: sign * 0.62, bottom: 0 }, driveLook]}>
                  <SideCar width={car.width} height={car.height} paint={CAR_PAINTS[garageOf(profile).paint] ?? CAR_PAINTS[0]} />
                </Animated.View>
              </Pressable>

              <View style={StyleSheet.absoluteFill} pointerEvents="box-none" {...touch.handlers}>
                {people.map(({ id, name, figure, spot, size: s }) => {
                  const held = touch.dragAt[id];
                  const at = held ?? spot;
                  return (
                    <Neighbor
                      key={id}
                      id={id}
                      name={name}
                      figure={figure}
                      size={s}
                      x={at.x}
                      y={at.y}
                      held={!!held}
                      hops={hops[id]}
                      gift={id === profile.equipped.companion ? buddyGift(profile) : undefined}
                      says={id === ME && talking && !held && !short ? greeting : undefined}
                    />
                  );
                })}
              </View>
            </Animated.View>
          </ScrollView>
        ) : null}

        <View style={[styles.top, { top: insets.top + spacing.sm }]} pointerEvents="box-none">
          <View style={styles.pills} pointerEvents="none">
            <Text style={styles.pill} accessibilityLabel={`${profile.coins} coins`}>🪙 {profile.coins}</Text>
            <Text style={styles.pill} accessibilityLabel={`${days} day streak`}>🔥 {days}</Text>
            <Text style={styles.pill} accessibilityLabel={`${profile.stars} stars`}>⭐ {profile.stars}</Text>
          </View>
          {lolo ? (
            <View style={styles.lolo} accessible accessibilityLabel={lolo.clue} pointerEvents="none">
              <Axolotl size={30} pose={lolo.found ? 'whole' : 'peek'} mood={lolo.found ? 'happy' : 'smile'} color={colorOf(profile)} crown={hasCrown(profile)} alive={!lolo.found} />
              <Text style={styles.loloText}>
                {lolo.found ? `✓ ${lolo.clue}` : lolo.clue}
                {lolo.best > 0 ? ` Best run: ${lolo.best}` : ''}
              </Text>
            </View>
          ) : null}
          <View style={styles.news}>
            <UpdateBanner />
            {load === 'failed' ? (
              <View style={styles.warn} accessibilityLiveRegion="polite">
                <Text style={styles.warnText}>⚠️ Your saved players didn't open. Ask a grown-up to look in the Parent area.</Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.bottom} pointerEvents="box-none" onLayout={(e) => setButtons(e.nativeEvent.layout.height)}>
          <View style={[styles.buttons, wide && styles.buttonsWide]} pointerEvents="box-none">
            <View style={[styles.row, wide && styles.mainWide]}>
              <BigButton small={short} label="▶ Play" color={colors.correct} style={main} onPress={() => router.push('/mode')} />
              {daily ? (
                <BigButton small={!wide || short} label={dailyDone ? '✓ Daily done' : `⚡ Daily: ${daily.label}`} color={colors.primary} outline={dailyDone} style={main} accessibilityHint={daily.hint} onPress={daily.start} />
              ) : null}
            </View>
            <View style={[styles.row, wide && styles.moreWide]}>
              <SmallButton label="👥 Friends" onPress={() => router.push('/multiplayer')} />
              <SmallButton label="📚 Learn" hint="Step-by-step ways to work out answers, like counting on, carrying and long division." onPress={() => router.push('/learn')} />
              {tricky > 0 ? <SmallButton label={`🎯 Tricky (${tricky})`} hint="Ten easy-going questions on facts you missed lately. Get one right twice to clear it." onPress={startTricky} /> : null}
            </View>
          </View>
        </View>
      </View>
      <TabBar active="home" />
    </View>
  );
}

interface NeighborProps {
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
}

/** Someone outside the house. Drawn again only when they change themselves, so carrying one stays smooth. */
const Neighbor = memo(function Neighbor({ id, name, figure, size, x, y, held, hops, gift, says }: NeighborProps) {
  const body = useMemo(() => <Figure figure={figure} size={size} wave={hops} happy={held} gift={gift} />, [figure, size, hops, held, gift]);
  return (
    <Glide
      left={x - size / 2}
      top={y - size}
      instant={held}
      slow={2.2}
      dangle
      land
      grow={held ? 1.08 : 1}
      accessibilityLabel={id === ME ? `${name}, you. Drag to move` : `${name}. Drag to move`}
      style={[{ width: size, height: size }, held && styles.raised]}
    >
      <GroundShadow width={size * 0.42} hidden={held} style={{ left: size * 0.29, bottom: -size * 0.035 }} />
      <Lively height={size} seed={id} breathe={!held} bounce={hops} bounceKind="hop">
        {body}
      </Lively>
      {says ? (
        <View pointerEvents="none" style={[styles.bubbleSpot, { left: size / 2 - 110, bottom: size + 4 }]}>
          <Text style={styles.bubble}>{says}</Text>
        </View>
      ) : null}
    </Glide>
  );
});

/** Sky, hills, house and road: everything that stays put. */
const Backdrop = memo(function Backdrop({ plan, height, sky, open }: { plan: StreetPlan; height: number; sky: number; open: boolean }) {
  const { house, door, grownUp } = plan;
  const tree = grownUp * 1.35;
  return (
    <View pointerEvents="none" style={[styles.spot, { left: 0, top: 0, width: plan.width, height }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.spot, { left: plan.width - 100, top: sky + 64 }]}>
        <Drawing draw={SCENERY.sun} size={64} />
      </View>
      <View style={[styles.spot, { left: house.left + house.width * 1.12, top: plan.horizon * 0.3 }]}>
        <Drawing draw={SCENERY.cloud} size={grownUp * 0.6} />
      </View>
      <View style={[styles.spot, { top: plan.horizon - grownUp * 0.75 }]}>
        <Hills width={plan.width} height={grownUp * 0.85} />
      </View>
      <View style={[styles.lawn, { top: plan.horizon, height: plan.road - plan.horizon }]} />
      <View style={[styles.spot, { left: house.left + house.width - tree * 0.1, top: plan.horizon + 14 - tree }]}>
        <Drawing draw={SCENERY.tree} size={tree} />
      </View>
      <View style={[styles.path, { left: door.left - 6, width: door.width + 12, top: house.top + house.height - 2, height: plan.road - house.top - house.height + 4 }]} />
      <View style={[styles.kerb, { top: plan.road }]} />
      <View style={[styles.road, { top: plan.road + 10 }]} />
      <View style={[styles.spot, { left: house.left, top: house.top }]}>
        <House width={house.width} height={house.height} open={open} />
      </View>
    </View>
  );
});

function SmallButton({ label, hint, onPress }: { label: string; hint?: string; onPress: () => void }) {
  return <BigButton small outline label={label} accessibilityHint={hint} color={colors.primary} style={styles.small} onPress={onPress} />;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#BFE6FF' },
  fill: { flex: 1, overflow: 'hidden' },
  spot: { position: 'absolute' },
  raised: { zIndex: 50 },
  pressedDoor: { backgroundColor: 'rgba(255,255,255,0.3)' },
  lawn: { position: 'absolute', left: 0, right: 0, backgroundColor: '#8FCF7C' },
  path: { position: 'absolute', backgroundColor: SOFT.sand, borderLeftWidth: 3, borderRightWidth: 3, borderColor: '#D8C08F' },
  kerb: { position: 'absolute', left: 0, right: 0, height: 12, backgroundColor: SOFT.stone, borderTopWidth: 3, borderColor: INK },
  road: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: '#8B8F98' },
  signText: { position: 'absolute', textAlign: 'center', fontWeight: '900', color: INK },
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
  top: { position: 'absolute', left: spacing.sm, right: spacing.sm, alignItems: 'center', gap: spacing.sm },
  pills: { flexDirection: 'row', justifyContent: 'space-between', alignSelf: 'stretch' },
  pill: { ...pillFace, fontSize: 18, fontWeight: '900', color: colors.text, paddingHorizontal: 12, paddingVertical: 4, borderRadius: radius.lg, overflow: 'hidden' },
  lolo: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.sm, paddingVertical: 2, backgroundColor: 'rgba(255, 253, 248, 0.92)', borderRadius: 16, maxWidth: '100%' },
  loloText: { fontSize: 14, fontWeight: '800', color: colors.text, flexShrink: 1 },
  news: { width: '100%', maxWidth: 520, gap: spacing.sm },
  warn: { padding: spacing.md, backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 3, borderColor: colors.primary },
  warnText: { fontSize: 16, fontWeight: '800', color: colors.text },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: spacing.sm, alignItems: 'center' },
  buttons: { width: '100%', maxWidth: 640, gap: spacing.sm },
  buttonsWide: { maxWidth: 1180, flexDirection: 'row' },
  row: { flexDirection: 'row', gap: spacing.sm },
  mainWide: { flex: 1.2 },
  moreWide: { flex: 1 },
  half: { flex: 1, paddingHorizontal: spacing.sm },
  slim: { minHeight: 48, paddingVertical: 6 },
  small: { flex: 1, minHeight: 48, paddingVertical: 6, paddingHorizontal: 4 },
});
