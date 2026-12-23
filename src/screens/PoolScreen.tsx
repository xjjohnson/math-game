import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Pressable, ScrollView, StyleSheet, useWindowDimensions, View, type GestureResponderEvent, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { pillFace } from '@/components/Chrome';
import { Text } from '@/components/AppText';
import { isNight } from '@/components/community/DriveTown';
import { Glide, Lively } from '@/components/Motion';
import { BeachBall, FloatDrawing, FLOATS, PoolBackdrop, PoolRadio } from '@/components/pool/poolDrawings';
import { Notes, PartyLights, POUR_MS, Shout, SHOUT_MS, Splash, SPLASH_MS, TippingBucket, Water } from '@/components/pool/poolEffects';
import { ABOVE, PoolPerson, type Trip } from '@/components/pool/PoolPerson';
import { Drawing } from '@/components/TownThing';
import { SCENERY } from '@/components/townDrawings';
import { INK } from '@/constants/artStyle';
import { voiceOf, voiceSound } from '@/constants/sounds';
import { useMotion } from '@/hooks/useAccessibility';
import { useMultiDrag } from '@/hooks/useMultiDrag';
import { usePlace } from '@/hooks/usePlace';
import { ME, useWalkers, type Walker } from '@/hooks/useWalkers';
import { useSettings } from '@/store/settings';
import { boardTrip, cuesOf, floatNear, goingOn, goTo, inWater, planPool, settle, slideTrip, TRICKS, tripAt, tripMs, type Cue, type Leg, type Spot } from '@/utils/pool';
import { playSound, playTune } from '@/utils/soundEffects';

/** Buddies who have been left alone find something to do, one of them this often. */
const PLAY_MS = 3600;
/** The bucket fills up and tips by itself this often. */
const BUCKET_MS = 19000;
const BALL = 'ball';
const isFloat = (id: string) => FLOATS.some((f) => f.id === id);

/** Where someone is, or is on the way to. */
interface Swimmer {
  trip: Trip;
  at: number;
  /** How the trip ends. */
  wetAtEnd: boolean;
  wet: boolean;
  float: string | null;
  hops: number;
}
interface Effect {
  key: number;
  x: number;
  y: number;
  r: number;
  text?: string;
}

/**
 * The town pool: carry anyone to the slide, the jump board, a float or the water and off they go.
 * Tap the slide, the board or the water to send yourself. Music, lights and a big bucket that
 * tips over keep the party going, and buddies left alone play by themselves. Everything is free.
 */
export function PoolScreen() {
  const cast = useWalkers(true);
  const { animate } = useMotion();
  const sound = useSettings((s) => s.sound);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [who, setWho] = useState<Record<string, Swimmer>>({});
  const [toys, setToys] = useState<Record<string, Spot>>({});
  const [music, setMusic] = useState(true);
  const [here, setHere] = useState(true);
  const [tips, setTips] = useState(0);
  const [tosses, setTosses] = useState(0);
  const [effects, setEffects] = useState<Effect[]>([]);
  const scroller = useRef<ScrollViewInstance>(null);
  const short = useWindowDimensions().height < 480;
  const night = useMemo(() => isNight(), []);
  usePlace('street');

  const { w, h } = size;
  const top = h < 420 ? 10 : 62;
  const p = useMemo(() => planPool(w, h, top), [w, h, top]);
  const { g } = p;

  useFocusEffect(
    useCallback(() => {
      setHere(true);
      return () => setHere(false);
    }, []),
  );
  // The music stops with the screen, with the app put away, and with sounds switched off.
  const [awake, setAwake] = useState(true);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setAwake(s === 'active'));
    return () => sub.remove();
  }, []);
  useEffect(() => {
    if (music && here && awake && sound) return playTune('poolParty');
  }, [music, here, awake, sound]);

  // Timers read the newest state from here.
  const now = useRef({ who, toys });
  now.current = { who, toys };
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>[]>());
  const later = (id: string, ms: number, then: () => void) => {
    const t = setTimeout(then, ms);
    timers.current.set(id, [...(timers.current.get(id) ?? []), t]);
  };
  const callOff = (id: string) => {
    timers.current.get(id)?.forEach(clearTimeout);
    timers.current.delete(id);
  };
  useEffect(() => {
    const all = timers.current;
    return () => all.forEach((list) => list.forEach(clearTimeout));
  }, []);
  const touched = useRef<Record<string, number>>({});
  const count = useRef(0);

  const effect = (e: Omit<Effect, 'key'>) => {
    if (!animate) return;
    const key = ++count.current;
    // Only a few at once, so an older tablet keeps up.
    setEffects((all) => [...all.slice(-4), { ...e, key }]);
    later('effects', e.text ? SHOUT_MS : SPLASH_MS, () => setEffects((all) => all.filter((q) => q.key !== key)));
  };
  const voice = (c: Walker | undefined, kind: 'Giggle' | 'Gasp') => c && playSound(voiceSound(voiceOf(c.figure.kind === 'person' ? c.figure.look : undefined), kind));
  const hop = (ids: string[]) => setWho((all) => ({ ...all, ...Object.fromEntries(ids.filter((id) => all[id]).map((id) => [id, { ...all[id], hops: all[id].hops + 1 }])) }));

  const whereIs = (id: string): Spot => {
    const s = now.current.who[id];
    if (!s) return p.door;
    return tripAt(s.trip.from, s.trip.legs, animate ? Date.now() - s.at : tripMs(s.trip.legs));
  };
  const isWet = (id: string) => now.current.who[id]?.wet ?? false;
  const busy = (id: string) => {
    const s = now.current.who[id];
    return !!s && Date.now() - s.at < tripMs(s.trip.legs);
  };

  const cue = (id: string, what: Cue, at: Spot) => {
    const c = cast.find((q) => q.id === id);
    if (what === 'boing') return playSound('boing');
    if (what === 'whee') {
      playSound('whoosh');
      return void voice(c, 'Giggle');
    }
    if (what === 'jump') return void voice(c, 'Gasp');
    const wet = what !== 'climbOut';
    setWho((all) => (all[id] ? { ...all, [id]: { ...all[id], wet } } : all));
    if (!wet) return playSound('pour');
    const big = what === 'bigSplash';
    playSound(big ? 'bigSplash' : 'splash');
    effect({ x: at.x, y: at.y, r: g * (big ? 1 : 0.6) });
    if (!big) return;
    later(id, 260, () => {
      playSound('cheer');
      effect({ x: at.x, y: at.y - g * 0.8, r: g * 0.6, text: ['10!', '9!', 'Wow!', '10!', 'Super!'][Math.floor(Math.random() * 5)] });
      // Everyone on the side jumps for joy.
      hop(Object.keys(now.current.who).filter((q) => q !== id && !busy(q)));
    });
  };

  /** Sends someone on their way, with the sounds and splashes as they go. */
  const send = (id: string, legs: Leg[], end: { wet: boolean; float?: string | null }, from: Spot = whereIs(id), wet = isWet(id)) => {
    callOff(id);
    const n = ++count.current;
    setWho((all) => ({ ...all, [id]: { trip: { n, from, legs }, at: Date.now(), wet: animate ? wet : end.wet, wetAtEnd: end.wet, float: end.float ?? null, hops: all[id]?.hops ?? 0 } }));
    const cues = cuesOf(legs);
    if (!animate) {
      const last = cues.filter((c) => c.cue === 'splash' || c.cue === 'bigSplash').pop();
      if (last) playSound(last.cue as 'splash' | 'bigSplash');
      return;
    }
    cues.forEach((c) => later(id, c.at, () => cue(id, c.cue, c.spot)));
  };
  /** The view goes along with the player, leg by leg. */
  const watch = (legs: Leg[]) => {
    if (p.w <= w) return;
    let at = 0;
    for (const l of legs) {
      later(ME, at, () => scroller.current?.scrollTo({ x: Math.max(0, Math.min(p.w - w, l.to.x - w / 2)), animated: animate }));
      at += animate ? l.ms : 0;
    }
  };
  /** After a splash they paddle off a little way, not all to the same spot. */
  const paddleOff = (legs: Leg[]): Leg[] => {
    const last = legs[legs.length - 1];
    const to = settle({ x: last.to.x + (Math.random() - 0.6) * g * 1.8, y: last.to.y + (Math.random() - 0.35) * g * 0.9 }, p);
    return to.wet ? [...legs.slice(0, -1), { ...last, to: to.spot }] : legs;
  };
  const goDown = (id: string, from = whereIs(id), wet = isWet(id)) => {
    playSound('pop');
    const legs = paddleOff(slideTrip(from, wet, p));
    send(id, legs, { wet: true }, from, wet);
    return legs;
  };
  const trick = useRef(0);
  const jumpOff = (id: string, from = whereIs(id), wet = isWet(id)) => {
    playSound('pop');
    const legs = paddleOff(boardTrip(from, wet, TRICKS[trick.current++ % TRICKS.length], p));
    send(id, legs, { wet: true }, from, wet);
    return legs;
  };
  const goAcross = (id: string, to: Spot) => {
    const trip = goTo(whereIs(id), isWet(id), to, p);
    send(id, trip.legs, { wet: trip.wet });
    return trip.legs;
  };
  /** The player tapped something: that is where they go, now. */
  const sendMe = (go: () => Leg[]) => {
    touched.current[ME] = Date.now();
    watch(go());
  };
  const ridersOf = (all: Record<string, Swimmer>) => Object.values(all).flatMap((s) => (s.float ? [s.float] : []));
  const leave = () => {
    playSound('doorOpen');
    if (router.canGoBack()) router.back();
    else router.replace('/town');
  };
  const tip = () => {
    setTips((n) => n + 1);
    playSound('pour');
    later('bucket', animate ? POUR_MS : 0, () => {
      const x = p.bucket.x - p.bucket.size * 0.35;
      const y = p.water.top + g * 0.55;
      playSound('bigSplash');
      effect({ x, y, r: g * 1.05 });
      const wetOnes = Object.keys(now.current.who).filter((id) => isWet(id) && !busy(id) && Math.abs(whereIs(id).x - x) < g * 1.3);
      hop(wetOnes);
      if (wetOnes[0]) voice(cast.find((c) => c.id === wetOnes[0]), 'Giggle');
    });
  };
  const toss = () => {
    const to = settle({ x: p.water.left + Math.random() * (p.water.right - p.water.left), y: p.water.top + g * 0.4 + Math.random() * (p.water.bottom - p.water.top - g * 0.5) }, p).spot;
    playSound('boing');
    setTosses((n) => n + 1);
    setToys((all) => ({ ...all, [BALL]: to }));
    later(BALL, 700, () => effect({ x: to.x, y: to.y, r: g * 0.35 }));
  };

  // Everyone comes out of the hut, one after the other, and gets going.
  const started = useRef(false);
  useEffect(() => {
    if (started.current || !w || !cast.length) return;
    started.current = true;
    const mid = (p.water.top + p.water.bottom) / 2;
    setToys({
      donut: { x: p.w * 0.17, y: mid + g * 0.35 },
      duck: { x: p.w * 0.36, y: p.water.bottom - g * 0.3 },
      flamingo: { x: p.w * 0.62, y: p.water.bottom - g * 0.25 },
      melon: { x: p.w * 0.3, y: mid - g * 0.1 },
      [BALL]: { x: p.w * 0.45, y: p.water.bottom - g * 0.5 },
    });
    cast.forEach((c, i) => {
      const to = { x: p.door.x + g * (0.75 + i * 0.55), y: p.fence + g * (0.3 + (i % 2) * 0.14) };
      send(c.id, goTo(p.door, false, to, p).legs, { wet: false }, p.door, false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, cast.length]);

  const touch = useMultiDrag({
    items: [
      ...cast.flatMap((c) => {
        const s = who[c.id];
        if (!s) return [];
        const tall = g * c.tall;
        const end = tripAt(s.trip.from, s.trip.legs, tripMs(s.trip.legs));
        const wide = Math.max(56, tall * 0.8);
        const show = s.wet ? tall * (s.float ? ABOVE.float : ABOVE.swim) : tall;
        return [{ id: c.id, left: end.x - wide / 2, top: end.y - show, width: wide, height: Math.max(48, show + 8), spot: end }];
      }),
      ...Object.entries(toys).map(([id, spot]) => {
        const wide = id === BALL ? Math.max(48, g * 0.5) : g * 1.2;
        return { id, left: spot.x - wide / 2, top: spot.y - (id === BALL ? wide : g * 0.42), width: wide, height: id === BALL ? wide + 6 : g * 0.72, spot };
      }),
    ],
    roomW: p.w,
    viewW: w,
    scroller,
    nowAt: (id) => (now.current.who[id] ? whereIs(id) : null),
    onPick: (id) => {
      touched.current[id] = Date.now();
      if (!now.current.who[id]) return undefined;
      const at = whereIs(id);
      const s = now.current.who[id];
      // Caught on the way: they stop right here. (Someone in a float stays in it until they are carried off.)
      if (busy(id)) {
        callOff(id);
        setWho((all) => ({ ...all, [id]: { ...s, trip: { n: ++count.current, from: at, legs: [] }, wetAtEnd: s.wet } }));
      }
      return { x: at.x, y: at.y };
    },
    onLetGo: (id, moved, spot) => {
      touched.current[id] = Date.now();
      if (id === BALL && !moved) return toss();
      if (id === BALL || isFloat(id)) {
        if (!moved) {
          playSound('squish');
          return setTosses((n) => n + 1);
        }
        const end = settle(spot, p);
        setToys((all) => ({ ...all, [id]: end.spot }));
        const rider = Object.entries(now.current.who).find(([, s]) => s.float === id);
        if (rider) send(rider[0], [{ to: end.spot, ms: 1 }], { wet: true, float: id }, end.spot, true);
        if (end.wet) {
          playSound('splash');
          effect({ x: end.spot.x, y: end.spot.y, r: g * 0.4 });
        }
        return;
      }
      const c = cast.find((q) => q.id === id);
      if (!moved) {
        voice(c, 'Giggle');
        hop([id]);
        if (isWet(id)) {
          const at = whereIs(id);
          playSound('splash');
          effect({ x: at.x, y: at.y, r: g * 0.45 });
          return;
        }
        // Tapped halfway: off they go again.
        const at = whereIs(id);
        if (at.x > p.water.right - g && at.y < p.board.foot.y - g * 0.3 && at.y < p.board.top.y + g * 0.9) return void jumpOff(id, at, false);
        if (at.y < p.fence) return void goDown(id, at, false);
        if (inWater(at, p)) send(id, [{ to: settle(at, p).spot, ms: 200, cue: 'splash' }], { wet: true }, at, false);
        return;
      }
      const going = goingOn(spot, p);
      if (going === 'out') {
        const end = settle(spot, p);
        send(id, [{ to: end.spot, ms: 200 }], { wet: false }, spot, false);
        return leave();
      }
      if (going === 'slide') return watch(goDown(id, p.slide.foot, false));
      if (going === 'board') return watch(jumpOff(id, p.board.foot, false));
      const end = settle(spot, p);
      if (!end.wet) return send(id, [{ to: end.spot, ms: Math.round(Math.min(420, 60 + Math.abs(end.spot.y - spot.y) * 1.5)), ease: 'faster' }], { wet: false }, spot, false);
      const others = Object.fromEntries(Object.entries(now.current.who).filter(([q]) => q !== id));
      const floats = Object.entries(now.current.toys).flatMap(([q, s]) => (isFloat(q) && inWater(s, p) ? [{ id: q, ...s }] : []));
      const float = floatNear(end.spot, floats, ridersOf(others), g);
      const to = float ? now.current.toys[float] : end.spot;
      send(id, [{ to, ms: 240, hop: g * 0.3, cue: 'splash' }], { wet: true, float }, spot, false);
    },
  });

  // Someone who has been left alone finds something fun to do.
  const play = useRef<() => void>(() => {});
  play.current = () => {
    if (touch.holding) return;
    const free = cast.filter((c) => now.current.who[c.id] && !busy(c.id) && Date.now() - (touched.current[c.id] ?? 0) > (c.id === ME ? 25000 : 9000));
    const c = free[Math.floor(Math.random() * free.length)];
    if (!c) return;
    const s = now.current.who[c.id];
    const where = { x: p.water.left + g * 0.5 + Math.random() * (p.water.right - p.water.left - g), y: p.water.top + g * 0.5 + Math.random() * Math.max(1, p.water.bottom - p.water.top - g * 0.6) };
    if (s.float) {
      // Drifts along in the float.
      const to = settle(where, p).spot;
      const from = now.current.toys[s.float];
      const near = { x: from.x + (to.x - from.x) * 0.35, y: from.y + (to.y - from.y) * 0.35 };
      const ms = 2600;
      setToys((all) => ({ ...all, [s.float!]: near }));
      return send(c.id, [{ to: near, ms, ease: 'gentle' }], { wet: true, float: s.float });
    }
    // The player's own figure only paddles about; the slide and board are theirs to choose.
    const r = Math.random();
    if (c.id !== ME && r < 0.3) return void goDown(c.id);
    if (c.id !== ME && r < 0.55) return void jumpOff(c.id);
    const spare = FLOATS.map((f) => f.id).filter((f) => now.current.toys[f] && inWater(now.current.toys[f], p) && !ridersOf(now.current.who).includes(f));
    if (c.id !== ME && r < 0.75 && spare.length) {
      const float = spare[Math.floor(Math.random() * spare.length)];
      const to = now.current.toys[float];
      const legs = [...goTo(whereIs(c.id), s.wet, to, p).legs, { to, ms: 60 }];
      send(c.id, legs, { wet: true });
      // In they climb, if it is still there and still free.
      return later(c.id, tripMs(legs) + 40, () => {
        const at = now.current.toys[float];
        if (!at || Math.hypot(at.x - to.x, at.y - to.y) > 4 || ridersOf(now.current.who).includes(float)) return;
        setWho((all) => ({ ...all, [c.id]: { ...all[c.id], float } }));
      });
    }
    goAcross(c.id, c.id === ME && !s.wet ? { x: whereIs(ME).x + (Math.random() - 0.5) * g, y: p.fence + g * 0.35 } : where);
  };
  const pour = useRef(tip);
  pour.current = tip;
  useEffect(() => {
    if (!animate || !here || !awake) return;
    const a = setInterval(() => play.current(), PLAY_MS);
    const b = setInterval(() => pour.current(), BUCKET_MS);
    return () => {
      clearInterval(a);
      clearInterval(b);
    };
  }, [animate, here, awake]);

  const riderOf = (float: string) => cast.find((c) => who[c.id]?.float === float);
  const floatW = g * 1.3;
  const restY = (id: string) => {
    const s = who[id];
    return s ? tripAt(s.trip.from, s.trip.legs, tripMs(s.trip.legs)).y : 0;
  };
  const person = (c: Walker) => {
    const s = who[c.id];
    if (!s) return null;
    const held = touch.dragAt[c.id] ?? (s.float ? touch.dragAt[s.float] : undefined);
    // Carried along in a float, they stay sitting in it.
    const along = !touch.dragAt[c.id] && !!s.float && !!held;
    return (
      <PoolPerson
        key={c.id}
        id={c.id}
        name={c.name}
        figure={c.figure}
        size={Math.round(g * c.tall)}
        trip={s.trip}
        heldX={held?.x}
        heldY={along && held ? held.y + g * c.tall * 0.4 : held?.y}
        wet={s.wet}
        riding={!!s.float}
        hops={s.hops}
        z={s.float && !touch.dragAt[c.id] ? zOf(s.float, toys[s.float]?.y ?? 0) + 1 : zOf(c.id, restY(c.id))}
      />
    );
  };
  const floatHalf = (id: (typeof FLOATS)[number]['id'], name: string, half: 'back' | 'front') => {
    const held = touch.dragAt[id];
    const at = held ?? toys[id];
    if (!at) return null;
    const drifting = !!riderOf(id);
    return (
      <Glide key={`${id}-${half}`} left={at.x - floatW / 2} top={at.y - floatW * 0.4} instant={!!held} walk={false} slow={drifting ? 2600 / 900 : 1} accessibilityLabel={half === 'front' ? `${name}. Drag to move` : undefined} style={{ width: floatW, height: floatW / 1.5, zIndex: zOf(id, toys[id].y) + (half === 'front' ? 2 : 0) }}>
        <FloatDrawing kind={id} width={floatW} half={half} />
      </Glide>
    );
  };
  // Whoever is nearer is drawn on top, by zIndex: moving a view that a finger is on would lose the touch.
  const zOf = (id: string, y: number) => (touch.dragAt[id] ? 9000 : Math.max(1, Math.round(y)) * 4);
  const ball = touch.dragAt[BALL] ?? toys[BALL];
  const ballSize = g * 0.46;

  const skyTop = top === 62 ? 58 : 6;
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: night ? '#33467A' : '#BFE6FF' }]} edges={short ? ['top', 'bottom', 'left', 'right'] : ['bottom', 'left', 'right']}>
      <Stack.Screen options={{ headerShown: !short }} />
      <View
        ref={touch.frameRef as never}
        style={styles.fill}
        onLayout={(e) => {
          setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });
          touch.measure(e);
        }}
      >
        {w ? (
          <ScrollView ref={scroller} horizontal bounces={false} scrollEnabled={!touch.holding} onScroll={touch.onScroll} scrollEventThrottle={16} showsHorizontalScrollIndicator={false} style={StyleSheet.absoluteFill}>
            <View style={{ width: p.w, height: h }}>
              <View pointerEvents="none" style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <View style={[styles.spot, { left: p.w * 0.56, top: skyTop + g * 0.3 }]}>
                  <Drawing draw={night ? SCENERY.moon : SCENERY.sun} size={g * 0.6} />
                </View>
                {[0.27, 0.83].map((x) => (
                  <View key={x} style={[styles.spot, { left: p.w * x, top: skyTop + g * 0.35, opacity: night ? 0.4 : 1 }]}>
                    <Drawing draw={SCENERY.cloud} size={g * 0.7} />
                  </View>
                ))}
                <View style={styles.spot}>
                  <PoolBackdrop p={p} lights={skyTop} night={night} />
                </View>
                <Water p={p} moving={animate && here} />
                <PartyLights p={p} top={skyTop} on={music && animate && here} night={night} />
              </View>

              <Pressable
                onPress={(e: GestureResponderEvent) => {
                  // A browser's click calls it offsetX.
                  const at = e.nativeEvent as typeof e.nativeEvent & { offsetX?: number; offsetY?: number };
                  const x = at.locationX ?? at.offsetX;
                  const y = at.locationY ?? at.offsetY;
                  if (x === undefined || y === undefined) return;
                  sendMe(() => goAcross(ME, { x, y: p.fence + y }));
                }}
                accessibilityRole="button"
                accessibilityLabel="The pool. Tap to go there"
                style={[styles.spot, { left: 0, top: p.fence, width: p.w, height: h - p.fence }]}
              />
              <Pressable onPress={leave} accessibilityRole="button" accessibilityLabel="Leave the pool" style={[styles.spot, p.hut]} />
              <Pressable
                onPress={() => sendMe(() => goDown(ME))}
                accessibilityRole="button"
                accessibilityLabel="Go down the slide"
                style={[styles.spot, { left: p.slide.top.x - g * 0.9, top: p.slide.top.y - g * 0.2, width: g * 1.7, height: p.slide.foot.y - p.slide.top.y + g * 0.2 }]}
              />
              <Pressable
                onPress={() => sendMe(() => jumpOff(ME))}
                accessibilityRole="button"
                accessibilityLabel="Jump off the board"
                style={[styles.spot, { left: p.board.tip.x - g * 0.3, top: p.board.top.y - g * 0.5, width: p.w - p.board.tip.x + g * 0.3, height: p.board.foot.y - p.board.top.y + g * 0.5 }]}
              />
              <Pressable
                onPress={() => {
                  playSound('click');
                  setMusic((m) => !m);
                }}
                accessibilityRole="button"
                accessibilityLabel={music ? 'Turn the music off' : 'Turn the music on'}
                hitSlop={10}
                style={[styles.spot, p.radio]}
              >
                <Lively height={p.radio.height} seed="radio" breathe={music}>
                  <PoolRadio width={p.radio.width} height={p.radio.height} on={music} />
                </Lively>
              </Pressable>
              {music && animate && here ? <Notes x={p.radio.left + p.radio.width / 2} y={p.radio.top - g * 0.2} size={g * 0.24} /> : null}

              <View style={StyleSheet.absoluteFill} pointerEvents="box-none" {...touch.handlers}>
                {cast.map(person)}
                {FLOATS.map((f) => [floatHalf(f.id, f.name, 'back'), floatHalf(f.id, f.name, 'front')])}
                {ball ? (
                  <Glide left={ball.x - ballSize / 2} top={ball.y - ballSize} instant={!!touch.dragAt[BALL]} walk={false} accessibilityLabel="Beach ball. Tap to throw, drag to move" style={{ width: ballSize, height: ballSize, zIndex: zOf(BALL, toys[BALL].y) + 3 }}>
                    <Lively height={ballSize * 2.4} bounce={tosses} bounceKind="hop">
                      <BeachBall size={ballSize} />
                    </Lively>
                  </Glide>
                ) : null}
              </View>

              <TippingBucket p={p} tips={tips} />
              <Pressable onPress={tip} accessibilityRole="button" accessibilityLabel="Tip the bucket" hitSlop={8} style={[styles.spot, { left: p.bucket.x - p.bucket.size / 2, top: p.bucket.y - p.bucket.size * 0.24, width: p.bucket.size, height: p.bucket.size }]} />
              {effects.map((e) => (e.text ? <Shout key={e.key} x={e.x} y={e.y} size={e.r} text={e.text} /> : <Splash key={e.key} x={e.x} y={e.y} r={e.r} />))}
            </View>
          </ScrollView>
        ) : null}
        <View style={styles.bottomRow} pointerEvents="box-none">
          <Pressable onPress={leave} accessibilityRole="button" style={({ pressed }) => [styles.pill, pressed && styles.pressed]}>
            <Text style={styles.pillText}>🚪 Go out</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  fill: { flex: 1, overflow: 'hidden' },
  spot: { position: 'absolute' },
  bottomRow: { position: 'absolute', left: 10, bottom: 8 },
  pill: { ...pillFace, paddingHorizontal: 16, minHeight: 48, justifyContent: 'center', borderRadius: 24 },
  pillText: { fontSize: 17, fontWeight: '800', color: INK, textAlign: 'center' },
  pressed: { transform: [{ scale: 0.94 }] },
});
