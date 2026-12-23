import { foundToday, hidingAt, livesInTank } from '@/utils/axolotl';
import { router, Stack } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, PanResponder, Pressable, ScrollView, StyleSheet, View, type HostInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/AppText';
import { BigButton } from '@/components/BigButton';
import { BuddyRoom } from '@/components/BuddyRoom';
import { HouseMap, peekRooms, RoomPill } from '@/components/HouseMap';
import { ChoiceButtons } from '@/components/ChoiceButtons';
import { INK } from '@/constants/artStyle';
import { GridPaper, NewDot, panelFace, pillFace, roundFace, TAB_TINTS } from '@/components/Chrome';
import { ItemPicture } from '@/components/ItemPicture';
import type { PrintJob } from '@/components/Printer3D';
import { PrinterPanel } from '@/components/PrinterPanel';
import { Backpack } from '@/components/Backpack';
import { FortPanel } from '@/components/FortPanel';
import { FORT_EXTRAS, FORT_ITEM, isFort, parseFortId } from '@/constants/fort';
import { hasFortExtra, nextFortExtra } from '@/utils/fort';
import { printId, PRINT_MS, PRINTER_ITEM, SPOOL_PRICE, findFilament, type FilamentId, type PrintToyId } from '@/constants/printer';
import { Confetti, Picked, SlideIn } from '@/components/Motion';
import { PopIn } from '@/components/PopIn';
import { Screen } from '@/components/Screen';
import { ToyBox } from '@/components/ToyBox';
import { Sticker } from '@/components/Sticker';
import { stickerText } from '@/constants/art';
import {
  CHALK_DRAWINGS,
  findCupboard,
  findBuiltInSeat,
  findRoomItem,
  FLOOR_COLORS,
  HOME_AREAS,
  inSeason,
  MONTH_NAMES,
  PICTURE_ITEM,
  PICTURE_KEY,
  ROOM_ITEM_GROUPS,
  ROOM_ITEMS,
  seasonOf,
  WALL_COLORS,
  type RoomItem,
  type Appliance,
  type RoomItemGroup,
} from '@/constants/room';
import { itemsIn, type ShopItem } from '@/constants/shop';
import {
  findWearable,
  type Wearable,
  HAIR_COLOR_NAMES,
  HAIR_COLORS,
  HAIR_STYLES,
  SKIN_TONES,
  WEAR_SLOTS,
  WEARABLES,
  type PersonLook,
  type WearSlot,
} from '@/constants/wardrobe';
import { colors, fontSizes, radius, spacing } from '@/constants/theme';
import { usePictures } from '@/store/paintings';
import { CompanyPills } from '@/components/CompanyPills';
import { useCompany } from '@/hooks/useCompany';
import { useDropBox } from '@/hooks/useDropBox';
import { useTownState } from '@/services/townSession';
import { useActiveProfile, useProfiles } from '@/store/profiles';
import type { Picture } from '@/utils/easel';
import { useSettings } from '@/store/settings';
import type { BuddySpot, Operation, Problem, Profile, RoomThing } from '@/types';
import {
  buddyCompanion,
  buddyHearts,
  buddyLevel,
  careToday,
  DAILY_PETS,
  DAILY_PLAY_HEARTS,
  DAILY_TREATS,
  giftForLevel,
  heartsToNextLevel,
  HEARTS_PER_LEVEL,
  MAX_BUDDY_LEVEL,
  TREAT_PRICE,
  type CareAction,
} from '@/utils/buddy';
import { dateKey } from '@/utils/dates';
import { atTheirFeet, isCompany, roomBeside } from '@/utils/homeCompany';
import { GUEST_ME, guestsOf, homeBuddiesOf } from '@/utils/homeVisit';
import { generate } from '@/utils/mathEngine';
import { BUDDY_KEY, buddiesHome, canRemoveRoom, FIXTURE_KEY, nextRoomPrice, roomName, thingLimit } from '@/utils/room';
import { giftName, parcelsWaiting } from '@/utils/parcels';
import { bagThings } from '@/utils/backpack';
import { tastesBad, DISHES } from '@/utils/kitchen';
import { createRng, pick, randomSeed } from '@/utils/seededRandom';
import { owns } from '@/utils/shop';
import { canWear, lookOf, moodOf, MOOD_EMOJI, MOOD_NAME, outfitOf } from '@/utils/wardrobe';
import { MOODS, type Mood } from '@/components/PersonFigure';
import { playSound } from '@/utils/soundEffects';
import { voiceOf, voiceSound } from '@/constants/sounds';
import { treeHouseCoinsReady } from '@/utils/treeHouse';

/** The tabs along the bottom; each opens a drawer over the home. */
/** What's said when a buddy is dropped into a built-in. */
const BUILT_IN_LINES: Record<string, (name: string) => string> = {
  inTub: (name) => `${name} hops in the bathtub. Tap it to turn on the water!`,
  onToilet: (name) => `${name} sits on the toilet. Tap it to flush when done!`,
  inBallPit: (name) => `${name} dives into the ball pit! Tap it to bounce.`,
  inTreeHouse: (name) => `${name} climbs up into the tree house! Tap it to go inside.`,
  onSwing1: (name) => `${name} sits on a swing. Tap the swings to push!`,
  onSwing2: (name) => `${name} sits on a swing. Tap the swings to push!`,
  onFort: (name) => `${name} climbs up the fort. Tap the slide to go down. Wheee!`,
  onTrampoline: (name) => `${name} bounces on the trampoline! Boing! Tap it for a super bounce.`,
  inCar: (name) => `${name} hops in the car. Tap it to start the engine! Vroom!`,
  inBed2: (name) => `${name} snuggles into bed. Night night! 💤`,
  bunkTop: (name) => `${name} climbs up to the top bunk. 💤`,
  bunkBottom: (name) => `${name} curls up in the bottom bunk. 💤`,
};

type Tab = 'care' | 'dress' | 'shop' | 'toys' | 'buddies' | 'paint';

/** Each tab has its own soft colour, so a drawer is easy to tell apart. */
const TABS: { id: Tab; emoji: string; name: string; tint: string }[] = [
  { id: 'care', emoji: '❤️', name: 'Care', tint: TAB_TINTS.red },
  { id: 'dress', emoji: '👕', name: 'Dress up', tint: TAB_TINTS.purple },
  { id: 'shop', emoji: '🛒', name: 'Shop', tint: TAB_TINTS.yellow },
  { id: 'toys', emoji: '🧺', name: 'Toys', tint: TAB_TINTS.green },
  { id: 'buddies', emoji: '🐾', name: 'Buddies', tint: TAB_TINTS.orange },
  { id: 'paint', emoji: '🎨', name: 'Paint', tint: TAB_TINTS.blue },
];

/** Questions in one game of fetch. */
const GAME_LENGTH = 5;
const GAME_OPERATIONS: Operation[] = ['add', 'subtract', 'multiply'];
/** How long the buddy's speech bubble stays up. */
const LINE_MS = 5000;

interface Game {
  problem: Problem;
  number: number;
  right: number;
  selected: number | null;
}

/**
 * The buddies' home, filling the screen. Tabs along the bottom open drawers to care for
 * the buddy, buy things, use the toy box, invite buddies over and paint.
 */
export function BuddyScreen() {
  const profile = useActiveProfile();
  const savedPictures = usePictures(profile?.id);
  const hungPictures = useMemo(() => {
    const out: Record<string, Picture> = {};
    for (const p of savedPictures) out[PICTURE_KEY + p.id] = p;
    return out;
  }, [savedPictures]);
  const { careForBuddy, equip, buyRoomItem, buildHomeRoom, renameHomeRoom, removeHomeRoom, moveInRoom, moveHomeRoom, setPlaced, paintRoom, setBuddyHome, wear, undress, setLook, setMood, takeOff, moveWearable } =
    useProfiles();
  const { kitchen, restock, openParcel, packThing, returnBorrowed } = useProfiles();
  const { buyFilament, printToy, recordPrinterCheck, setFortBlanket, claimTreeHouseCoins } = useProfiles();
  /** A folded blanket fort being set up (its thing key), and a built one open to play inside. */
  const [fortSetup, setFortSetup] = useState<string | null>(null);
  const [fortOpen, setFortOpen] = useState<string | null>(null);
  const fortExtras = useMemo(() => new Set(FORT_EXTRAS.filter((x) => hasFortExtra({ stars: profile?.stars ?? 0 }, x.id)).map((x) => x.id)), [profile?.stars]);
  /** The 3D printer whose panel is open (its thing key). */
  const [printerKey, setPrinterKey] = useState<string | null>(null);
  /** A print in progress: the toy is already in the room, hidden until the printer finishes it. */
  const [printing, setPrinting] = useState<{ printerKey: string; toyKey: string; job: PrintJob } | null>(null);
  const printTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** The backpack, for taking things to town and back. */
  const bag = useDropBox();
  const [bagNews, setBagNews] = useState({ n: 0, ok: true });
  const insets = useSafeAreaInsets();
  const homeTips = useSettings((s) => s.homeTips);
  const [line, setLine] = useState<string | null>(
    homeTips ? 'Tap doors to open them. Drag small things onto shelves, tables or a buddy to hold!' : null,
  );
  const [tab, setTab] = useState<Tab | null>(profile?.equipped.companion ? null : 'buddies');
  /** The tab the toy box opens: the last one used. */
  const lastTab = useRef<Tab>('toys');
  if (tab) lastTab.current = tab;
  // With a parcel waiting, the home opens at the front door.
  const [area, setArea] = useState(() => (parcelsWaiting(profile) ? Math.max(0, profile?.house.findIndex((r) => r.look === 'living') ?? 0) : 0));
  /** The middle of the screen, in rooms across the home; new things land there. */
  const viewAt = useRef<number | undefined>(undefined);
  /** The House map is open; `send` is a thing or buddy (piece key) being sent to another room. */
  const [map, setMap] = useState<{ send?: string } | null>(null);
  /** The room name button, where a dragged thing can be dropped to send it to another room. */
  const pillRef = useRef<HostInstance>(null);
  const pillBox = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const [game, setGame] = useState<Game | null>(null);
  /** Bumped to make the buddy hop and wave, and to throw confetti on a new level. */
  const [cheers, setCheers] = useState(0);
  const [party, setParty] = useState(0);
  /** Asks the home which buddy is under a spot on the screen, for dropping clothes on people. */
  const findBuddy = useRef<((pageX: number, pageY: number) => string | null) | null>(null);
  /** A piece of clothing being dragged from the Dress up tab, following the finger. */
  const [carried, setCarried] = useState<{ item: Wearable; x: number; y: number } | null>(null);
  const rng = useRef(createRng(randomSeed()));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** A face a buddy pulls for a moment on its own (eating, being given something), over its set one. */
  const [moment, setMoment] = useState<{ buddyId: string; mood: Mood } | null>(null);
  const momentTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Friends visiting this home: who is here from this phone (the buddies, and the player, who shows while friends are over). */
  const { myId } = useTownState();
  const [mySpot, setMySpot] = useState<BuddySpot | null>(null);
  const ownBuddies = profile ? homeBuddiesOf(profile).map((b) => (moment && b.id === moment.buddyId ? { ...b, mood: moment.mood } : b)) : [];
  const myself = profile ? guestsOf(profile, [], true).map((b) => ({ ...b, spot: mySpot ?? b.spot })) : [];
  const { pals } = useCompany(profile ? myId : undefined, [...ownBuddies, ...myself], profile?.name ?? '');
  const visitors = pals.flatMap((p) => p.tag ?? []).join(' and ');
  useEffect(() => {
    if (!visitors) return;
    playSound('ding');
    // The player comes to the door too, next to whoever is standing there.
    setMySpot((now) => now ?? roomBeside(myself[0].spot, [...ownBuddies, ...pals].map((b) => b.spot)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visitors]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      if (momentTimer.current) clearTimeout(momentTimer.current);
      if (printTimer.current) clearTimeout(printTimer.current);
    },
    [],
  );

  // Food that was eaten last time is back in the fridge, and yesterday's town things have gone back.
  const playerId = profile?.id;
  useEffect(() => {
    if (!playerId) return;
    returnBorrowed(playerId);
    restock(playerId);
  }, [playerId, restock, returnBorrowed]);

  /** Shows `steps` of faces on a buddy one after another (each for its ms), then its own face again. */
  const feel = (buddyId: string, ...steps: [Mood, number][]) => {
    if (momentTimer.current) clearTimeout(momentTimer.current);
    const next = (i: number) => {
      const step = steps[i];
      if (!step) {
        momentTimer.current = null;
        setMoment(null);
        return;
      }
      setMoment({ buddyId, mood: step[0] });
      momentTimer.current = setTimeout(() => next(i + 1), step[1]);
    };
    next(0);
  };

  useEffect(() => {
    if (!line) return;
    const hide = setTimeout(() => setLine(null), LINE_MS);
    return () => clearTimeout(hide);
  }, [line]);

  if (!profile) {
    return (
      <Screen>
        <Text style={styles.line}>Pick a player first.</Text>
      </Screen>
    );
  }

  const owned = itemsIn('companion').filter((item) => owns(profile, item));

  if (owned.length === 0) {
    return (
      <Screen>
        <Text style={styles.big}>🐾</Text>
        <Text style={styles.line}>
          You don't have a buddy yet. Buddies cheer you on while you play, and you can pet them,
          give them treats and play games with them here.
        </Text>
        <BigButton
          label="🛍️ Find a buddy in the Shop"
          color={colors.primary}
          onPress={() => router.push('/shop')}
        />
      </Screen>
    );
  }

  const buddyId = profile.equipped.companion;
  const homeBuddies = [...ownBuddies, ...(pals.length ? myself : []), ...pals];
  const companion = buddyCompanion(profile);
  const nameOf = (id: string) => homeBuddies.find((b) => isCompany(b.id) && b.id === id)?.name ?? owned.find((item) => item.id === id)?.name ?? 'Buddy';
  const name = buddyId ? nameOf(buddyId) : 'Buddy';
  const hearts = buddyHearts(profile, buddyId);
  const level = buddyLevel(hearts);
  const month = new Date().getMonth();
  const house = profile.house;
  const here = Math.min(area, house.length - 1);
  const areaName = house[here] ? roomName(house[here]).toLowerCase() : 'room';


  const say = (text: string) => {
    setLine(text);
    // With the words off, a screen reader still says them.
    if (!homeTips) AccessibilityInfo.announceForAccessibility?.(text);
  };
  /** What is being sent to another room: "teddy bear", or a buddy's name. */
  const sendName = (key: string, start = false) => {
    if (key.startsWith(BUDDY_KEY)) return nameOf(key.slice(BUDDY_KEY.length));
    const what = findRoomItem(profile.room.things.find((t) => t.key === key)?.itemId ?? '')?.name.toLowerCase() ?? 'thing';
    return start ? `The ${what}` : what;
  };
  const home = buddiesHome(profile);
  /** Puts a buddy somewhere. The player is only here while friends are over, and friends move themselves, so neither is saved. */
  const placeSomeone = (id: string, place: BuddySpot) => {
    if (id === GUEST_ME) setMySpot({ x: place.x, y: place.y, ...(place.on ? { on: place.on } : {}) });
    else if (!isCompany(id)) moveInRoom(profile.id, BUDDY_KEY + id, place);
  };

  /** Makes another buddy the one you're with. The one before stays home where it stood. */
  const switchTo = (id: string) => {
    if (id === buddyId) return;
    const before = home.find((b) => b.id === buddyId);
    if (before) moveInRoom(profile.id, BUDDY_KEY + before.id, before.spot);
    equip(profile.id, id);
    setBuddyHome(profile.id, id, true, here, viewAt.current);
    say(`${nameOf(id)} is with you now!`);
  };

  const doCare = (action: CareAction, happy: string) => {
    const result = careForBuddy(profile.id, action);
    if (result.ok) {
      if (result.levelUp) {
        setCheers((n) => n + 1);
        setParty((n) => n + 1);
        playSound('reward');
        const reached = buddyLevel(result.hearts);
        const gift = giftForLevel(reached);
        say(`🎉 ${name} reached Level ${reached}!${gift ? ` Look, a new ${gift}!` : ''}`);
      } else {
        say(happy);
      }
      // Eating a treat pulls a silly yum face; a pet makes it beam.
      if (action === 'treat' && buddyId) playSound(voiceSound(voiceOf(homeBuddies.find((b) => b.id === buddyId)?.person?.look), 'Yum'));
      if (buddyId) feel(buddyId, action === 'treat' ? ['silly', 2200] : ['happy', 1800]);
      return true;
    }
    if (result.reason === 'coins') say(`A treat costs ${TREAT_PRICE} coins. Play a round to earn more!`);
    else if (result.reason === 'tired' && action !== 'play') {
      say(`${name} is happy for today. Come back tomorrow!`);
    }
    return false;
  };

  const newProblem = () =>
    generate(pick(rng.current, GAME_OPERATIONS), profile.lastDifficulty, rng.current);

  const answer = (choice: number) => {
    if (!game || game.selected !== null) return;
    const right = choice === game.problem.answer;
    playSound(right ? 'correct' : 'wrong');
    if (right) {
      setCheers((n) => n + 1);
      const cheer = companion ? companion.cheers[game.number % companion.cheers.length] : 'Yes!';
      if (!doCare('play', `❤️ ${cheer}`)) say(`${cheer} (Hearts from games are full for today.)`);
    } else {
      say(companion ? companion.comforts[game.number % companion.comforts.length] : 'Nice try!');
    }
    const next: Game = { ...game, selected: choice, right: game.right + (right ? 1 : 0) };
    setGame(next);
    timer.current = setTimeout(() => {
      if (next.number + 1 >= GAME_LENGTH) {
        setGame(null);
        say(`Fetch is over! You got ${next.right} out of ${GAME_LENGTH}. Woo-hoo!`);
      } else {
        setGame({ problem: newProblem(), number: next.number + 1, right: next.right, selected: null });
      }
    }, 1100);
  };

  const tapThing = (key: string) => {
    const thing = profile.room.things.find((t) => t.key === key);
    const item = thing && findRoomItem(thing.itemId);
    if (!thing || !item) return;
    const what = item.name.toLowerCase();
    if (tab === 'toys') {
      setPlaced(profile.id, key, false, here);
      say(`The ${what} went in the toy box.`);
      return;
    }
    if (isFort(item.id)) {
      if (game) return;
      setTab(null);
      setPrinterKey(null);
      if (item.id === FORT_ITEM) {
        setFortSetup(key);
        say(`${name} found chairs and a big blanket. Let's build a fort!`);
      } else {
        setFortSetup(null);
        setFortOpen(key);
      }
      return;
    }
    if (item.id === PRINTER_ITEM) {
      if (game) return;
      setTab(null);
      setFortSetup(null);
      setPrinterKey(key);
      if (printing?.printerKey === key) say('Whirr, whirr! The printer is still printing. Watch it build!');
      else say(`${name} looks at the 3D printer. What should we print?`);
      return;
    }
    const holder = thing.on?.startsWith(BUDDY_KEY) ? nameOf(thing.on.slice(BUDDY_KEY.length)) : null;
    if (item.light) say(`Click! ${stickerText(item.emoji)}`);
    else if (item.says) say(`${holder ?? name} ${item.says}! ${item.fx ?? ''}`);
    else if (holder) say(`${holder} holds the ${what} tight.`);
    else if (item.id === PICTURE_ITEM) say(`${name} loves your picture! 🎨`);
    else say(`${name} likes the ${what}! ${stickerText(item.emoji)}`);
  };

  const tapBuddy = (id: string) => {
    if (id === GUEST_ME) return say("That's you! Drag yourself anywhere, even onto a seat.");
    if (isCompany(id)) return say(`${nameOf(id)} says hi! 👋`);
    if (id !== buddyId) return switchTo(id);
    if (careToday(profile, dateKey()).pets < DAILY_PETS) doCare('pet', `❤️ ${name} loves that!`);
    else say(`${name} waves at you! 👋`);
  };

  const buy = (itemId: string) => {
    const item = findRoomItem(itemId);
    const result = buyRoomItem(profile.id, itemId, here, viewAt.current);
    if (result.ok) {
      playSound('reward');
      say(`${stickerText(item?.emoji ?? '')} New ${item?.name.toLowerCase()} in the ${areaName}! Drag it where you like.`);
    } else if (result.reason === 'coins' && item) {
      say(`You need ${item.price - profile.coins} more coins for the ${item.name.toLowerCase()}.`);
    } else if (result.reason === 'full') {
      say('The house is full! Put something in the toy box first.');
    } else if (result.reason === 'season' && item?.month !== undefined) {
      say(`That one is only in the shop in ${MONTH_NAMES[item.month]}.`);
    }
  };

  const startPrint = (toy: PrintToyId, filament: FilamentId, history: Parameters<typeof recordPrinterCheck>[1]) => {
    if (!printerKey) return;
    const learned = recordPrinterCheck(profile.id, history);
    const result = printToy(profile.id, printerKey, toy, filament);
    if (!result.ok) {
      if (result.reason === 'full') say('The house is full! Put something in the toy box first.');
      else if (result.reason === 'noPrinter') say('Take the printer out of the toy box first.');
      else if (result.reason === 'filament') say(`You need more filament. A spool is ${SPOOL_PRICE} coins.`);
      return;
    }
    const what = findRoomItem(printId(toy, filament))?.name.toLowerCase() ?? 'toy';
    setPrinterKey(null);
    setPrinting({ printerKey, toyKey: result.key, job: { toy, filament, startedAt: Date.now() } });
    playSound('correct');
    say(`Whirr, whirr! The printer is making a ${what}, one layer at a time...`);
    // The buddy watches, amazed, then happy.
    if (buddyId) feel(buddyId, ['surprised', 1500], ['happy', PRINT_MS - 1500]);
    if (printTimer.current) clearTimeout(printTimer.current);
    printTimer.current = setTimeout(() => {
      printTimer.current = null;
      setPrinting(null);
      setParty((n) => n + 1);
      playSound('reward');
      const stars = learned > 0 ? ` You learned a new skill too: +${learned * 5} ⭐!` : '';
      say(`Ding! Your ${what} is ready! Drag it anywhere.${stars}`);
    }, PRINT_MS);
  };

  const loloSpot = hidingAt(profile, dateKey());
  const loloHome = loloSpot?.kind === 'home' ? loloSpot : null;
  const careNow = careToday(profile, dateKey());
  const careWaiting = !!buddyId && careNow.pets === 0 && careNow.treats === 0 && careNow.playHearts === 0;
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={styles.full}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.roomWrap}>
        <BuddyRoom
          room={profile.room}
          buddies={homeBuddies}
          lolo={loloHome}
          loloInTank={livesInTank(profile) && foundToday(profile, dateKey())}
          house={house}
          area={here}
          findBuddy={findBuddy}
          onDropAway={(key, pageX, pageY) => {
            if (!tab && !game && !key.startsWith(BUDDY_KEY) && bag.hit(pageX, pageY)) {
              const what = sendName(key);
              const result = packThing(profile.id, key);
              setBagNews((b) => ({ n: b.n + 1, ok: result.ok }));
              playSound(result.ok ? 'zip' : 'boing');
              if (result.ok) say(`The ${what} is in the backpack.`);
              else if (result.reason === 'full') say('The backpack is full! Tap it to take something out.');
              else say(`The ${what} is too big for the backpack.`);
              return result.ok;
            }
            const b = pillBox.current;
            if (!b || pageX < b.x - 8 || pageX > b.x + b.w + 8 || pageY < b.y - 8 || pageY > b.y + b.h + 8) return false;
            setTab(null);
            setMap({ send: key });
            return true;
          }}
          onAreaChange={setArea}
          onView={(at) => {
            viewAt.current = at;
          }}
          season={seasonOf(month)}
          tidying={tab === 'toys'}
          onPlaceThing={(key, to) => {
            const place = atTheirFeet(to, isCompany);
            moveInRoom(profile.id, key, place);
            const item = findRoomItem(profile.room.things.find((t) => t.key === key)?.itemId ?? '');
            const what = item?.name.toLowerCase() ?? 'thing';
            if (place.in) say(`The ${what} is in the ${findCupboard(place.in)?.name ?? 'cupboard'}.`);
            else if (place.on?.startsWith(BUDDY_KEY)) {
              const holder = place.on.slice(BUDDY_KEY.length);
              say(`${nameOf(holder)} is holding the ${what}!`);
              // Given something: a surprised face, then a big smile.
              feel(holder, ['surprised', 900], ['happy', 1800]);
            }
          }}
          onPlaceBuddy={(id, place) => {
            placeSomeone(id, place);
            const builtIn = place.on?.startsWith(FIXTURE_KEY) ? findBuiltInSeat(place.on.slice(FIXTURE_KEY.length)) : undefined;
            const seat = place.on && findRoomItem(profile.room.things.find((t) => t.key === place.on)?.itemId ?? '');
            if (builtIn) say(BUILT_IN_LINES[builtIn.id]?.(nameOf(id)) ?? `${nameOf(id)} is in the ${builtIn.name}.`);
            else if (seat) say(seat.sleep ? `${nameOf(id)} is having a nap. 💤` : `${nameOf(id)} sits on the ${seat.name.toLowerCase()}.`);
          }}
          onTapThing={tapThing}
          onTapBuddy={tapBuddy}
          onKitchen={(act) => kitchen(profile.id, act)}
          onEat={(id, thing, last) => {
            const what = thing.dish ? DISHES[thing.dish].name.toLowerCase() : findRoomItem(thing.itemId)?.name.toLowerCase() ?? 'food';
            const bad = tastesBad(thing);
            // Burnt food and goo are funny, not upsetting.
            if (bad) feel(id, ['surprised', 900], ['silly', 1800]);
            else feel(id, last ? ['silly', 2200] : ['happy', 1200]);
            say(bad ? `${nameOf(id)} tries the ${thing.cook === 'burnt' ? `burnt ${what}` : what}. Yuck! 😝` : last ? `${nameOf(id)} finished the ${what}. Yum! 😋` : `${nameOf(id)} tries the ${what}.`);
          }}
          pictures={hungPictures}
          onToggle={(what, open) => {
            if (!open) return;
            if (what === 'fridge' || what === 'freezer') say(`Brrr, the ${what} is cold! Drag food onto the shelves.`);
            else if (what === 'oven') say('The oven is warm. Bake something in it!');
            else if (what === 'cupboard' || what === 'wardrobe') say(`Drag small things onto the ${what} shelves.`);
            else if (what === 'door') say(`${name} peeks outside. Hello, world!`);
            else if (what !== 'curtains') say(`Drag small things into the ${what}.`);
          }}
          cheer={buddyId ? { buddyId, n: cheers } : undefined}
          printing={printing}
          onTapGadget={(g, on) => {
            if (g.lightSwitch) say(on ? 'Lights on! 💡' : g.fx ? `Party time! ${g.fx}` : 'Lights off. Night night! 🌙');
            else if (g.glow) say(on ? `${name} turns on the ${g.name}. ✨` : `${name} turns off the ${g.name}.`);
            else if (g.says) say(`${name} ${g.says}! ${g.fx ?? ''}`);
          }}
          onWash={(on, done) => {
            if (done) say('Ding! The washing is all clean. ✨');
            else say(on ? `${name} starts the washing machine. Swish, swish! 🫧` : 'The washing machine stops.');
          }}
          onTapAppliance={(a, on, step, inside) => {
            const who = inside.length ? nameOf(inside[0]) : null;
            if (who && a.kind === 'tub') return say(on ? `${who} has a bubble bath! 🫧` : `${who} is all clean and sparkly! ✨`);
            if (who && a.kind === 'toilet' && !on) return say(`${who} flushes. Whoosh! Now wash your hands. 🧼`);
            if (who && a.kind === 'ballPit' && on) return say(`${who} bounces in the balls! Boing, boing!`);
            if (a.kind === 'playScape') return say(who ? `${who} slides down the slide! Wheee! 🛝` : 'Drag a buddy up onto the fort, then tap the slide!');
            if (a.kind === 'trampoline') return say(who ? `Super bounce! ${who} jumps sky high! ⭐` : 'Boing! Drag a buddy onto the trampoline to bounce.');
            if (who && a.kind === 'swingSet' && on) return say(`Wheee! ${who} swings up high!`);
            if (who && (a.kind === 'bed' || a.kind === 'bunkBed')) return say(on ? `${who} jumps on the bed! Boing, boing!` : `${who} lies down for a nap. 💤`);
            if (who && a.kind === 'car' && on) return say(`${who} drives the car. Beep beep! 🚗`);
            const lines: Record<Appliance['kind'], [string, string]> = {
              fireplace: [`${name} lights a cozy fire. So warm!`, 'The fire is out.'],
              tv: [`${name} turns on the TV. Show time!`, 'TV off.'],
              tub: [`${name} turns on the shower. Splish, splash!`, 'Shower off. All clean!'],
              toilet: ['Lid up!', `${name} flushes the toilet. Whoosh!`],
              ballPit: [`${name} jumps in the ball pit! Boing!`, 'The balls settle down.'],
              chalkboard: [`${name} draws a ${CHALK_DRAWINGS[step]}!`, 'Wiped clean!'],
              microwave: [`${name} heats a snack. Ding!`, 'The microwave stops.'],
              dishwasher: ['The dishwasher is washing the dishes. Swish!', 'The dishes are clean!'],
              aquarium: [`${name} feeds the fish. Blub, blub!`, 'The fish settle down.'],
              fan: [`${name} turns on the fan. Whoosh, so breezy!`, 'The fan slows down.'],
              treeHouse: [`${name} climbs into the tree house!`, ''],
              swingSet: ['The swings are swinging. Wheee!', 'The swings slow down.'],
              playScape: ['', ''],
              trampoline: ['', ''],
              computer: [`${name} turns on the computer. 3 + 4 = 7!`, 'Computer off.'],
              globe: [`${name} spins the globe. Round and round the world! 🌍`, 'The globe stops.'],
              garageDoor: ['The garage door rolls up. Hello, outside!', 'The garage door rolls down.'],
              car: [`${name} starts the car. Vroom, vroom! 🚗`, 'The engine stops.'],
              bed: [`${name} bounces on the bed! Boing!`, 'The bed is all neat again.'],
              bunkBed: [`${name} bounces on the bunk beds! Boing!`, 'The bunk beds settle down.'],
              starLamp: ['Stars on the walls! Turn off the lights to see them shine. ✨', 'The star lamp is off.'],
            };
                    say(lines[a.kind][on ? 0 : 1]);
          }}
          onNight={(night) => say(night ? 'Night time in the backyard. Look, fireflies! ✨' : 'Good morning, sunshine! ☀️')}
          fort={fortOpen ? { key: fortOpen, extras: fortExtras, next: nextFortExtra(profile) } : null}
          fortFlag={fortExtras.has('tunnel')}
          onCloseFort={() => setFortOpen(null)}
          onFortBlanket={(key, blanket) => {
            if (setFortBlanket(profile.id, key, blanket).ok) playSound('reward');
          }}
          onFort={(e, inside) => {
            const who = inside.length ? nameOf(inside[0]) : name;
            if (e.kind === 'open') say(inside.length ? `Welcome to the fort, ${who}! Shh, it's a secret hideout. 🤫` : 'The blanket fort! Tap "Call the buddies in" to bring everyone inside.');
            else if (e.kind === 'callIn') say('Everybody crawl in! 🧸');
            else if (e.kind === 'pillows') say(`${who} jumps into the pillow pile! Floomp! 🪶`);
            else if (e.kind === 'book') say(`${who} reads ${e.story} by flashlight. 📖`);
            else if (e.kind === 'cocoa') say(`${who} sips hot cocoa. Mmm, cozy! ☕`);
            else if (e.kind === 'flashlight') say(e.on ? 'Click! Drag on the blanket to shine the flashlight around. 🔦' : 'Flashlight off.');
            else if (e.kind === 'puppet') say(`Look! A shadow puppet of ${e.name}! 🤚`);
            else if (e.kind === 'lights') say(e.on ? 'Twinkle, twinkle! ✨' : 'Lights off. Extra cozy! 🌙');
            else if (e.kind === 'sleep') say(e.on ? 'Sleepover time! Night night, everyone. 💤' : 'Good morning, fort friends! ☀️');
            else if (e.kind === 'wobble') say('The tent pole wobbles... careful! 😬');
            else if (e.kind === 'collapse') {
              playSound('wrong');
              say(`Oh no! The blanket fell down on ${inside.length ? 'everyone' : 'the pillows'}! 😂`);
            } else if (e.kind === 'rebuild') say('Clip, clip! The fort is back up. 🧷');
            else if (e.kind === 'blanket') say(`New blanket: ${e.name}! 🎨`);
            else if (e.kind === 'out') say(`${who} crawls out of the fort.`);
          }}
          parcels={parcelsWaiting(profile)}
          onOpenParcel={(spot) => {
            const result = openParcel(profile.id, spot);
            if (!result.ok) {
              if (result.reason === 'full') {
                // Show the toy box, where there's room to be made.
                setTab('toys');
                say('The house is full! Put something away, then open your parcel.');
              }
              return;
            }
            setParty((n) => n + 1);
            playSound('reward');
            if (buddyId) feel(buddyId, ['surprised', 900], ['happy', 1800]);
            say(result.gift.kind === 'wear' ? `Something to wear: ${giftName(result.gift)}! ${name} puts it on.` : `You unwrapped: ${giftName(result.gift)}!`);
          }}
          treeHouseCoins={treeHouseCoinsReady(profile, dateKey())}
          onTreeHouse={(e, inside) => {
            const who = inside.length ? nameOf(inside[0]) : name;
            if (e.kind === 'open') say(inside.length ? `Welcome to the tree house, ${who}! 🌳` : 'The tree house! Tap "Call the buddies up" to bring everyone in.');
            else if (e.kind === 'callUp') say('Everybody up the ladder! 🪜');
            else if (e.kind === 'telescope') say(`${who} looks through the telescope and sees ${e.sight}! 🔭`);
            else if (e.kind === 'chest') {
              const coins = e.open ? claimTreeHouseCoins(profile.id) : 0;
              if (coins) setParty((n) => n + 1);
              say(
                !e.open
                  ? 'The treasure is safe for next time.'
                  : coins
                    ? `${who} opens the treasure chest and finds ${coins} coins! 🪙`
                    : `${who} opens the treasure chest and finds ${e.treasure}! ✨ Come back tomorrow for more coins.`,
              );
            }
            else if (e.kind === 'lights') say(e.on ? 'Twinkle, twinkle! ✨' : 'Lights off. Spooky hideout! 🔦');
            else if (e.kind === 'bucket') say(`${who} pulls up the bucket. It has ${e.snack}! Yum! 😋`);
            else if (e.kind === 'down') say(`${who} climbs back down the ladder.`);
            else if (e.kind === 'bag') {
              const sleeper = e.who ? nameOf(e.who) : who;
              say(
                e.action === 'unroll'
                  ? 'Sleeping bag rolled out. Drag someone onto it to tuck them in! 🛌'
                  : e.action === 'rollUp'
                    ? 'Sleeping bag rolled up.'
                    : e.action === 'in'
                      ? `${sleeper} wriggles into the sleeping bag. So cozy! 🛌`
                      : `${sleeper} hops out of the sleeping bag!`,
              );
            } else if (e.kind === 'sleepover') say('Sleepover! Goodnight, everyone! 🌙');
            else if (e.kind === 'wakeUp') say('Good morning! Big stretch! ☀️');
          }}
        />
        <Confetti burst={party} />

        <View style={[styles.top, { paddingTop: insets.top + spacing.sm }]} pointerEvents="box-none">
          <View style={styles.topRow} pointerEvents="box-none">
            <Pressable
              onPress={back}
              accessibilityRole="button"
              accessibilityLabel="Back"
              style={({ pressed }) => [styles.round, pressed && styles.pressed]}
            >
              <Text style={styles.roundText}>⬅️</Text>
            </Pressable>
            <RoomPill
              room={house[here]}
              slot={here}
              count={house.length}
              onGo={(i) => setArea(Math.max(0, Math.min(house.length - 1, i)))}
              onOpen={() => setMap({})}
              pillRef={pillRef}
              onPillLayout={() =>
                pillRef.current?.measureInWindow((x, y, w, h) => {
                  pillBox.current = { x, y, w, h };
                })
              }
            />
            <View style={styles.coins}>
              <Text style={styles.coinText} numberOfLines={1} accessibilityLabel={`${profile.coins} coins`}>
                {`🪙 ${profile.coins}`}
              </Text>
            </View>
          </View>
          {homeTips ? (
            <View style={styles.tagRow}>
              {buddyId ? (
                <View style={styles.tag}>
                  <Text style={styles.tagText}>
                    {name} · Lv {level} · ❤️ {hearts}
                  </Text>
                </View>
              ) : null}
            </View>
          ) : null}
          <CompanyPills pals={pals} onGo={(slot) => setArea(Math.min(house.length - 1, slot))} />
          {line && homeTips ? (
            <View style={styles.bubble}>
              <Text style={styles.bubbleText} accessibilityLiveRegion="polite">
                {line}
              </Text>
            </View>
          ) : null}
        </View>

        {game || tab || printerKey || fortSetup ? (
          <SlideIn key={game ? 'game' : printerKey ? 'printer' : fortSetup ? 'fort' : tab ?? ''} style={styles.drawer}>
            <GridPaper />
            {line && !homeTips ? <Text style={styles.drawerLine}>{line}</Text> : null}
            {game ? (
              <View style={styles.game}>
                <Text style={styles.hint}>
                  Fetch! Question {game.number + 1} of {GAME_LENGTH}
                </Text>
                <Text style={styles.problem}>{game.problem.prompt} = ?</Text>
                <ChoiceButtons
                  choices={game.problem.choices}
                  selected={game.selected}
                  answer={game.problem.answer}
                  onSelect={answer}
                />
              </View>
            ) : null}
            {!game && fortSetup ? (
              <FortPanel
                profile={profile}
                say={say}
                onClose={() => setFortSetup(null)}
                onBuilt={(history) => {
                  const key = fortSetup;
                  setFortSetup(null);
                  const learned = recordPrinterCheck(profile.id, history);
                  if (!setFortBlanket(profile.id, key, 'stars').ok) return say('Take the fort out of the toy box first.');
                  setParty((n) => n + 1);
                  playSound('reward');
                  const stars = learned > 0 ? ` You learned a new skill too: +${learned * 5} ⭐!` : '';
                  say(`Ta-da! The blanket fort is up! Drag a buddy to the door, then tap the fort to go inside.${stars}`);
                }}
              />
            ) : null}
            {!game && !fortSetup && printerKey ? (
              <PrinterPanel
                profile={profile}
                busy={!!printing}
                say={say}
                onClose={() => setPrinterKey(null)}
                onBuySpool={(filament) => {
                  const r = buyFilament(profile.id, filament);
                  const f = findFilament(filament);
                  if (r.ok) {
                    playSound('reward');
                    say(`🧵 New ${f?.name.toLowerCase()} spool! That's 3 more toys.`);
                  } else if (r.reason === 'coins') say(`A spool costs ${SPOOL_PRICE} coins. Play a round to earn more!`);
                }}
                onPrint={startPrint}
              />
            ) : null}
            {!game && !printerKey && !fortSetup && tab === 'care' ? (
              <CareDrawer
                profile={profile}
                name={name}
                treat={companion?.treat ?? '🍪'}
                hasBuddy={!!companion}
                mood={buddyId ? moodOf(profile, buddyId) : 'smile'}
                onMood={(mood) => {
                  if (!buddyId) return;
                  setMood(profile.id, buddyId, mood);
                  say(`${name} feels ${MOOD_NAME[mood].toLowerCase()}. ${MOOD_EMOJI[mood]}`);
                }}
                onPet={() => doCare('pet', `❤️ ${name} loves that!`)}
                onTreat={() => doCare('treat', `❤️❤️ Yum! ${companion?.treat ?? ''} ${name} says thank you!`)}
                onFetch={() => {
                  say(`${name} wants to play! Answer to throw the ball.`);
                  setGame({ problem: newProblem(), number: 0, right: 0, selected: null });
                }}
              />
            ) : null}
            {!game && !printerKey && !fortSetup && tab === 'dress' ? (
              <DressDrawer
                profile={profile}
                name={name}
                buddyId={buddyId}
                onWear={(wearableId) => {
                  if (!buddyId) return;
                  const item = findWearable(wearableId);
                  const wasOn = Object.values(outfitOf(profile, buddyId)).includes(wearableId);
                  const result = wear(profile.id, buddyId, wearableId);
                  if (result.ok && item) {
                    if (!profile.wardrobe.includes(wearableId)) playSound('reward');
                    say(wasOn ? `${name} took off the ${item.name.toLowerCase()}.` : `${name} looks great in the ${item.name.toLowerCase()}! ${item.emoji}`);
                  } else if (!result.ok && result.reason === 'coins' && item) {
                    say(`You need ${item.price - profile.coins} more coins for the ${item.name.toLowerCase()}.`);
                  }
                }}
                onLook={(change) => buddyId && setLook(profile.id, buddyId, change)}
                onCarry={setCarried}
                onTakeOff={(wearableId) => {
                  if (!buddyId) return;
                  const item = findWearable(wearableId);
                  takeOff(profile.id, buddyId, wearableId);
                  if (item) say(`${name} took off the ${item.name.toLowerCase()}. It's in your wardrobe.`);
                }}
                onDropOn={(wearableId, pageX, pageY) => {
                  if (!buddyId) return;
                  const item = findWearable(wearableId);
                  const target = findBuddy.current?.(pageX, pageY) ?? null;
                  if (!item || !target || target === buddyId || isCompany(target)) {
                    say('Drop it on one of the people to give it to them!');
                    return;
                  }
                  const result = moveWearable(profile.id, buddyId, target, wearableId);
                  if (result.ok) {
                    playSound('reward');
                    say(
                      result.swapped
                        ? `${nameOf(target)} wears the ${item.name.toLowerCase()} now, and ${name} got the ${findWearable(result.swapped)?.name.toLowerCase() ?? 'old one'}.`
                        : `${nameOf(target)} is wearing the ${item.name.toLowerCase()} now!`,
                    );
                  } else if (result.reason === 'cannotWear') {
                    say(`${nameOf(target)} can't wear ${item.name.toLowerCase()}.`);
                  }
                }}
                onUndress={() => {
                  if (!buddyId) return;
                  undress(profile.id, buddyId);
                  say(`${name} is back to just fur.`);
                }}
              />
            ) : null}
            {!game && !printerKey && !fortSetup && tab === 'shop' ? (
              <ShopDrawer
                coins={profile.coins}
                month={month}
                areaId={house[here]?.look ?? 'living'}
                roomTitle={areaName}
                full={profile.room.things.length >= thingLimit(profile)}
                onBuy={buy}
              />
            ) : null}
            {!game && !printerKey && !fortSetup && tab === 'toys' ? (
              <ToyDrawer
                stored={profile.room.things.filter((t) => !t.placed && !t.packed)}
                areaName={areaName}
                onTakeOut={(key) => setPlaced(profile.id, key, true, here, viewAt.current)}
              />
            ) : null}
            {!game && !printerKey && !fortSetup && tab === 'buddies' ? (
              <BuddiesDrawer
                profile={profile}
                buddies={owned}
                isHome={(id) => home.some((b) => b.id === id)}
                using={buddyId}
                onPick={switchTo}
                onHome={(id, atHome) => {
                  setBuddyHome(profile.id, id, atHome, here, viewAt.current);
                  say(atHome ? `${nameOf(id)} came over to play!` : `${nameOf(id)} went off for a nap. 💤`);
                }}
              />
            ) : null}
            {!game && !printerKey && !fortSetup && tab === 'paint' ? (
              <PaintDrawer
                paint={profile.room.paint[here] ?? { wall: 0, floor: 0 }}
                areaName={areaName}
                onPaint={(part, color) => paintRoom(profile.id, part, color, here)}
                onRooms={() => {
                  setTab(null);
                  setMap({});
                }}
              />
            ) : null}
          </SlideIn>
        ) : (
          <View style={styles.toyBox} pointerEvents="box-none">
            <Backpack
              things={bagThings(profile)}
              drop={bag}
              news={bagNews}
              onTakeOut={(key) => {
                setPlaced(profile.id, key, true, here, viewAt.current);
                say(`${sendName(key, true)} is out of the backpack.`);
              }}
            />
            <ToyBox
              dot={careWaiting}
              onPress={() => {
                setLine(null);
                setTab(lastTab.current);
              }}
            />
          </View>
        )}
      </View>

      {tab || game ? <View style={[styles.tabs, { paddingBottom: Math.max(insets.bottom, spacing.xs) }]}>
        {/* A red dot on Care until the buddy has had some love today. */}
        {TABS.map((t) => {
          const on = tab === t.id && !game;
          return (
            <Pressable
              key={t.id}
              onPress={() => {
                if (game) return;
                setPrinterKey(null);
                setFortSetup(null);
                setTab(on ? null : t.id);
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: on, disabled: !!game }}
              style={({ pressed }) => [styles.tab, on && [styles.tabOn, { backgroundColor: t.tint }], pressed && styles.pressed]}
            >
              <Picked on={on} ring="transparent" grow={1.25}>
                <View style={[styles.tabIcon, { backgroundColor: t.tint }]}>
                  <Text style={styles.tabEmoji}>{t.emoji}</Text>
                  {t.id === 'care' && careWaiting ? <NewDot /> : null}
                </View>
              </Picked>
              <Text style={[styles.tabName, on && styles.tabNameOn]} numberOfLines={1}>
                {t.name}
              </Text>
            </Pressable>
          );
        })}
        <Pressable
          onPress={() => setTab(null)}
          disabled={!!game}
          accessibilityRole="button"
          accessibilityLabel="Close the toy box"
          style={({ pressed }) => [styles.tab, styles.closeTab, pressed && styles.pressed]}
        >
          <Text style={styles.closeText}>✕</Text>
        </Pressable>
      </View> : <View style={{ height: insets.bottom }} />}
      {carried ? (
        <View
          pointerEvents="none"
          style={[styles.ghost, { left: carried.x - 36, top: carried.y - 80 }]}
        >
          <WearableFace item={carried.item} />
        </View>
      ) : null}
      {map ? (
        <HouseMap
          house={house}
          paint={profile.room.paint}
          peeks={peekRooms(house, profile.room, homeBuddies)}
          current={here}
          sending={map.send ? sendName(map.send) : undefined}
          onClose={() => setMap(null)}
          onPick={(slot) => {
            const send = map.send;
            setMap(null);
            setArea(slot);
            if (!send) return;
            // Sent to another room: it stands on that room's floor, near the middle.
            const x = slot + 0.18 + Math.random() * 0.12;
            if (send.startsWith(BUDDY_KEY)) placeSomeone(send.slice(BUDDY_KEY.length), { x, y: 0.92 });
            else moveInRoom(profile.id, send, { x, y: 0.88 });
            say(`${sendName(send, true)} went to the ${house[slot] ? roomName(house[slot]).toLowerCase() : 'room'}!`);
          }}
          edit={
            map.send
              ? undefined
              : {
                  coins: profile.coins,
                  price: nextRoomPrice(profile),
                  canRemove: (slot) => canRemoveRoom(profile, slot),
                  onBuild: (kind, roomTitle) => {
                    const r = buildHomeRoom(profile.id, kind, roomTitle);
                    if (!r.ok) return r.reason;
                    playSound('reward');
                    setParty((n) => n + 1);
                    say(`You built the ${roomName(r.room).toLowerCase()}! ${name} can't wait to decorate it.`);
                    return 'ok';
                  },
                  onMove: (from, to) => {
                    moveHomeRoom(profile.id, from, to);
                    if (here === from) setArea(to);
                    else if (from < here && to >= here) setArea(here - 1);
                    else if (from > here && to <= here) setArea(here + 1);
                  },
                  onRename: (slot, roomTitle) => renameHomeRoom(profile.id, slot, roomTitle),
                  onRemove: (slot) => {
                    const gone = house[slot];
                    removeHomeRoom(profile.id, slot);
                    if (here >= slot) setArea(Math.max(0, here - 1));
                    if (gone) say(`The ${roomName(gone).toLowerCase()} is gone. Everything in it went to the toy box.`);
                  },
                }
          }
        />
      ) : null}
    </View>
  );
}

interface CareDrawerProps {
  profile: Profile;
  name: string;
  treat: string;
  hasBuddy: boolean;
  /** The face the buddy is set to, and setting a new one. */
  mood: Mood;
  onMood: (mood: Mood) => void;
  onPet: () => void;
  onTreat: () => void;
  onFetch: () => void;
}

function CareDrawer({ profile, name, treat, hasBuddy, mood, onMood, onPet, onTreat, onFetch }: CareDrawerProps) {
  if (!hasBuddy) return <Text style={styles.hint}>Pick a buddy in 🐾 Buddies first.</Text>;
  const hearts = buddyHearts(profile, profile.equipped.companion);
  const level = buddyLevel(hearts);
  const toNext = heartsToNextLevel(hearts);
  const nextGift = giftForLevel(level + 1);
  const care = careToday(profile, dateKey());
  const petsLeft = DAILY_PETS - care.pets;
  const treatsLeft = DAILY_TREATS - care.treats;
  const playHeartsLeft = DAILY_PLAY_HEARTS - care.playHearts;
  return (
    <>
      <View
        style={styles.bar}
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={toNext === null ? 'Top level' : `${toNext} hearts to Level ${level + 1}`}
      >
        <View
          style={[
            styles.fill,
            { width: `${toNext === null ? 100 : (100 * (HEARTS_PER_LEVEL - toNext)) / HEARTS_PER_LEVEL}%` },
          ]}
        />
      </View>
      <Text style={styles.hint}>
        {toNext === null
          ? `${name} · Level ${MAX_BUDDY_LEVEL}: best friends forever!`
          : `${name} · Level ${level} · ${toNext} more ${toNext === 1 ? 'heart' : 'hearts'} to Level ${level + 1}` +
            (nextGift ? ` (gets a ${nextGift})` : '')}
      </Text>
      <View style={styles.row}>
        <DrawerButton
          emoji="🤚"
          label={`Pet (${Math.max(0, petsLeft)})`}
          disabled={petsLeft <= 0}
          onPress={onPet}
          hint={`Pet ${name}`}
        />
        <DrawerButton
          emoji={treat}
          label={`Treat 🪙${TREAT_PRICE}`}
          disabled={treatsLeft <= 0}
          onPress={onTreat}
          hint={`Costs ${TREAT_PRICE} coins. You have ${profile.coins}. ${treatsLeft} left today.`}
        />
        <DrawerButton
          emoji="🎾"
          label="Fetch"
          onPress={onFetch}
          hint={
            playHeartsLeft > 0
              ? `${GAME_LENGTH} quick questions. Each right answer gives ${name} a heart.`
              : `${GAME_LENGTH} quick questions, just for fun. Hearts from games are full for today.`
          }
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} accessibilityLabel="Feelings">
        <Text style={styles.paintLabel}>Feelings</Text>
        {MOODS.map((m, i) => (
          <PopIn key={m} delay={i * 35} damping={11}>
            <Picked on={mood === m} radius={22} grow={1.15}>
              <Pressable
                onPress={() => onMood(m)}
                accessibilityRole="button"
                accessibilityLabel={`${MOOD_NAME[m]} face`}
                accessibilityState={{ selected: mood === m }}
                style={({ pressed }) => [styles.feeling, mood === m && styles.feelingOn, pressed && styles.pressed]}
              >
                <Text style={styles.feelingEmoji}>{MOOD_EMOJI[m]}</Text>
              </Pressable>
            </Picked>
          </PopIn>
        ))}
      </ScrollView>
    </>
  );
}

/** Dress up tabs: clothes spots, plus hair, beard and skin for people. */
type DressTab = WearSlot | 'hair' | 'hairColor' | 'beard' | 'skin';

const LOOK_TABS: { id: DressTab; name: string }[] = [
  { id: 'hair', name: '💇 Hair' },
  { id: 'hairColor', name: '🎨 Hair color' },
  { id: 'beard', name: '🧔 Beard' },
  { id: 'skin', name: '✋ Skin' },
];

interface DressDrawerProps {
  profile: Profile;
  name: string;
  buddyId: string | null;
  onWear: (wearableId: string) => void;
  onUndress: () => void;
  onLook: (change: Partial<PersonLook>) => void;
  onTakeOff: (wearableId: string) => void;
  /** Shows a piece following the finger, or null when it was let go. */
  onCarry: (carried: { item: Wearable; x: number; y: number } | null) => void;
  onDropOn: (wearableId: string, pageX: number, pageY: number) => void;
}

/**
 * Clothes and accessories for the buddy you're with: tap to buy and put on, tap again to
 * take off. People also get free hair, beard and skin choices.
 */
function DressDrawer({ profile, name, buddyId, onWear, onUndress, onLook, onTakeOff, onCarry, onDropOn }: DressDrawerProps) {
  const [picked, setTab] = useState<DressTab>('shirt');
  if (!buddyId) return <Text style={styles.hint}>Pick a buddy in 🐾 Buddies first.</Text>;
  const outfit = outfitOf(profile, buddyId);
  const look = lookOf(profile, buddyId);
  const tabs = [
    ...WEAR_SLOTS.filter((w) => look || !w.peopleOnly),
    ...(look ? LOOK_TABS : []),
  ];
  const tab = tabs.some((t) => t.id === picked) ? picked : 'shirt';
  let n = 0;
  /** One choice in the row: pops in a moment after the one before it, and grows with a ring when picked. */
  const tile = (key: string, selected: boolean, child: ReactNode) => (
    <PopIn key={`${tab}:${key}`} delay={Math.min(n++, 8) * 35} damping={11}>
      <Picked on={selected} ring={colors.correct} radius={radius.md} grow={1.06}>
        {child}
      </Picked>
    </PopIn>
  );
  const swatch = (key: string, label: string, selected: boolean, onPress: () => void, child: ReactNode) =>
    tile(
      key,
      selected,
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ selected }}
        style={({ pressed }) => [styles.thing, selected && styles.using, pressed && styles.pressed]}
      >
        {child}
      </Pressable>,
    );
  let row: ReactNode;
  if (look && tab === 'hair') {
    row = HAIR_STYLES.map((h) =>
      swatch(h.id, h.name, look.hair === h.id, () => onLook({ hair: h.id }), <Text style={styles.small}>{h.name}</Text>),
    );
  } else if (look && tab === 'hairColor') {
    row = HAIR_COLORS.map((c, i) =>
      swatch(c, HAIR_COLOR_NAMES[i] ?? 'Color', look.hairColor === i, () => onLook({ hairColor: i }), (
        <View style={[styles.colorDot, { backgroundColor: c }]} />
      )),
    );
  } else if (look && tab === 'beard') {
    row = [
      swatch('none', 'No beard', look.beard === null, () => onLook({ beard: null }), <Text style={styles.small}>None</Text>),
      ...HAIR_COLORS.map((c, i) =>
        swatch(c, `${HAIR_COLOR_NAMES[i] ?? ''} beard`, look.beard === i, () => onLook({ beard: i }), (
          <View style={[styles.colorDot, { backgroundColor: c }]} />
        )),
      ),
    ];
  } else if (look && tab === 'skin') {
    row = SKIN_TONES.map((c, i) =>
      swatch(c, `Skin tone ${i + 1}`, look.skin === i, () => onLook({ skin: i }), (
        <View style={[styles.colorDot, { backgroundColor: c }]} />
      )),
    );
  } else {
    row = [
      ...WEARABLES.filter((w) => w.slot === tab).map((w) => {
        const free = canWear(profile, buddyId, w.id);
        const on = outfit[w.slot] === w.id;
        return tile(
          w.id,
          on,
          <Pressable
            onPress={() => onWear(w.id)}
            accessibilityRole="button"
            accessibilityLabel={`${w.name}${free ? '' : `, ${w.price} coins`}${on ? ', wearing' : ''}`}
            accessibilityState={{ selected: on }}
            style={({ pressed }) => [
              styles.thing,
              on && styles.using,
              !free && profile.coins < w.price && styles.locked,
              pressed && styles.pressed,
            ]}
          >
            {w.color ? (
              <View style={[styles.shirtSwatch, { backgroundColor: w.color }]}>
                <Text style={styles.swatchEmoji}>{w.emoji}</Text>
              </View>
            ) : (
              <Text style={styles.thingEmoji}>{w.emoji}</Text>
            )}
            <Text style={styles.thingPrice}>{on ? '✓ On' : free ? 'Yours' : `🪙 ${w.price}`}</Text>
          </Pressable>,
        );
      }),
      tile(
        'alloff',
        false,
        <Pressable
          onPress={onUndress}
          accessibilityRole="button"
          accessibilityLabel={`Take everything off ${name}`}
          style={({ pressed }) => [styles.thing, pressed && styles.pressed]}
        >
          <Text style={styles.thingEmoji}>🧺</Text>
          <Text style={styles.thingPrice}>All off</Text>
        </Pressable>,
      ),
    ];
  }
  const lookTab = LOOK_TABS.some((t) => t.id === tab);
  const worn = Object.values(outfit).flatMap((id) => {
    const w = id ? findWearable(id) : undefined;
    return w ? [w] : [];
  });
  return (
    <>
      <View style={styles.wornRow}>
        <Text style={styles.wornLabel}>{worn.length ? `${name} is wearing (tap ✕ or drag to a person):` : `${name} isn't wearing anything.`}</Text>
        {worn.map((w) => (
          <WornPiece key={w.id} item={w} onTakeOff={onTakeOff} onCarry={onCarry} onDropOn={onDropOn} />
        ))}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {tabs.map((t) => (
          <Chip key={t.id} label={t.name} on={tab === t.id} onPress={() => setTab(t.id)} />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {row}
      </ScrollView>
      <Text style={styles.hint}>
        {lookTab
          ? `Free! Make ${name} look just right.`
          : 'Buy once, then any buddy can wear it. Tap again to take it off.'}
      </Text>
    </>
  );
}

/** What a piece of clothing looks like as a little picture. */
function WearableFace({ item }: { item: Wearable }) {
  return item.color ? (
    <View style={[styles.shirtSwatch, { backgroundColor: item.color }]}>
      <Text style={styles.swatchEmoji}>{item.emoji}</Text>
    </View>
  ) : (
    <Text style={styles.thingEmoji}>{item.emoji}</Text>
  );
}

/**
 * Something the buddy is wearing. Tap it to take it off, or drag it onto another person in
 * the home to give it to them.
 */
function WornPiece({
  item,
  onTakeOff,
  onCarry,
  onDropOn,
}: {
  item: Wearable;
  onTakeOff: (id: string) => void;
  onCarry: (carried: { item: Wearable; x: number; y: number } | null) => void;
  onDropOn: (id: string, pageX: number, pageY: number) => void;
}) {
  const latest = useRef({ item, onTakeOff, onCarry, onDropOn });
  latest.current = { item, onTakeOff, onCarry, onDropOn };
  const moved = useRef(false);
  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        moved.current = false;
      },
      onPanResponderMove: (e, g) => {
        if (!moved.current && Math.abs(g.dx) + Math.abs(g.dy) < 10) return;
        moved.current = true;
        latest.current.onCarry({ item: latest.current.item, x: e.nativeEvent.pageX, y: e.nativeEvent.pageY });
      },
      onPanResponderRelease: (e) => {
        const l = latest.current;
        if (moved.current) {
          l.onCarry(null);
          l.onDropOn(l.item.id, e.nativeEvent.pageX, e.nativeEvent.pageY);
        } else {
          l.onTakeOff(l.item.id);
        }
      },
      onPanResponderTerminate: () => latest.current.onCarry(null),
    }),
  ).current;
  return (
    <View
      {...responder.panHandlers}
      accessible
      accessibilityRole="button"
      accessibilityLabel={`Take off ${item.name}`}
      style={styles.worn}
    >
      <WearableFace item={item} />
      <Text style={styles.wornX}>✕</Text>
    </View>
  );
}

interface ShopDrawerProps {
  coins: number;
  /** This month, 0 = January; holiday things only show in their month. */
  month: number;
  /** The room in view. */
  areaId: string;
  /** What the room in view is called, for "fits in the ..." lines. */
  roomTitle: string;
  full: boolean;
  onBuy: (itemId: string) => void;
}

function ShopDrawer({ coins, month, areaId, roomTitle, full, onBuy }: ShopDrawerProps) {
  // Shop shelves with something on sale this month; the shelf starts on the room in view.
  const groups = ROOM_ITEM_GROUPS.filter((g) => ROOM_ITEMS.some((i) => i.group === g.id && !i.hidden && inSeason(i, month)));
  const [picked, setShelf] = useState<RoomItemGroup | null>(null);
  const holiday = groups.find((g) => ROOM_ITEMS.some((i) => i.group === g.id && i.month === month));
  const here = areaId;
  const shelfOf: Partial<Record<string, RoomItemGroup>> = {
    playroom: 'toys',
    bedroom2: 'bedroom',
    bedroom3: 'bedroom',
    backyard: 'toys',
    study: 'furniture',
    garage: 'toys',
  };
  const shelf = picked ?? holiday?.id ?? shelfOf[here] ?? (here as RoomItemGroup);
  const areaName = roomTitle;
  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {groups.map((g) => (
          <Chip key={g.id} label={g.name} on={shelf === g.id} onPress={() => setShelf(g.id)} />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {ROOM_ITEMS.filter((item) => item.group === shelf && !item.hidden && inSeason(item, month)).map((item) => (
          <Pressable
            key={item.id}
            onPress={() => onBuy(item.id)}
            accessibilityRole="button"
            accessibilityLabel={`${item.name}, ${item.price} coins`}
            accessibilityState={{ disabled: full || coins < item.price }}
            style={({ pressed }) => [
              styles.thing,
              item.month !== undefined && styles.seasonal,
              (full || coins < item.price) && styles.locked,
              pressed && styles.pressed,
            ]}
          >
            <ItemPicture item={item} />
            <Text style={styles.thingPrice}>🪙 {item.price}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <Text style={styles.hint}>New things go in the {areaName}.</Text>
    </>
  );
}

function ToyDrawer({ stored, areaName, onTakeOut }: { stored: RoomThing[]; areaName: string; onTakeOut: (key: string) => void }) {
  return (
    <>
      <Text style={styles.hint}>Tap things in the house to put them away. Tap one here to set it out in the {areaName}.</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {stored.length === 0 ? <Text style={styles.hint}>The toy box is empty.</Text> : null}
        {stored.map((thing) => {
          const item = findRoomItem(thing.itemId);
          if (!item) return null;
          return (
            <Pressable
              key={thing.key}
              onPress={() => onTakeOut(thing.key)}
              accessibilityRole="button"
              accessibilityLabel={`Take out the ${item.name}`}
              style={({ pressed }) => [styles.thing, pressed && styles.pressed]}
            >
              <ItemPicture item={item} />
            </Pressable>
          );
        })}
      </ScrollView>
    </>
  );
}

interface BuddiesDrawerProps {
  profile: Profile;
  buddies: ShopItem[];
  isHome: (id: string) => boolean;
  using: string | null;
  onPick: (id: string) => void;
  onHome: (id: string, home: boolean) => void;
}

function BuddiesDrawer({ profile, buddies, isHome, using, onPick, onHome }: BuddiesDrawerProps) {
  return (
    <>
      <Text style={styles.hint}>Tap a buddy to be with it. Invite others over, or send them for a nap.</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {buddies.map((item, i) => {
          if (item.category !== 'companion') return null;
          const withYou = item.id === using;
          const here = isHome(item.id);
          const level = buddyLevel(buddyHearts(profile, item.id));
          return (
            <PopIn key={item.id} delay={Math.min(i, 8) * 40} damping={11} style={styles.buddyCol}>
              <Picked on={withYou} ring={colors.correct} radius={radius.lg}>
              <Pressable
                onPress={() => onPick(item.id)}
                accessibilityRole="button"
                accessibilityLabel={`${item.name}, Level ${level}${withYou ? ', with you' : ''}`}
                accessibilityState={{ selected: withYou }}
                style={({ pressed }) => [styles.choice, withYou && styles.using, pressed && styles.pressed]}
              >
                <Sticker value={item.companion.emoji} size={34} />
                <Text style={styles.small}>Lv {level}</Text>
              </Pressable>
              </Picked>
              {withYou ? (
                <Text style={styles.small}>⭐ With you</Text>
              ) : (
                <Pressable
                  onPress={() => onHome(item.id, !here)}
                  accessibilityRole="button"
                  accessibilityLabel={here ? `Send ${item.name} for a nap` : `Invite ${item.name} over`}
                  style={({ pressed }) => [styles.mini, pressed && styles.pressed]}
                >
                  <Text style={styles.small}>{here ? '💤 Nap' : '🏠 Invite'}</Text>
                </Pressable>
              )}
            </PopIn>
          );
        })}
      </ScrollView>
    </>
  );
}

interface PaintDrawerProps {
  paint: { wall: number; floor: number };
  areaName: string;
  onPaint: (part: 'wall' | 'floor', color: number) => void;
  /** Opens the House map, to move, rename, build or take away rooms. */
  onRooms: () => void;
}

function PaintDrawer({ paint, areaName, onPaint, onRooms }: PaintDrawerProps) {
  const swatches = (part: 'wall' | 'floor', list: string[]) => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
      <Text style={styles.paintLabel}>{part === 'wall' ? '🎨 Walls' : '🟫 Floor'}</Text>
      {list.map((color, i) => (
        <Picked key={color} on={paint[part] === i} radius={22} grow={1.15}>
        <Pressable
          onPress={() => onPaint(part, i)}
          accessibilityRole="button"
          accessibilityLabel={`${part === 'wall' ? 'Wall' : 'Floor'} color ${i + 1}`}
          accessibilityState={{ selected: paint[part] === i }}
          style={({ pressed }) => [
            styles.swatch,
            { backgroundColor: color },
            paint[part] === i && styles.swatchOn,
            pressed && styles.pressed,
          ]}
        />
        </Picked>
      ))}
    </ScrollView>
  );
  return (
    <>
      <Text style={styles.hint}>Free paint for the {areaName}.</Text>
      {swatches('wall', WALL_COLORS)}
      {swatches('floor', FLOOR_COLORS)}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Text style={styles.paintLabel}>🏠 Rooms</Text>
        <Chip label="Move, name or build rooms" on={false} onPress={onRooms} />
      </ScrollView>
    </>
  );
}

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Picked on={on} radius={22} grow={1.06}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityState={{ selected: on }}
        style={({ pressed }) => [styles.chip, on && styles.chipOn, pressed && styles.pressed]}
      >
        <Text style={[styles.chipText, on && styles.chipTextOn]}>{label}</Text>
      </Pressable>
    </Picked>
  );
}

interface DrawerButtonProps {
  emoji: string;
  label: string;
  disabled?: boolean;
  hint?: string;
  onPress: () => void;
}

function DrawerButton({ emoji, label, disabled = false, hint, onPress }: DrawerButtonProps) {
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.action, disabled && styles.locked, pressed && styles.pressed]}
    >
      <Text style={styles.actionEmoji}>{emoji}</Text>
      <Text style={styles.actionText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1, backgroundColor: colors.background },
  roomWrap: { flex: 1 },
  big: { fontSize: 72, textAlign: 'center' },
  line: { fontSize: fontSizes.body, fontWeight: '700', color: colors.text, textAlign: 'center' },
  top: { position: 'absolute', left: 0, right: 0, top: 0, paddingHorizontal: spacing.sm, gap: spacing.xs, alignItems: 'center' },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', alignSelf: 'stretch' },
  rooms: { flexDirection: 'row', gap: spacing.xs, alignItems: 'center' },
  roomsScroll: { flexGrow: 0, flexShrink: 1 },
  round: {
    width: 48,
    height: 48,
    borderRadius: 24,
    ...roundFace,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundOn: { backgroundColor: '#FFE082' },
  roundText: { fontSize: 22 },
  roomButton: { width: 40, height: 40, borderRadius: 20 },
  roomText: { fontSize: 19 },
  tagRow: { flexDirection: 'row', gap: spacing.xs, alignItems: 'center' },
  coins: {
    minHeight: 48,
    paddingHorizontal: spacing.sm,
    borderRadius: 24,
    ...pillFace,
    justifyContent: 'center',
  },
  coinText: { fontSize: 18, fontWeight: '900', color: colors.text },
  tag: {
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  tagText: { fontSize: 16, fontWeight: '900', color: colors.text },
  bubble: {
    alignSelf: 'center',
    maxWidth: 520,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  bubbleText: { fontSize: 17, fontWeight: '800', color: colors.text, textAlign: 'center' },
  drawer: {
    maxHeight: '60%',
    ...panelFace,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderBottomWidth: 0,
    overflow: 'hidden',
    padding: spacing.sm,
    gap: spacing.sm,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 3,
    borderColor: colors.border,
    paddingTop: spacing.xs,
    paddingHorizontal: spacing.xs,
    gap: spacing.xs,
    // On a wide tablet the tabs stay together in the middle.
    justifyContent: 'center',
  },
  tab: { flex: 1, maxWidth: 140, minHeight: 64, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent' },
  tabOn: { borderColor: INK },
  closeTab: { maxWidth: 56 },
  closeText: { fontSize: 24, fontWeight: '900', color: colors.text },
  tabIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#FFFFFF', boxShadow: `0px 0px 0px 1.5px ${INK}` },
  tabEmoji: { fontSize: 20 },
  tabName: { fontSize: 13, fontWeight: '800', color: colors.text, marginTop: 2 },
  tabNameOn: { color: colors.text, fontWeight: '900' },
  bar: {
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: '#F06292' },
  drawerLine: { fontSize: 17, fontWeight: '900', color: colors.text, textAlign: 'center' },
  toyBox: { position: 'absolute', right: spacing.sm, bottom: spacing.sm, flexDirection: 'row', alignItems: 'flex-end', gap: spacing.md },
  hint: { fontSize: 15, fontWeight: '700', color: colors.textMuted, textAlign: 'center' },
  game: { gap: spacing.sm },
  problem: { fontSize: 40, fontWeight: '900', color: colors.text, textAlign: 'center' },
  row: { flexDirection: 'row', gap: spacing.sm, justifyContent: 'center' },
  // Room around each choice for the ring and grow of a picked one (Picked), so the row doesn't clip it.
  chips: { gap: spacing.sm + 2, paddingHorizontal: spacing.sm + 2, paddingVertical: 8, alignItems: 'center' },
  chip: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 16, fontWeight: '800', color: colors.text },
  chipTextOn: { color: colors.primaryText },
  thing: {
    width: 68,
    height: 76,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  thingEmoji: { fontSize: 32 },
  thingPrice: { fontSize: 13, fontWeight: '800', color: colors.textMuted },
  locked: { opacity: 0.45 },
  wornRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  wornLabel: { fontSize: 14, fontWeight: '800', color: colors.textMuted, width: '100%', textAlign: 'center' },
  worn: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wornX: { position: 'absolute', top: -2, right: 2, fontSize: 13, fontWeight: '900', color: colors.textMuted },
  ghost: { position: 'absolute', width: 72, height: 72, alignItems: 'center', justifyContent: 'center', opacity: 0.95 },
  seasonal: { backgroundColor: '#FFE0B2', borderColor: '#F57C00' },
  pressed: { transform: [{ scale: 0.96 }] },
  buddyCol: { alignItems: 'center', gap: 4 },
  choice: {
    width: 72,
    height: 80,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 3,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  using: { borderColor: colors.correct, borderWidth: 5 },
  small: { fontSize: 13, fontWeight: '800', color: colors.textMuted },
  mini: {
    minHeight: 36,
    paddingHorizontal: spacing.sm,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
  },
  paintLabel: { fontSize: 16, fontWeight: '900', color: colors.text, width: 76 },
  shirtSwatch: {
    width: 40,
    height: 36,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchEmoji: { fontSize: 18 },
  colorDot: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: colors.border },
  feeling: { width: 46, height: 46, borderRadius: 23, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  feelingOn: { borderColor: colors.primary, backgroundColor: '#E8ECFF' },
  feelingEmoji: { fontSize: 26, lineHeight: 32 },
  swatch: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: colors.border },
  swatchOn: { borderWidth: 5, borderColor: colors.primary },
  action: {
    flex: 1,
    maxWidth: 160,
    minHeight: 76,
    borderRadius: radius.md,
    borderWidth: 3,
    borderColor: colors.border,
    backgroundColor: '#FFF3E0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionEmoji: { fontSize: 28 },
  actionText: { fontSize: 15, fontWeight: '800', color: colors.text },
});
