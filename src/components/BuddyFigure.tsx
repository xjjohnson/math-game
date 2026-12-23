import { useContext, useId, type ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Rect } from 'react-native-svg';

import { Text } from '@/components/AppText';
import { useArm, useLook, type Watching } from '@/components/Limb';
import { StepsContext } from '@/components/Motion';
import { BARE_SHOES, Glasses, Hat, Neckwear, shoeLook, type Fit } from '@/components/PersonAccessories';
import type { Mood } from '@/components/PersonFigure';
import { hasHead, HEADS } from '@/components/buddyHeads';
import { headFit } from '@/components/headFit';
import { PopIn } from '@/components/PopIn';
import { Sticker } from '@/components/Sticker';
import { MOOD_EMOJI } from '@/utils/wardrobe';
import { INK, inkWidth, shade } from '@/constants/artStyle';
import type { Pose } from '@/utils/limbs';

/** What a buddy has on, ready to draw. */
export interface Dressed {
  /** Wearable ids (see constants/wardrobe), drawn as hats, glasses and neckwear on the head. */
  hat?: string;
  face?: string;
  neck?: string;
  /** Shirt color. */
  shirt?: string;
  /** Shoe or sock wearable id, drawn in place of the bare feet. */
  feet?: string;
}

interface Props {
  /** The buddy's emoji or "@key" drawing, used as its head. */
  value: string;
  /** Height (and width) of the whole buddy. */
  size: number;
  fur: string;
  belly: string;
  dressed: Dressed;
  /** What the buddy wears for its level, perched by its head. */
  gift?: string | null;
  /** Change this number to wave once. */
  wave?: number;
  /** How it feels: a drawn animal shows it on its face, a character in a little bubble by its head. */
  mood?: Mood;
  /** Sitting sticks its feet out at you. */
  pose?: Pose;
  /** Where it stands in the room, to turn toward (and reach for) what a finger is carrying. */
  watching?: Watching;
  /** Eyes shut (drawn animals). */
  asleep?: boolean;
  /** Blinks now and then (drawn animals). */
  alive?: boolean;
}

const SOCK_STRIPE = '#E57373';

/** A buddy with a body: its face as the head, a round body with a soft belly, paw arms, feet and its clothes. */
export function BuddyFigure({ value, size, fur, belly, dressed, gift, wave, mood = 'smile', pose = 'stand', watching, asleep = false, alive = true }: Props) {
  const shirt = dressed.shirt;
  const s = size;
  const line = inkWidth(s);
  const head = Math.round(s * 0.66);
  const bodyW = s * 0.5;
  const bodyH = s * 0.42;
  const bodyBottom = s * 0.06;
  const bodyTop = s - bodyBottom - bodyH;
  const footW = s * 0.17;
  const footH = s * 0.08;
  const armW = s * 0.12;
  const armH = s * 0.24;
  // Low enough on the round body that a waving arm still joins it.
  const armTop = bodyTop + s * 0.1;
  const paw = armW * 1.25;
  const armBoxW = paw + line * 2;
  const armBoxH = armH + paw * 0.3;
  const shoulder = { x: bodyW / 2 - armW * 0.55, y: armTop - s };
  const armBends = {
    left: useArm(-1, pose, undefined, watching, { x: -shoulder.x, y: shoulder.y }, s * 1.1),
    right: useArm(1, pose, wave, watching, shoulder, s * 1.1),
  };
  const headTurn = useLook(watching, s - head / 2, s * 0.03, undefined, 7);
  // Where this head's top, width and eyes are, so accessories sit ON it. People are drawn with a head
  // half their height, so `u` scales accessory sizes to match.
  const hf = headFit(value, HEADS[value]);
  const headD = head * hf.d;
  const fit: Fit = {
    u: headD * 2,
    cx: head / 2,
    headD,
    headTop: head * hf.top,
    eyeY: head * hf.eye,
    line: Math.max(1.5, line * 0.8),
    edge: { borderWidth: Math.max(1.5, line * 0.8), borderColor: INK },
  };
  const shoes = shoeLook(dressed.feet);
  const shod = shoes !== BARE_SHOES;
  // Boots come a little higher up the leg; everything else sits where the bare foot was.
  const shoeH = footH * (1 + shoes.tall * 5);
  const sleeve = shirt ?? fur;
  const clipId = `bf${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  const arm = (side: number) => {
    const mid = armBoxW / 2;
    const left = side < 0 ? s / 2 - bodyW / 2 + armW * 0.55 - armBoxW / 2 : s / 2 + bodyW / 2 - armW * 0.55 - armBoxW / 2;
    const handY = armH - paw * 0.25;
    return (
      <Animated.View
        key={side}
        style={[styles.part, { left, top: armTop, width: armBoxW, height: armBoxH }, styles.arm, side < 0 ? armBends.left.upper : armBends.right.upper]}
      >
        <Svg width={armBoxW} height={armBoxH}>
          <Rect x={mid - armW / 2} y={line / 2} width={armW} height={handY} rx={armW / 2} fill={sleeve} stroke={INK} strokeWidth={line} />
          {/* A round paw at the end; fur shows past a sleeve. */}
          <Circle cx={mid} cy={handY} r={paw / 2 - line / 2} fill={fur} stroke={INK} strokeWidth={line} />
          <Ellipse cx={mid} cy={handY + paw * 0.12} rx={paw * 0.2} ry={paw * 0.12} fill={shade(fur, 0.12)} />
        </Svg>
      </Animated.View>
    );
  };

  const bx = s / 2 - bodyW / 2;
  return (
    <View style={{ width: s, height: s }} accessibilityElementsHidden importantForAccessibility="no">
      {/* Feet: bare fur, or shoes and socks drawn in their place so nothing pokes out. */}
      {(pose === 'sit' ? [] : ([-1, 1] as const)).map((side) => {
        const h = shod ? shoeH : footH;
        return (
          <Foot key={side} side={side} high={s * 0.07} style={{ left: s / 2 + side * s * 0.12 - footW / 2 - line / 2, top: s - h - line, width: footW + line, height: h + line }}>
            <View style={[styles.shoe, { flex: 1, borderRadius: footH / 2, borderWidth: line, borderColor: INK, backgroundColor: shod ? shoes.color : fur }]}>
              <View style={{ height: shoes.sock ? footH * 0.3 : 0, backgroundColor: SOCK_STRIPE }} />
              <View style={{ height: shod && !shoes.sock ? Math.max(line, footH * 0.28) : 0, backgroundColor: shoes.sole }} />
            </View>
          </Foot>
        );
      })}
      {/* Arms behind the body; the right one waves. */}
      {[-1, 1].map(arm)}
      <Svg width={s} height={s} style={StyleSheet.absoluteFill}>
        <Defs>
          <ClipPath id={clipId}>
            <Ellipse cx={s / 2} cy={bodyTop + bodyH / 2} rx={bodyW / 2} ry={bodyH / 2} />
          </ClipPath>
        </Defs>
        {/* Body, with a belly or a shirt, and the head's soft shadow at the top. */}
        <Ellipse cx={s / 2} cy={bodyTop + bodyH / 2} rx={bodyW / 2} ry={bodyH / 2} fill={fur} />
        <G clipPath={`url(#${clipId})`}>
          {shirt ? (
            <G>
              <Rect x={bx} y={bodyTop} width={bodyW} height={bodyH * 0.72} fill={shirt} />
              <Ellipse cx={s / 2} cy={bodyTop + bodyH * 0.72} rx={bodyW} ry={line / 2} fill={INK} />
              <Ellipse cx={s / 2} cy={bodyTop} rx={bodyW * 0.15} ry={bodyH * 0.14} fill="rgba(255,255,255,0.55)" />
            </G>
          ) : (
            <Ellipse cx={s / 2} cy={bodyTop + bodyH * 0.58} rx={bodyW * 0.3} ry={bodyH * 0.33} fill={belly} />
          )}
          <Ellipse cx={s / 2} cy={bodyTop} rx={bodyW * 0.42} ry={bodyH * 0.16} fill={shade(shirt ?? fur)} />
        </G>
        <Ellipse cx={s / 2} cy={bodyTop + bodyH / 2} rx={bodyW / 2} ry={bodyH / 2} fill="none" stroke={INK} strokeWidth={line} />
      </Svg>
      {/* Sitting down, its feet point at you: round soles with a pad. */}
      {pose === 'sit'
        ? [-1, 1].map((side) => (
            <View
              key={`sole${side}`}
              style={[
                styles.part,
                styles.sole,
                { left: s / 2 + side * s * 0.15 - s * 0.085, top: s * 0.85, width: s * 0.17, height: s * 0.17, borderRadius: s, borderWidth: line, backgroundColor: shod ? shoes.color : fur },
              ]}
            >
              <View style={{ width: s * 0.075, height: s * 0.06, borderRadius: s, backgroundColor: shod ? shoes.sole : shade(fur, 0.12) }} />
            </View>
          ))
        : null}
      {/* Head on top. */}
      {/* A sticker draws 1.25 times its size, so this fills the head's box without being cut off. */}
      <Animated.View style={[styles.part, styles.head, { top: 0, left: (s - head) / 2, width: head, height: head }, headTurn]}>
        <Sticker value={value} size={Math.round(head * 0.8)} mood={mood} asleep={asleep} alive={alive} />
        {/* Hats, glasses and neckwear are drawn (not emoji), anchored to this head's own top, eyes and chin, and turn with it. */}
        {dressed.neck || dressed.face || dressed.hat ? (
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            {dressed.neck ? <Neckwear id={dressed.neck} f={{ ...fit, headTop: 0, headD: head * 0.96 }} /> : null}
            {dressed.face ? <Glasses id={dressed.face} f={fit} /> : null}
            {dressed.hat ? <Hat id={dressed.hat} f={fit} /> : null}
          </View>
        ) : null}
      </Animated.View>
      {gift ? (
        <Text style={[styles.part, { fontSize: Math.round(s * 0.22), top: -s * 0.08, right: s * 0.02 }]}>{gift}</Text>
      ) : null}
      {mood !== 'smile' && !hasHead(value) ? (
        <PopIn key={mood} damping={9} style={[styles.part, styles.feeling, { top: -s * 0.04, left: s * 0.02, width: s * 0.26, height: s * 0.26, borderRadius: s, borderWidth: line }]}>
          <Text style={{ fontSize: Math.round(s * 0.17), lineHeight: Math.round(s * 0.22) }}>{MOOD_EMOJI[mood]}</Text>
        </PopIn>
      ) : null}
    </View>
  );
}

/** A foot that lifts on its turn while its buddy walks. */
function Foot({ side, high, style, children }: { side: -1 | 1; high: number; style: ViewStyle; children: ReactNode }) {
  const steps = useContext(StepsContext)?.steps;
  const step = useAnimatedStyle(() => ({ transform: [{ translateY: steps ? -Math.max(0, Math.sin(steps.value * Math.PI) * side) * high : 0 }] }));
  return <Animated.View style={[styles.part, style, step]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  part: { position: 'absolute' },
  feeling: { backgroundColor: '#FFFFFF', borderColor: INK, alignItems: 'center', justifyContent: 'center' },
  arm: { transformOrigin: 'top' },
  shoe: { overflow: 'hidden', justifyContent: 'space-between' },
  center: { left: 0, textAlign: 'center' },
  sole: { borderColor: INK, alignItems: 'center', justifyContent: 'center' },
  head: { alignItems: 'center', justifyContent: 'center', overflow: 'visible' },
});
