# How things look

One drawing style for the whole game, so a cupboard, a buddy and a button look like they came
from the same picture book. Everything is drawn in code (no copied art). The values live in
`src/constants/artStyle.ts`; screen colours for text and buttons stay in `src/constants/theme.ts`,
which is checked for contrast.

## The rules

1. **One outline.** Everything drawn gets the same warm dark-brown outline, `INK` (`#4E3324`).
   People and buddies use `inkWidth(size)` so a small figure and a big one look the same;
   room pieces (walls, cupboards, counters) use `INK_ROOM` (3 px).
2. **Soft colours, a few bright ones.** Most of a picture uses the `SOFT` colours (cream, sand,
   peach, sky, mint...). `BRIGHT` colours are saved for the thing you should notice: a Play
   button, a new item, a lit lamp.
3. **One darker shade per colour.** The shadow side of a shape (under an arm, the side of a
   cupboard, the bottom edge of a button) is `shade(color)`, about 18% darker and a bit warmer.
   Highlights use `tint(color)`. No other gradients.
4. **Everyone stands on a shadow.** People, buddies and standing things get a soft oval shadow on
   the floor (`GroundShadow`, colour `SHADOW`). It hides while they are lifted or riding something.
5. **Shiny eyes.** Eyes are dark dots with one small white `SHINE` dot, top right.
6. **Round and chunky.** Big round heads, mitten hands, rounded corners on everything; no sharp
   points except on things that are meant to be sharp (a star, a crown).

## Where it's used

| Step | What | State |
| --- | --- | --- |
| G1 | Shared outline, palette, shades, floor shadows at home and in Community | Built (PR #79) |
| G2 | People and buddy bodies redrawn in SVG; faces take a `mood` | Built |
| G3 | Drawn furniture, food and toys instead of emoji (`DrawnItem`), all of them since December 2026 | Built |
| G4 | Rooms with depth: crown moulding, chair rail and darker lower wall, floorboards, wall shadow on the floor, a front edge | Built |
| G5 | Round buttons with a white ring and shadow, red dots, colour-coded buddy home tabs, white panels on grid paper (`components/Chrome.tsx`) | Built |
| G7 | The town from above: roofs, front walls, signs, roads, lamps, trees, pond and 8 cars, all drawn in code (`community/TownArt.tsx`, `community/CarDrawing.tsx`); moving bits in `community/TownLife.tsx` | Built |
| G6 | Drawn menu background patterns: every themed background repeats small drawings in a darker shade of its colour (`constants/patterns.ts`), drifting like before | Built |

## Faces

`PersonFigure` takes `mood`: `smile` (everyday), `happy` (open grin, used while carried),
`sad`, `surprised`, `cross` and `silly`. `Figure` passes it through. Sleeping is still `asleep`.

## Drawn room things

`components/DrawnItem.tsx` draws room things in the outlined style instead of their emoji, in the
room and in the shop list. Each drawing fills a 100 x 100 box standing on its bottom edge, so seats
line up with the item's `seat` height. Small things use `grow()` to fill their box like an emoji.
Every shop item needs one; a test (`art.test.ts`) fails if a new item is still an emoji. The 3D printer and the 12 toys it prints are drawn in
`components/Printer3D.tsx` (toys take a filament colour; rainbow colours each part).
Lolo the hidden axolotl (peek, tail, in-water and whole poses, moods, unlockable colours and crown) is drawn in `components/Axolotl.tsx`.

New small pictures are quickest with `sketch()` (`components/sketch.tsx`): capital letters fill and
outline a shape (`P` path, `C` circle, `E` oval, `R` box), small letters are details without an
outline. Home things are in `homeDrawings.tsx`, kitchen things in `kitchenDrawings.tsx`.

## Town things and animals

`townDrawings.tsx` draws the things in the town buildings, the farm animals and the sky. They are
looked up by emoji, because that is how the rooms list them (`placeProps.ts`) and what older phones
in the same visit know. `TownThing` shows one. Things a home has too use the same drawing.

## Animal heads

`buddyHeads.tsx` has a head for each animal buddy and avatar, also looked up by emoji; `Sticker`
shows it everywhere. A head is the same color as the body under it (`BODY_COLORS`, `AVATAR_BODY`).
The eyes and mouth are added on top, so every animal has all six moods, blinks and sleeps.
The character buddies (Bluey, Stitch and so on) keep their own pictures and a mood bubble.

## One size chart

`constants/sizes.ts` says how tall each animal stands next to a grown-up (1). The home, tree house,
fort, first screen and town all use it. Nothing goes below about 0.28, so small fingers can still
pick up a chick.

## Buddy accessories

Hats, glasses and neckwear on animal buddies are the same drawn pieces people wear
(`PersonAccessories.tsx`), drawn inside the head's box so they turn with it. Each head's top, face
width and eye height come from `components/headFit.ts` (a head not listed there uses its own eye
height). Buddy `dressed` values are wearable ids, not emoji.
