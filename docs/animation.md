# How things move

One set of moves for the whole app, so a buddy acts the same at home, in Community, on a visit and in a round.
Every piece lives in `src/components/Motion.tsx`, runs on Reanimated (smooth, off the main thread), and
stops when Animations is off in Settings or the phone's reduce-motion setting is on (`useMotion`).

## The rules

1. **Anything alive breathes.** People and buddies standing still use `Lively` with `breathe` (slower
   while asleep). People blink (`alive` on `PersonFigure`). Each one gets its own `seed` so a crowd
   doesn't breathe in step.
2. **Nobody teleports.** A person, buddy or thing that changes spot walks or slides there with `Glide`
   (a waddle and small bounce per step for people and buddies, a plain slide for things). While a
   finger carries it, it follows the finger exactly. Moves from friends' phones glide too.
3. **Picked up = dangle; put down = fall and land.** Carried people and buddies hang from the finger and
   swing behind it like a pendulum, stretching a little and grinning (`Glide` with `dangle`, `happy` on
   `PersonFigure`). Let go up high, they fall to the floor (or onto the seat under them), speeding up as
   they drop, and squash when they touch down (`Glide` with `land`). Things squash on landing too.
4. **Tap = react.** Tapping a person or buddy makes it hop and wave an arm (`useArm`);
   tapping a thing wiggles it.
5. **Working = busy.** Someone doing a job bobs and rocks while it runs (`Busy`), with a short bubble
   over their head saying what they're doing ("Mixing! 🥄").
6. **Machines show they're on.** Running things shake (`Rumble`), spin (`Spin`), flicker (`Flicker`),
   bob (`Bob`) or swing (`Swing`), and stop when switched off.
7. **One body everywhere.** People and buddies are drawn with `Figure` (from `figureFor` in
   `src/utils/figures.ts`): your own buddies wear what they wear at home; a friend's come in their
   own colors and starting clothes.
8. **Dressing up poofs.** A piece of clothing put on (tapped in Dress up or dropped on someone) pops on
   in a little cloud (`Poof`) and the wearer stretches up (`bounceKind="pop"`); the piece it replaced
   falls off, bounces on the floor and fades (`Tumble`), since it went back to the wardrobe.
9. **Panels spring in; picks grow.** A drawer or panel slides in with a little overshoot (`SlideIn`), its
   choices pop in one after another (`PopIn` with a `delay`), and the picked one grows with a ring
   (`Picked`): Dress up, Buddies tray, Paint swatches, tabs and `OptionGroup`.
10. **Rooms keep moving.** Even when nobody touches anything, something is going: radios send up music
    notes and fish bowls bubbles (`ambient` on a room item, drawn with `Drifting`), TV and computer power
    lights blink (`Twinkle`), the shop's checkout belt rolls (`Belt`), and the faint pictures behind
    menus drift slowly upward (`DriftLoop` in `BackgroundDecor`).
11. **Faces show feelings.** Care has a Feelings row that sets a buddy's face (saved as `moods` on the
    profile; people change their face, animals show a little face bubble by the head). Faces also change
    on their own for a moment: grinning while carried, a silly yum face while eating or after a treat,
    beaming after a pet, and surprised then happy when handed something (`feel` in BuddyScreen).
12. **Screens zoom.** Opening a screen zooms it in quickly from a little smaller while it fades in
    (`ScreenZoom`, set once for every screen with the Stack's `screenLayout` in `src/app/_layout.tsx`),
    instead of the plain slide. With Animations off, screens just switch.
13. **Buildings answer taps.** The town is a map seen from above (`community/DriveTown.tsx`): drag to move
    around (it keeps gliding a little after you let go), pinch, the ＋ and － buttons or the mouse wheel to
    zoom. Tapping a building makes it bounce and names it; tapping it again zooms in toward its door and
    goes inside. The camera math (`utils/townMap.ts`) never shows past the edge of the map.
14. **Knees and elbows bend.** People's arms and legs are `Limb`s (`components/Limb.tsx`) that turn at two
    joints. A `pose` (stand, sit, lie, hang) sets them, and `Glide` tells the legs when to step. On a seat,
    hips are on the cushion and legs hang down; in a bed the first one lies under the blanket and anyone
    after sits on its edge. Animal buddies stick their feet out to sit and lift them to walk.
15. **Everyone watches.** Whatever a finger carries, eyes (and animals' heads) follow it, arms reach for
    food that comes near, and a mouth opens when it's close enough to eat (`FocusContext`). This runs off
    the main thread and redraws nobody.
16. **Left alone, they potter about.** After six quiet seconds, one at a time, someone standing takes a few
    steps near where they were put, or waves to a friend, who waves back. Never while a finger is down, never
    off a seat, bed or swing, and it isn't saved: they're still where the child put them.
17. **Celebrations are short.** `Confetti`, `FloatUp` and `PopIn` play once and get out of the way.

## Where it's used

| Place | What moves |
| --- | --- |
| Buddy home, tree house and home visits | breathe, blink, nap, hop + wave on tap, dangle while carried, fall + land on drop, pop in, appliances, firelight |
| Town map | drag and pinch, cars drive round the roads, fountain sprays, buildings bounce + zoom in |
| Town streets (`community/TownStreet.tsx`) | tap to walk there with your buddies following, hop on tap, dangle while carried, doors swing open, a new street fades in |
| Pool (`screens/PoolScreen.tsx`) | walk, climb, slide, bounce, flip and swim along a planned trip, splashes, bobbing, drifting floats, tipping bucket, party lights, notes; all still with Animations off |
| Community buildings | breathe, blink, walk to new spots, hop + wave on wave, dangle while carried, fall + land on drop, things slide, park rides, farm animals, buddy at the mixer |
| Home (Buddy Street) | your character and buddy breathe; tap your character to hop |
| Rounds | buddy hops on right answers, shakes its head after misses, feedback pops in, confetti |

## Next ideas (not built yet)

- Cupboard and oven doors that ease open instead of snapping.
- Buddies helping with other jobs (stacking shelves in the shop, reading in the library).

12. **Squishies squish.** Room items with `squishy` (the dumpling toys) squash flat and jiggle back like jelly when tapped (`squish` bounce in `Lively`) instead of wiggling.
