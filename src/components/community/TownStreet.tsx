import { router, useFocusEffect } from 'expo-router';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type GestureResponderEvent, type ScrollViewInstance } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Text } from '@/components/AppText';
import { pillFace } from '@/components/Chrome';
import { Fountain, SIGN_H, SIGNS, StreetFront, StreetLamp } from '@/components/community/streetFronts';
import { figureTall } from '@/components/Figure';
import { glideMs } from '@/components/Motion';
import { Hills, SideCar, SignPost } from '@/components/streetDrawings';
import { StreetPerson } from '@/components/StreetPerson';
import { Drawing } from '@/components/TownThing';
import { SCENERY } from '@/components/townDrawings';
import { INK, SOFT } from '@/constants/artStyle';
import { findCar } from '@/constants/cars';
import { SHOP_ITEMS } from '@/constants/shop';
import { voiceOf, voiceSound } from '@/constants/sounds';
import { useMotion } from '@/hooks/useAccessibility';
import { useMultiDrag } from '@/hooks/useMultiDrag';
import { useTownState } from '@/services/townSession';
import { useActiveProfile } from '@/store/profiles';
import { figureFor, type FigureLook } from '@/utils/figures';
import { garageOf } from '@/utils/garage';
import { playSound } from '@/utils/soundEffects';
import type { BuildingId } from '@/utils/town';
import { isDoor, type TownLot } from '@/utils/townLayout';
import { bunch, carBox, comesInAt, FRONTS, isBuilding, onPavement, planTownStreet, SHORT, STREETS, streetOf, walkingTo, walkMs, type Going, type StreetId, type TownStreetPlan } from '@/utils/townStreet';

/** The player's own figure; buddies go by what the visit calls them. */
const ME = 'me';
/** Room over the roofs for the coins and the Bring and Friends buttons; on a phone on its side the roofs go up between them. */
const topOf = (h: number) => (h < SHORT ? 10 : 62);
/** How long the door stands open before the next screen comes up, and how long a street takes to fade in. */
const DOOR_MS = 320;
const FADE_MS = 220;

interface Spot {
  x: number;
  y: number;
}
interface Walker {
  id: string;
  name: string;
  figure: FigureLook;
  tall: number;
}

interface Props {
  /** The lot the car is parked at. */
  parkedAt: TownLot;
  night: boolean;
  onDoor: (id: BuildingId) => void;
  /** Back into the car, or out to the map of the whole town. */
  onLeave: (to: 'car' | 'map') => void;
}

/**
 * Out of the car and onto the street, seen from the side like your house on the first screen.
 * Tap the pavement to walk there with your buddies, or carry anyone. A door leads inside, the
 * signs at the ends lead round the corner to the next street, and the car leads back to driving.
 */
export function TownStreet({ parkedAt, night, onDoor, onLeave }: Props) {
  const profile = useActiveProfile();
  const { look } = useTownState();
  const { animate } = useMotion();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [street, setStreet] = useState<StreetId>(() => streetOf(parkedAt.id));
  const [spots, setSpots] = useState<Record<string, Spot>>({});
  const [pace, setPace] = useState<Record<string, number>>({});
  const [hops, setHops] = useState<Record<string, number>>({});
  const [open, setOpen] = useState<string | null>(null);
  const scroller = useRef<ScrollViewInstance>(null);
  const fade = useSharedValue(1);

  const { w, h } = size;
  const plan = useMemo(() => planTownStreet(street, w, h, topOf(h)), [street, w, h]);
  const car = useMemo(() => carBox(plan, parkedAt.id), [plan, parkedAt.id]);

  const cast = useMemo((): Walker[] => {
    if (!profile) return [];
    const worn = SHOP_ITEMS.find((i) => i.id === profile.equipped.companion);
    const along = look.chosen ? look.buddies : worn?.category === 'companion' ? [worn.companion.emoji] : [];
    const me = figureFor(profile.avatar, profile);
    return [
      { id: ME, name: `${profile.name}, you`, figure: me, tall: figureTall(me) },
      ...along.map((emoji): Walker => {
        const figure = figureFor(emoji, profile);
        const item = SHOP_ITEMS.find((i) => i.category === 'companion' && i.companion.emoji === emoji);
        return { id: emoji, name: item?.name ?? 'Buddy', figure, tall: figureTall(figure) };
      }),
    ];
  }, [profile, look]);

  const carSpot = (at: TownStreetPlan): Spot => {
    const c = carBox(at, parkedAt.id);
    return c ? { x: c.left + c.width / 2, y: at.walk.bottom } : { x: at.width / 2, y: at.walk.bottom };
  };
  const spotOf = (id: string): Spot => onPavement(spots[id] ?? spots[ME] ?? carSpot(plan), plan);

  // One thing at a time: a new tap or a drag calls off the walk before it.
  const errand = useRef<ReturnType<typeof setTimeout> | null>(null);
  const callOff = () => {
    if (errand.current) clearTimeout(errand.current);
    errand.current = null;
  };
  useEffect(() => callOff, []);
  const after = (ms: number, then: () => void) => {
    callOff();
    errand.current = setTimeout(then, ms);
  };

  /** Walks under way, to know where someone is halfway. */
  const walks = useRef<Record<string, { from: Spot; to: Spot; at: number; ms: number }>>({});
  const nowAt = (id: string): Spot | null => {
    const k = walks.current[id];
    const t = k ? (Date.now() - k.at) / k.ms : 1;
    if (t >= 1) return null;
    // The same easing as Glide's long walks.
    const e = (1 - Math.cos(Math.PI * t)) / 2;
    return { x: k.from.x + (k.to.x - k.from.x) * e, y: k.from.y + (k.to.y - k.from.y) * e };
  };

  /** Everyone sets off for `to`, with the player in front. Gives how long the player takes. */
  const walkTo = (to: Spot, at: TownStreetPlan = plan, from: (id: string) => Spot = (id) => nowAt(id) ?? spotOf(id)): number => {
    const start = from(ME);
    const goal = onPavement(to, at);
    const places = bunch(goal, cast.length, goal.x >= start.x ? 1 : -1, at);
    const next: Record<string, Spot> = {};
    const speeds: Record<string, number> = {};
    const going: typeof walks.current = {};
    cast.forEach(({ id }, i) => {
      const a = from(id);
      const far = Math.hypot(places[i].x - a.x, places[i].y - a.y);
      next[id] = places[i];
      const ms = walkMs(far, at.grownUp);
      speeds[id] = ms / glideMs(far);
      going[id] = { from: a, to: places[i], at: Date.now(), ms };
    });
    walks.current = animate ? going : {};
    setPace(speeds);
    setSpots(next);
    const ms = animate ? walkMs(Math.hypot(goal.x - start.x, goal.y - start.y), at.grownUp) : 0;
    scroller.current?.scrollTo({ x: Math.max(0, Math.min(at.width - w, goal.x - w / 2)), animated: animate });
    return ms;
  };

  /** Everyone is on `id` at once: by the car, or coming round the corner at one end. */
  const arrive = (id: StreetId, from: 'car' | 'left' | 'right', then?: (at: TownStreetPlan, spot: (id: string) => Spot) => void) => {
    const at = planTownStreet(id, w, h, topOf(h));
    const start = from === 'car' ? carSpot(at) : { x: from === 'left' ? at.walk.left : at.walk.right, y: (at.walk.top + at.walk.bottom) / 2 };
    const spot = () => onPavement(start, at);
    setStreet(id);
    setSpots(Object.fromEntries(cast.map((c) => [c.id, start])));
    setPace({});
    walks.current = {};
    setOpen(null);
    if (animate) {
      fade.value = 0;
      fade.value = withTiming(1, { duration: FADE_MS });
    }
    // Once the new street is on the screen, they walk in.
    after(60, () => {
      touch.jumpTo(Math.max(0, Math.min(at.width - w, start.x - w / 2)));
      if (then) return then(at, spot);
      const step = at.grownUp * 1.3;
      walkTo(from === 'car' ? { x: start.x, y: at.walk.top + at.grownUp * 0.1 } : { x: start.x + (from === 'left' ? step : -step), y: start.y }, at, spot);
    });
  };

  // Out of the car, as soon as there is a street to step onto.
  const out = useRef(false);
  useEffect(() => {
    if (out.current || !w || !cast.length) return;
    out.current = true;
    playSound('doorClose');
    arrive(street, 'car');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, cast.length]);

  // Back from a building: its door is shut again and everyone stands in front of it.
  const showMe = useRef(() => {});
  showMe.current = () => touch.jumpTo(Math.max(0, Math.min(plan.width - w, spotOf(ME).x - w / 2)));
  useFocusEffect(
    useCallback(() => {
      setOpen(null);
      // Some browsers scroll a covered screen back to its start.
      const timer = setTimeout(() => out.current && showMe.current(), 60);
      return () => clearTimeout(timer);
    }, []),
  );

  const goIn = (lot: TownLot) => {
    playSound('doorOpen');
    setOpen(lot.id);
    after(animate ? DOOR_MS : 0, () => (isBuilding(lot.kind) ? onDoor(lot.kind) : router.push('/buddy')));
  };
  const getIn = () => {
    playSound('vroom');
    onLeave('car');
  };
  const goRound = (to: StreetId, from: 'left' | 'right') => arrive(to, from);
  const follow = (g: Going) => {
    if (g.to === 'door') goIn(g.lot);
    else if (g.to === 'car') getIn();
    else goRound(g.street, g.from);
  };

  const inFrontOf = (lot: TownLot, at = plan): Spot => {
    const l = at.lots.find((q) => q.lot.id === lot.id)!;
    const box = l.door ?? l.box;
    return { x: box.left + box.width / 2, y: at.walk.top };
  };
  const tapLot = (lot: TownLot) => {
    const ms = walkTo(inFrontOf(lot));
    after(ms, () => {
      if (isDoor(lot.kind)) return goIn(lot);
      if (lot.kind !== 'soon') playSound(lot.kind === 'wash' ? 'bubbles' : 'pour');
    });
  };
  const tapSign = (side: 'left' | 'right') => {
    const to = STREETS[street][side];
    const ms = walkTo({ x: side === 'left' ? plan.walk.left : plan.walk.right, y: (plan.walk.top + plan.walk.bottom) / 2 });
    after(ms, () => goRound(to, comesInAt(street, to)));
  };
  const tapCar = () => {
    if (car) return after(walkTo({ x: car.left + car.width / 2, y: plan.walk.bottom }), getIn);
    // The car is on another street: round the corner to it, then in.
    const home = streetOf(parkedAt.id);
    arrive(home, STREETS[street].right === home ? 'left' : 'right', (at, spot) => after(walkTo(carSpot(at), at, spot), getIn));
  };

  const people = cast.map((c) => ({ ...c, spot: spotOf(c.id), size: Math.round(plan.grownUp * c.tall) })).sort((a, b) => a.spot.y - b.spot.y);
  const touch = useMultiDrag({
    items: people.map(({ id, spot, size: s }) => {
      const box = Math.max(56, s * 0.8);
      return { id, left: spot.x - box / 2, top: spot.y - s, width: box, height: s + 8, spot };
    }),
    roomW: plan.width,
    viewW: w,
    scroller,
    nowAt,
    onPick: (id) => {
      callOff();
      const at = nowAt(id);
      delete walks.current[id];
      if (!at) return undefined;
      // Caught on the way: they stop right here.
      setPace((all) => ({ ...all, [id]: 1 }));
      setSpots((all) => ({ ...all, [id]: at }));
      return at;
    },
    onLetGo: (id, moved, spot) => {
      const who = cast.find((c) => c.id === id);
      if (!who) return;
      if (!moved) {
        playSound(voiceSound(voiceOf(who.figure.kind === 'person' ? who.figure.look : undefined), 'Giggle'));
        setHops((all) => ({ ...all, [id]: (all[id] ?? 0) + 1 }));
        return;
      }
      const going = walkingTo(spot, plan.grownUp * who.tall, street, plan, car);
      if (going?.to === 'door') {
        const places = bunch(inFrontOf(going.lot), cast.length, 1, plan);
        setSpots(Object.fromEntries(cast.map((c, i) => [c.id, places[i]])));
      } else setSpots((all) => ({ ...all, [id]: onPavement(spot, plan) }));
      if (going) follow(going);
    },
  });

  const fadeLook = useAnimatedStyle(() => ({ opacity: fade.value }));
  if (!profile) return null;
  const { left, right } = STREETS[street];
  const garage = garageOf(profile);

  return (
    <View
      ref={touch.frameRef as never}
      style={[styles.frame, { backgroundColor: night ? NIGHT : DAY }]}
      onLayout={(e) => {
        setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });
        touch.measure(e);
      }}
    >
      {w ? (
        <ScrollView ref={scroller} horizontal bounces={false} scrollEnabled={!touch.holding} onScroll={touch.onScroll} scrollEventThrottle={16} showsHorizontalScrollIndicator={false} style={StyleSheet.absoluteFill}>
          <Animated.View key={street} style={[{ width: plan.width, height: h }, fadeLook]}>
            <Backdrop plan={plan} height={h} night={night} />
            <Pressable
              onPress={(e: GestureResponderEvent) => {
                // A browser's click calls it offsetX.
                const at = e.nativeEvent as typeof e.nativeEvent & { offsetX?: number; offsetY?: number };
                const x = at.locationX ?? at.offsetX;
                const y = at.locationY ?? at.offsetY;
                if (x === undefined || y === undefined) return;
                callOff();
                walkTo({ x, y: plan.ground + y });
              }}
              accessibilityRole="button"
              accessibilityLabel={`${STREETS[street].name}. Tap to walk there`}
              style={[styles.spot, { left: 0, top: plan.ground, width: plan.width, height: h - plan.ground }]}
            />
            {plan.fountain ? (
              <Pressable onPress={() => playSound('splash')} accessibilityRole="button" accessibilityLabel="Fountain" style={[styles.spot, plan.fountain]}>
                <Fountain width={plan.fountain.width} height={plan.fountain.height} />
              </Pressable>
            ) : null}
            {plan.lots.map(({ lot, box }) => (
              <Pressable
                key={lot.id}
                onPress={() => tapLot(lot)}
                accessibilityRole="button"
                accessibilityLabel={isDoor(lot.kind) ? `Go into ${lot.name}` : lot.name}
                style={[styles.spot, box]}
              >
                <StreetFront kind={lot.kind} width={box.width} height={box.height} open={open === lot.id} night={night} />
                <FrontSign lot={lot} scale={box.width / FRONTS[lot.kind].w} />
              </Pressable>
            ))}
            {([['left', left], ['right', right]] as const).map(([side, to]) => (
              <Pressable key={side} onPress={() => tapSign(side)} accessibilityRole="button" accessibilityLabel={`Walk to ${STREETS[to].name}`} hitSlop={6} style={[styles.spot, plan.signs[side]]}>
                <SignPost size={plan.signs[side].width} left={side === 'left'} />
                <Text
                  numberOfLines={2}
                  style={[styles.signText, { left: plan.signs[side].width * (side === 'left' ? 0.17 : 0.03), top: plan.signs[side].width * 0.1, width: plan.signs[side].width * 0.8, fontSize: plan.signs[side].width * 0.15, lineHeight: plan.signs[side].width * 0.18 }]}
                >
                  {STREETS[to].name.replace(' ', '\n')}
                </Text>
              </Pressable>
            ))}
            {car ? (
              <Pressable onPress={tapCar} accessibilityRole="button" accessibilityLabel="Get in your car" style={[styles.spot, car]}>
                <SideCar width={car.width} height={car.height} shape={findCar(garage.car).shape} paint={garage.paint} stripe={garage.stripe} />
              </Pressable>
            ) : null}

            <View style={StyleSheet.absoluteFill} pointerEvents="box-none" {...touch.handlers}>
              {people.map(({ id, name, figure, spot, size: s }) => {
                const held = touch.dragAt[id];
                const at = held ?? spot;
                return <StreetPerson key={id} id={id} name={name} figure={figure} size={s} x={at.x} y={at.y} held={!!held} hops={hops[id]} slow={pace[id]} />;
              })}
            </View>
          </Animated.View>
        </ScrollView>
      ) : null}

      <View style={styles.bottomRow} pointerEvents="box-none">
        <Pill label="🗺️ Map" hint="Look at the whole town" onPress={() => onLeave('map')} />
        <Pill label={car ? '🚗 Get in' : '🚗 Back to my car'} onPress={tapCar} />
      </View>
    </View>
  );
}

const DAY = '#BFE6FF';
const NIGHT = '#33467A';

/** The words on a building, over its drawing. */
function FrontSign({ lot, scale }: { lot: TownLot; scale: number }) {
  const sign = SIGNS[lot.kind];
  if (!sign) return null;
  return (
    <View
      pointerEvents="none"
      style={[styles.frontSign, { left: (sign.x - sign.w / 2) * scale, top: sign.y * scale, width: sign.w * scale, height: SIGN_H * scale, backgroundColor: sign.color, borderRadius: 9 * scale, borderWidth: Math.max(1.5, 3 * scale) }]}
    >
      <Text numberOfLines={1} allowFontScaling={false} style={{ fontSize: 23 * scale, lineHeight: 29 * scale, fontWeight: '900', color: sign.ink }}>
        {sign.text}
      </Text>
    </View>
  );
}

/** Sky, hills, grass, pavement and road: everything that stays put. */
const Backdrop = memo(function Backdrop({ plan, height, night }: { plan: TownStreetPlan; height: number; night: boolean }) {
  const { width, ground, road, grownUp } = plan;
  const horizon = ground - grownUp * 0.5;
  const tree = grownUp * 1.3;
  const lamp = grownUp * 1.3;
  // Trees and lamps stand in the gaps between the buildings.
  const boxes = [...plan.lots.map((l) => l.box), ...(plan.fountain ? [plan.fountain] : [])].sort((a, b) => a.left - b.left);
  const gaps = boxes.slice(1).map((b, i) => (boxes[i].left + boxes[i].width + b.left) / 2);
  const slabs = Math.floor(width / (grownUp * 0.6));
  const stripe = grownUp * 0.14;
  return (
    <View pointerEvents="none" style={[styles.spot, { left: 0, top: 0, width, height, overflow: 'hidden' }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.spot, { left: width * 0.5, top: 56 }]}>
        <Drawing draw={night ? SCENERY.moon : SCENERY.sun} size={58} />
      </View>
      {[0.16, 0.74].map((x) => (
        <View key={x} style={[styles.spot, { left: width * x, top: 70 + x * 40, opacity: night ? 0.4 : 1 }]}>
          <Drawing draw={SCENERY.cloud} size={grownUp * 0.6} />
        </View>
      ))}
      <View style={[styles.spot, { top: horizon - grownUp * 0.75 }]}>
        <Hills width={width} height={grownUp * 0.85} />
      </View>
      <View style={[styles.band, { top: horizon, height: ground - horizon + 4, backgroundColor: '#8FCF7C' }]} />
      {gaps.map((x) => (
        <View key={x} style={[styles.spot, { left: x - tree / 2, top: ground - tree - grownUp * 0.12 }]}>
          <Drawing draw={SCENERY.tree} size={tree} />
        </View>
      ))}
      {night ? <View style={[styles.band, { top: ground - grownUp * 1.5, height: grownUp * 1.5, backgroundColor: 'rgba(51,70,122,0.45)' }]} /> : null}
      <View style={[styles.band, styles.pavement, { top: ground, height: road - ground }]} />
      {Array.from({ length: slabs }, (_, i) => (
        <View key={i} style={[styles.slab, { left: (i + 1) * grownUp * 0.6, top: ground + 3, height: road - ground - 3 }]} />
      ))}
      <View style={[styles.band, { top: road + 10, bottom: 0, backgroundColor: '#8B8F98' }]} />
      <View style={[styles.band, styles.kerb, { top: road }]} />
      {/* A crosswalk at each end leads over to the next street. */}
      {[14, width - 14 - stripe * 7].map((x) =>
        [0, 1, 2, 3].map((i) => <View key={`${x}-${i}`} style={[styles.spot, { left: x + i * stripe * 2, top: road + 18, width: stripe, bottom: 0, backgroundColor: '#F4F1EA' }]} />),
      )}
      {night ? <View style={[styles.band, { top: ground, bottom: 0, backgroundColor: 'rgba(51,70,122,0.36)' }]} /> : null}
      {gaps.map((x) => (
        <View key={x} style={[styles.spot, { left: x - lamp * 0.2, top: ground + 8 - lamp }]}>
          <StreetLamp height={lamp} night={night} />
        </View>
      ))}
    </View>
  );
});

function Pill({ label, hint, onPress }: { label: string; hint?: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityHint={hint} style={({ pressed }) => [styles.pill, pressed && styles.pressed]}>
      <Text style={styles.pillText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  frame: { flex: 1, overflow: 'hidden' },
  spot: { position: 'absolute' },
  band: { position: 'absolute', left: 0, right: 0 },
  pavement: { backgroundColor: SOFT.sand, borderTopWidth: 3, borderColor: INK },
  slab: { position: 'absolute', width: 2, backgroundColor: '#D8C08F' },
  kerb: { height: 12, backgroundColor: SOFT.stone, borderTopWidth: 3, borderColor: INK },
  signText: { position: 'absolute', textAlign: 'center', fontWeight: '900', color: INK },
  frontSign: { position: 'absolute', borderColor: INK, alignItems: 'center', justifyContent: 'center' },
  bottomRow: { position: 'absolute', left: 10, right: 10, bottom: 12, flexDirection: 'row', justifyContent: 'space-between' },
  pill: { ...pillFace, paddingHorizontal: 16, minHeight: 52, justifyContent: 'center', borderRadius: 26 },
  pillText: { fontSize: 17, fontWeight: '800', color: INK, textAlign: 'center' },
  pressed: { transform: [{ scale: 0.94 }] },
});
