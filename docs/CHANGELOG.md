# Change log

## 2026-12-23 (One world)

- **The first screen is your street.** You and your buddies are outside your house. Tap the door (or carry someone to it) to go in, and tap the car to go to town. Tap someone and they hop and wave.
- **Play and the daily challenge are still one tap away,** along the bottom, with Friends, Learn and tricky ones beside them.
- **A backpack goes between home and town.** Drop small things on it, then tap it to take them out. It holds six.
- **What you own is never lost.** Things left on the floor in town are back in the bag when you leave. Only your own tablet shows them, not a friend's.
- **Town things are borrowed for the day.** Bring home a library book or a cake you baked; they go back overnight (marked with a moon in the bag), so the shop is still where things to keep come from. Animals and big things stay in town.
- **Simple home** in Settings brings back the screen with buttons, for each player. Players in 6th grade and up start with it on.
- Waving animals' arms now stay joined to their bodies.
- Coins, stars, prices, lessons and saved players are the same.
- No new APK needed: this one arrives by itself.

## 2026-12-23 (One art style)

- **Everything you can pick up is drawn now.** The last 53 emoji things for the home, and everything in the school, shop, bakery, library, park and farm, have their own pictures with the same outline as the people.
- **Animal buddies have drawn heads** that match their bodies. They blink, shut their eyes in bed, and show all six feelings on their faces.
- **You are a whole character on the first screen,** standing next to your whole buddy.
- **One size chart.** A horse is bigger than a cow, a cow is bigger than a fox, and a buddy is the same size at home, in the tree house and in town.
- **The farm moved around a little** so the bigger animals and the tractor don't hide you or the vegetables.
- Bluey, Stitch and the other characters look the same as before. So do saved players and prices.
- Hats, glasses and other clothes on animals, and the little pictures on buttons and signs, are still emoji.
- No new APK needed: this one arrives by itself.

## 2026-12-23 (Living characters)

- **Knees and elbows bend.** People sit on couches, chairs and swings with their legs hanging down, and walk with real steps.
- **Beds have blankets.** The first one in lies down under the covers with their head on the pillow; the next one sits on the edge. The bed from the shop is now a drawn one, and wider.
- **Everyone looks at what you drag,** reaches for food when it comes near, and opens their mouth when it's close enough to eat.
- **They wave at each other** when you set one down by a friend.
- **Left alone, they wander a few steps.** One at a time, never while a finger is on the screen, and never off a seat, bed or swing you put them on.
- With Animations off, they still sit and lie down but don't wander.
- No new APK needed: this one arrives by itself.

## 2026-12-23 (Parcels)

- **Finishing a round brings a parcel**, up to three a day for each player. It waits at the buddy home's front door until you open it, even on another day.
- **Tap it and it shakes, then bursts open:** a toy, some food, or something to wear that goes straight on your buddy. Things you don't have yet come first, and a home with no food gets food.
- **Wrong answers are fine.** Any finished round with at least five answers counts, on your own, on a worksheet or with friends. The exception is racing through on guesses: under about 2.5 seconds a question with less than half right.
- **Nothing is taken over from the shop:** only things up to 40 coins come in parcels. Coins, stars and prices are the same.
- **Burnt food is funny now:** a surprised face, then a silly one, instead of a cross one.
- No new APK needed: this one arrives by itself.

## 2026-12-23 (Working kitchen)

- **Food gets eaten.** Drop food on someone and they take a bite; tap it for more. Three bites finish it, leaving crumbs, a core, a bone or a dirty plate. Tap scraps to clear them away.
- **Food that's gone is free again.** It's back in the fridge (or the pantry) the next time you open the buddy home.
- **Things cook.** Shut food in the oven, tap the microwave, or put food on the frying pan. It dings when it's cooked, and burns if you leave it about 14 seconds. Nobody likes burnt food.
- **Cups fill and pour.** Hold a cup under the tap for water, pour one cup or the teapot into an empty cup, or water the plant.
- **Mix anything.** Drop up to five foods or drinks in the food bowl and tap it to stir: smoothies, sundaes, soup, stew and more. Odd mixes make silly goo.
- **The dishwasher washes dishes.** Put empty plates, cups, bowls and pans in and tap it.
- **Fewer words.** The captions and level tag are gone from the rooms, and one toy box button replaces the tabs along the bottom. "Room tips" in Settings brings the captions back. Screen reader labels stay.
- **All the kitchen food and dishes are drawn** in the game's own style instead of emoji.
- Opening a drawer keeps the same spot of the home in view.
- No new APK needed: this one arrives by itself.

## 2026-12-22 (Sound)

- **The app has sound effects on Android now.** Before this they only played in the browser. The Sound effects switch in Settings turns them all on and off.
- **Things you touch in the buddy home make a noise:** doors creak, drawers slide, the piano plays, the duck quacks, the pan sizzles, and things land with a thud, clink or clang that fits what they're made of.
- **Characters have voices:** they gasp when picked up, giggle when tapped and say yum when they eat. Babies, kids, women, men and animals each sound different.
- **The town, tree house and blanket fort** have sounds too, and so do the number pad and the big buttons.
- **A small buzz** when you pick something up and put it down. The switch is now called Vibration.
- All 73 sounds are made in code (`scripts/make-sounds.mjs`), so they are our own. Recordings of the kids can replace any of them later without a new APK.
- **This one needs the new APK:** tap Update now on each device.

## 2026-11-25 (Smoother dragging, two fingers)

- **Two fingers at once now work everywhere you move people:** the buddy home, the Community rooms, the tree house, the blanket fort, and the car (hold GO with one finger and steer with another).
- **Dragging a person to the edge of the screen is smooth:** the room slides along at a steady speed instead of stuttering, and only the people you are holding are redrawn while you move them. On a slowed-down test phone the average frame time at the edge dropped from about 74 ms to about 20 ms.
- **The room's own scroller no longer grabs a drag** on Android, so a held person doesn't get dropped when the room starts to scroll.

## 2026-11-24 (Normal answer box, landscape play)

- **Type answers left to right.** Bigger problems now have one normal answer box (the number grows the way you say it), so 293 no longer lands as 392. No more filling the ones place first.
- **Optional scratch boxes** on the card: a small "regroup" row above the numbers and a "scratch" row under the line. Tap one and the pad types into it; tap the answer box to go back. They are never graded and don't count as help.
- **Show my work** is unchanged: the guided one-column-at-a-time mode still works the same.
- **Landscape tablets don't scroll:** the question is on the left; the answer box, number pad and a pinned Check button are on the right. Phones and portrait are the same single column.
- No new APK needed: tap Update now (or restart) to get it.

## 2026-11-24 (Lolo's question streak)

- **Lolo now keeps asking until you miss.** Questions get harder as you go: two warm-ups, two just right, three challenges, then challenges from the next grade up.
- **Each right answer is worth more:** 10, 10, 15, 15, 20, 20, then 25 coins each, straight into Lolo's treasure jar. Stars at the 1st, 5th and 10th right answer. **10 in a row** ends with confetti and a 25-coin jackpot (215 coins in all).
- **A miss ends the run:** Lolo shows how the missed one works and swims off until tomorrow. Missing the very first question still pays 5 coins for finding Lolo.
- **Stop and keep my coins** after any right answer. Coins are paid as they're earned, so leaving early never loses them, and today's Lolo is used once the first question shows.
- **Best run** shows on Home under the Lolo clue and in the parent area.
- No new APK needed: tap Update now (or restart) to get it.

## 2026-11-24 (Blanket fort)

- **Blanket fort** on the Toys shelf of the buddy home's Shop, 120 coins. It arrives folded up: two chairs and a stack of blankets.
- **Build it once.** Tap the folded fort, then **Build the fort**, and answer one **fort check** question from the child's own skill list. A wrong answer shows how it works and gives another question. Answers count toward learning skills (+5 ⭐ for a newly learned one). Then the blanket goes up with confetti, and it never needs building again.
- **Crawl in.** Drag buddies and people to the fort's doorway and they sit in it. Tap the fort to go inside.
- **Inside the fort:** a cozy, dim hideout under the blanket, wider than the screen. Bounce on the pillow pile, read a story by flashlight, sip hot cocoa, and drag buddies around. The 🔦 button turns on a flashlight; drag on the blanket wall to shine it about. "Call the buddies in" brings everyone inside.
- **Oops!** Poke the tent pole three times quickly and the blanket falls down on everyone. They wiggle underneath, then **Put the fort back up!**
- **6 blankets, free to swap** with the 🎨 button inside: starry night, stripes, plaid, polka dots, rainbow and patchwork quilt.
- **Stars unlock more** (never spent): string lights (25 ⭐), shadow puppets of a dog, bird and bunny in the flashlight (50 ⭐), glow-in-the-dark stars and a sleepover moon that puts everyone to sleep (100 ⭐), and a flag on top plus a tunnel to a second room (175 ⭐). Inside, a sign shows what's next.
- With the room lights off, a built fort glows from inside.
- No new save data version and no Nearby protocol change: the blanket is kept in the fort's item id, and friends' phones with this update see your fort when they visit.

## 2026-11-24 (Unlimited rooms)

- **Build as many rooms as you like.** Tap the room name at the top of the buddy home to open the **House map**, then tap **Build a room**. Pick a bedroom, playroom, kitchen, bathroom, living room, study or garage (any number of each) or the backyard (one), give it a name, and tap Build twice. The first new room costs 80 coins and each one after costs 20 more, never more than 300.
- **Every new room comes ready to play in** with its own built-ins: a new kitchen has its own fridge, oven and cupboards, a new bathroom its own tub, a new bedroom a bed or bunk beds, a wardrobe or toy chest, and lamps. Bedrooms take turns between three different looks.
- **House map:** the whole home as a dollhouse, floors of four rooms with the first floor at the bottom. Each room shows its colors, a few of its things and who is in it. Tap a room to jump there.
- **Change rooms around:** hold a room on the map to move it left or right (or tap where it should go), rename it, or take a room you built away (what was in it goes to the toy box; no coins come back). The 5 starting rooms always stay.
- **Send things to another room:** drag a toy or a buddy onto the room name at the top, then tap the room it should go to.
- The row of room buttons at the top is now one room name with arrows on each side. The Paint tab's Move buttons moved to the House map.
- Each room holds 40 things (the whole house used to hold 80), and only the room you're in and the ones next to it are drawn, so a big house stays quick.
- Rooms already bought (backyard, study, bedrooms 2 and 3, garage) are kept, and everything stays exactly where it was. Rooms still "for sale" are now built from the House map instead.
- **Visiting a big house** over Nearby: the house comes room by room, so the friend can walk in straight away; a room still on its way says "Moving in...". Nearby protocol 12: both phones need this update to visit each other's homes (a phone on this update can still visit an older phone's home).
- No new APK needed: tap Update now (or restart) to get it.

## 2026-11-24 (Lolo the hidden axolotl)

- **Lolo, a little pink axolotl, hides somewhere new every day**, a different spot for each player: by built-in things in the buddy home and backyard (top of the fridge, in the bathtub, in the tree house window...) or inside a town building (the shop counter, the park pond, the hen house roof...). Only part of Lolo shows, blinking and wiggling its gills. Lolo only hides in rooms you own, and only in town until you have a buddy.
- **A clue on Home** says where to start: at home, in the backyard or in town. K to 2nd also hear the room or building.
- **Tap Lolo** and it pops out: "You found me!" One question from your own skill list (with Help), then **15 coins and 1 star** (10 coins after a miss). Once a day per player; after that Lolo naps until tomorrow.
- **Finds add up:** at 5 Lolo moves into the living room fish tank (swims there after you find it), 10 golden, 20 wild green, 30 a tiny crown, 50 sparkly blue.
- **Parent area:** "Where is Lolo?" shows each player's spot today, with a switch to turn Lolo off.
- No new APK needed: tap Update now (or restart) to get it.

## 2026-11-24 (Tree house sleeping bags)

- **Three sleeping bags in the tree house** (red, blue and green), rolled up and hanging on pegs on the wall. Tap one to roll it out on the floor, tap it again to roll it back up.
- **Drag anyone onto a rolled-out bag and they climb in**, head on the pillow and the bag pulled up to the chin. Tap them to hop out, or drag them out.
- **Turn the lights off** and everyone in a bag closes their eyes and Zzz float up. When everybody is tucked in, it's a "Sleepover! Goodnight, everyone!" Lights back on means a big good-morning stretch.
- The colored mats under everyone are gone. People and buddies now have a soft shadow under their feet, like at home.
- No new APK needed: tap Update now (or restart) to get it.

## 2026-11-24 (Tree house coins)

- **The treasure chest in the tree house now has coins once a day.** The first time each player opens it each day, it gives 10 coins with a little party. While today's coins are waiting, a 🪙 sits on the closed chest. After that the chest still shows its treasures and says "Come back tomorrow for more coins."
- Each player has their own daily coins, and the day starts at midnight on the phone's clock.
- No new APK needed: tap Update now (or restart) to get it.

## 2026-11-24 (Drive around the town)

- **The Town is now a place you drive.** It is drawn from above in the game's own style: roofs, signs, roads with lines and zebra crossings, a roundabout with a fountain, trees, street lamps, a duck pond, chimney smoke, someone out for a walk, birds and drifting cloud shadows. At night (8 PM to 6 AM on the phone's clock) the lamps and windows light up.
- **Two ways to drive.** *Tap to drive* (the start for K and 1st): tap a building or a road and the car drives there by itself, with a dotted line showing the way. *Wheel and GO* (the start for 2nd up): hold GO to drive and turn the wheel the way you want to go at the next crossing; an arrow on the road shows which way you will turn. There is a horn and a turn-around button. On a computer: arrow keys or WASD, space to honk. Switch in My car.
- **Cars never leave the road**, keep to the right and go round the roundabout, so nobody gets stuck or lost.
- **Park and go in.** Every building has a parking spot by its door. Stop there and a big **Go in** button appears. Where to? lists every place. Walk switches back to the old look-around map.
- **8 cars to drive**, all drawn in code: little round car and pickup truck (free), ice cream van, school bus, bakery van and farm tractor (coins), fire truck (50 stars, lights flash when you honk) and race car (175 stars, fastest). Paint any car one of 8 colors for free; the rainbow stripe is 30 coins. Your buddies ride along. At 100 stars every car gets a faster gear.
- **Fun stops:** car wash (bubbles), gas pump (fills a meter) and a bakery drive-through window.
- **Drive with friends.** On a visit, everyone's cars drive in the same town with name flags. Tap a friend's car to honk at them, tap it twice to follow them. Nearby protocol 11; older phones can still visit, they just don't see the cars.
- No new APK needed: tap Update now (or restart) to get it.

## 2026-11-21 (3D printer)

- **3D printer** on the Appliances shelf of the buddy home's Shop, 150 coins. Tap it to open the printer panel.
- **Filament** by the spool: 10 coins makes 3 toys. Red, blue, green, yellow, purple and white to start.
- **Pick a toy and a color, then Print.** Each print starts with one quick **printer check** question from the child's own skill list. A wrong answer shows how it works and gives another question, and no filament is lost. Answers count toward learning skills (+5 ⭐ for a newly learned one).
- **The print** takes about 8 seconds: the head zig-zags along its rail and climbs as the toy grows up from the bed layer by layer, the spool turns, a light blinks, and the buddy watches amazed. Then a ding, confetti, and the toy pops out onto the floor next to the printer. Leaving early keeps the toy.
- **12 toys**, all drawn in code: star, heart, boat, cat (from the start), dinosaur and race car (25 ⭐), rocket and robot (50 ⭐), octopus and castle (100 ⭐), dragon (175 ⭐), trophy (275 ⭐). **Glow in the dark** filament at 100 ⭐ (glows when the room's lights are off) and **rainbow** at 275 ⭐. Stars are never spent.
- Printed toys work like other toys: drag, shelves, toy box, buddies hold them, and they show when a friend visits your home on a phone with this update.
- Save data version 15 (filament). No Nearby protocol change: older phones visiting just don't show printed toys.

## 2026-11-21 (K-3 skills and smart help)

- New "✨ Just for me" game: the app works out what each child should practise next from their grade and their answers. No settings. Warm up / Just right / Challenge change how much is new.
- Every kindergarten to 3rd grade skill from the fundamentals guide: counting, quick looks, number bonds, making ten, place value to 1,000, comparing, even and odd, adding and taking away (the full 2nd grade trading ladder, including across a zero), times and sharing, bar-model stories, telling time, coins, bills and change, rulers, shapes, area, perimeter and fractions. Many questions come with a picture.
- New area tiles on New game: Counting, Place value, Story problems, Time, Money, Measuring, Shapes and Fractions.
- 💡 Help during a question and "Show me how" after a miss. Help starts with pictures, moves to tricks, then the stacked method as the child gets better at that skill, and says what probably went wrong.
- School words everywhere: trade, unbundle, bundle and regroup. Show my work says "trade" and "regroup" above the boxes.
- Learn how is grouped by area with a grade on each lesson, and has 24 new lessons.
- "My skills" map on My progress and in the Parent area. Learning a new skill gives 5 ⭐.
- Set the clock: drag the long hand (the short hand follows like a real clock) or use the buttons. 3rd grade also moves the clock on for baking times.
- Coin purse: tap coins in to make an amount, or count up from the price to make change.
- Town jobs practise the child's own skills: School follows what they're learning, the Corner shop does money, the Bakery measures, sets the oven clock and cuts fair shares, the Library tells stories at their level, the Park counts and finds shapes, and the Farm has you open a box of 10 eggs when there aren't enough loose ones. Answers there count toward learning skills. Kindergarten keeps the simple adding jobs.

## 2026-11-21 (Community: tap to join)

- **Joining a friend is one tap.** Opening Community never connects or switches by itself any more. Each phone quietly offers its own visit and watches for friends nearby; when one is found, a bubble says "Maya is here. Join the visit?" with **Join** and **Not now**. The Friends panel lists every visit nearby with a Join button too.
- **Nothing resets while connecting.** Your person, buddies, the things in the rooms and the friends on screen stay put while a phone joins, retries or gets back in. Before, every step cleared the whole visit and hung up.
- **Joining keeps your things.** Your chalk lines are added to the friend's board instead of being wiped, your easel picture goes up for everyone if the host's easel is blank, things you moved in the rooms stay where you put them, and your person and buddies stay where they were.
- **Short drops don't end the visit.** If the link drops, friends stay on screen while the phone quietly reconnects for up to 15 seconds ("Reconnecting…"). If the host closes Community, friends carry on with a visit of their own instead of being thrown out.
- If two friends tap Join on each other at the same moment, one of them quietly joins the other.
- No more red "No phone is connected yet" while waiting for friends.
- Works with the current app (in-app update, no new APK, no protocol change).

## 2026-11-10 (UI review: nice-to-have items)

- The problem card shows "= ?" until you answer, then the answer, so the card never looks half done. The answer is no longer hidden on the page where a browser search could find it.
- Home: the coins, streak and stars bubbles now say what they count ("coins", "days in a row", "stars").
- PC: a thick blue ring shows which button the keyboard is on.

## 2026-11-10 (UI review: should-fix items)

- Small phones: the New game tiles put the sign above the word, so "Multiplication" fits, and two-across buttons like "🎨 Backgrounds" in the Shop use slightly smaller text.
- Each screen shows its name once (in the top bar), not twice.
- Buttons that just go somewhere (Friends, Tricky ones, Buddy home, Find a buddy) no longer borrow the +, −, ×, ÷ colors.
- Things you can't use yet look clear instead of broken: grey buttons are pale with a dashed edge and dark text, "Several phones" says "(Android only)", and Shop items you can't afford show a bigger price and "Need X more" in place of fading out.
- Tablets and PC: the play screens sit in the middle of the screen with bigger digits, answer boxes and number keys.
- Carry and borrow boxes are 44 px tall and the "carry" label is bigger, so they are easier to tap.

## 2026-11-10 (UI review: must-fix items)

- The 🔊 read-aloud button moved out of the problem card to the row above it (next to the coins), so it never covers a carry box in Show my work. It is also bigger (48 px).
- Easier-to-read colors: green, red, teal and orange buttons and text are a little darker, so white text on them is clear. Bright orange is now only for bars and dots. The colorblind colors got the same treatment.
- New game: the Start button is always at the bottom of the screen, and the screen remembers what you picked last time (game, tables, timer, word problems, worksheet and so on), so playing the same again is one tap.

## 2026-11-08 (mixer buddy has to be on the mixer)

- A buddy only runs the bakery mixer when it is hanging on the mixer. Standing next to it on the floor does nothing.

## 2026-11-08 (mixer buddy waits for the bowl)

- A buddy at the bakery mixer no longer grabs the bowl. It waits until you put the bowl on the mixer yourself, then mixes it a moment later.

## 2026-11-08 (real school books in the library)

- **The library's stories are now real books from Texas schools.** The 18 made-up stories on the library shelves are replaced with stories from the Texas Bluebonnet Learning readers (the state's K-5 reading program), with their real pictures: Kit, Kit's Cats, Sal's Fish Shop, Sam and the Duck and Max in the Mud (kindergarten); Where Is King?, Splash Dogs, The Fox and the Grapes, The Fox and the Crane, Big Cats, The Frog Jumping Contest and A Rainforest Ride (1st grade); The Hare and the Hedgehog, The Pancake and The Math Contest (2nd grade); and three chapter books: Alice's Adventures in Wonderland (3rd), Treasure Island (4th) and The Badlands Sleuth (5th).
- Picture books show the printed pages as an open book. Chapter books show the words as big text with the book's pictures. Read to me reads every page. A long book opens where you left off.
- The book shows its grade next to its title, and the last page credits the Texas Education Agency (the readers are free to share under Creative Commons BY-NC-SA 4.0).
- The secret bakery recipe books are still on the shelves, in the same places.
- No new APK needed; works with the in-app Update now (a bigger download than usual, about 17 MB of pictures).

## 2026-11-08 (buddy hangs off the mixer)

- **Put a buddy on the bakery mixer.** Drag one of your buddies up onto the stand mixer and it grabs the end of the mixer's arm and hangs there, swaying, with "I'll mix!". Put food in the bowl and it pulls the bowl under itself and runs the mixer, swinging back and forth while it whirrs ("Mixing! 🥄", then "All mixed! 👍"). Standing a buddy by the mixer still works too.
- No new APK needed; works with the in-app Update now.

## 2026-11-08 (people and buddies come alive in Community)

- **Same bodies as at home.** In Community your buddies look just like they do in the buddy home: Bluey is blue, the pup wears its crown, and people buddies (Mom, Dad, sisters...) and people avatars are whole drawn people instead of a face on a cartoon body. A friend's buddies come in their own colors and starting clothes.
- **Everyone moves like at home.** People and buddies breathe, people blink, they walk (with a little waddle) to wherever they're put instead of jumping, friends' moves glide too, waving makes them hop and wave an arm, and putting someone down makes them land with a squash. Things you move slide into place.
- **A buddy runs the bakery mixer.** Stand one of your buddies by the mixer and it says "I'll mix!". Put food in the bowl and, a moment after the last thing goes in, it pulls the bowl onto the mixer and mixes it, rocking along ("Mixing! 🥄", then "All mixed! 👍"). Tapping the mixer yourself still works.
- **Home:** your character and buddy breathe on the Home street; tap your character to make it hop.
- **One plan for animation:** docs/animation.md lists the moves every screen uses and what's next.
- No new APK needed; works with the in-app Update now. Animations stop when Animations is off in Settings.

## 2026-11-08 (buddies come along on visits)

- **You and your buddies come along when you visit a friend's home.** Walk into a friend's buddy home on a Community visit and you're standing just inside their front door, with the buddies you picked in **🐾 Bring** next to you. Never picked any? Your buddy comes along anyway.
- Your buddies look just like they do at home: same body colors, same clothes, people buddies with their hair and outfits.
- Drag yourself and your buddies anywhere in their home, even onto seats. Tap yourself and it says hi. Like everything else on a visit, it all goes back when you leave.
- Only on your phone for now (your friend's phone doesn't show you in their home). No new APK needed and no protocol change.

## 2026-11-08 (closes after 30 minutes in the background)

- **The app closes itself after 30 minutes in the background** on Android. If you switch away (or the screen turns off) and don't come back within 30 minutes, it hangs up any Nearby connection, leaves the Recents list and stops, so it can't keep the radio, sounds or timers going and drain the battery. Coming back within 30 minutes carries on where you left off.
- Players, coins and homes are saved as they change, so nothing is lost; only a round that was left half-way through starts over.
- If the phone is fully asleep it closes within a minute or so of waking up.
- PC/web is unchanged.
- **Needs the new APK** (small native change). No protocol or store version change; older phones still connect.

## 2026-11-08 (paint easel)

- **The easel in the School's Color corner works.** Tap it and it opens full screen. Paint with your finger on blank paper: 13 paint colors, thin, medium and thick brushes, **Rub out**, a **paint bucket** (Fill), **Undo** (takes back your own last line or fill) and **New** paper.
- **8 coloring pages:** house, flower, rocket, fish, cat, turkey, pumpkin and butterfly. Tap an area with the paint bucket to fill it, or paint over it; the black outlines always stay on top.
- **Color by number:** pick any page with Easy (3 + 4), Medium (12 − 5) or Hard (21 ÷ 3) sums (it starts at the level for the player's grade). Each area shows a sum; the answer is the number on the paint to use. **Check** says how many are left and makes the wrong ones flash red; get them all and "You did it!".
- **My pictures:** **Save** keeps a picture (up to 12 each). Open one again to keep painting, throw it away, or **Hang** it: it goes up as a framed picture on the wall of your buddy's home (drag it where you like; tap it and your buddy loves it).
- **Paint together:** on a Community visit everyone paints on the same paper and sees it live, and a friend who joins later sees the picture so far. The easel in the room shows what is on it.
- **Smoother, faster chalkboard:** each chalk line is now drawn as one smooth line instead of lots of little pieces, so a full board doesn't slow down.
- **Needs the new APK** (it adds a drawing library). Protocol v10, but older phones can still visit; they just paint on their own.

## 2026-11-08 (safer saving, steadier Nearby)

- **Saved players can't be wiped by an update.** Before an update changes the saved players, a copy is kept (the last 3). If the saved players ever fail to open, the app stops saving instead of saving an empty list over them, Home says to ask a grown-up, and the Parent area has a **Saved players** card with **Restore copy from (date)** (tap twice). The card only shows when there is a copy or a problem.
- **Steadier Nearby connections.** Once a phone has joined a host, it stops searching for other phones, and a host stops searching once a friend has joined (it looks again if everyone leaves). Searching uses the radio heavily and made connections slow and drop out. Applies to Community visits and games on several phones.
- New tests: upgrading saved players from every old version (1 to 13), and the backup and restore.
- Needs the new APK (small native change). No protocol or store version change; older phones still connect.

## 2026-11-08 (farm)

- **New Farm building**, the sixth on the street (after the park; the street scrolls a little further). Inside: a red barn with a hay loft and open doors, a silo, a hen house with nest boxes, an animal pen with a mud puddle, a duck pond, a vegetable patch, a windmill (tap to spin) and a tractor.
- **Farm animals:** horse, cow, cat, rooster, three hens, two chicks, pig, sheep, goat, turkey, two ducks, dog and a bunny. Drag them anywhere (several fingers at once, like the other buildings). **Tap an animal** and it hops and says "Moo!", "Oink oink!", "Cock-a-doodle-doo!" and so on in a bubble, out loud too when Sounds are on. Put the pig (or anyone) in the **mud** and it rolls about; put an animal in the **pond** and it bobs. The animals breathe gently.
- **Feed the animals:** drop hay, carrots, corn, lettuce or the apple on an animal and it says "Yum! ❤️" (the food goes back to where it grows).
- **Collect eggs:** drag eggs from the nest boxes into the egg basket; the basket counts them (🥚 3) and a new egg is back in the nest. Tap the basket to count out loud and empty it. The count is shared with friends on a visit.
- **Farm job: collect eggs.** Five farm stories at your grade ("The hens laid 4 eggs this morning and 3 more after lunch. Collect them all!"). Tap the hen house to put eggs in your basket: single eggs, boxes of 10 (1st grade up), crates of 100 (3rd grade up), trucks of 1000 (5th grade up). Single eggs line up in fives so they are easy to count. Tap one in the basket to put it back. A hint and a second try before the answer is shown. Kindergarten counts and adds only. Pays coins.
- **Needs the new APK on every phone** (protocol v9). A phone that hasn't updated is asked to update before it can visit the Community.

## 2026-11-08 (wide tablets)

- **Home fits a tablet on its side.** When the screen is wider than tall, the street scene sits on the left and Play, Daily, Friends, Learn how and the star level sit on the right, all on one screen with no scrolling.
- **Town and buildings keep their shape.** The street and the buildings (School, shop, bakery, library, park) are sized from the screen's height, like a phone, instead of being stretched sideways. On a wide tablet you now see nearly the whole street at once, and inside each building you see more of the room.
- **Buddy home keeps its shape too.** Doors, windows and furniture are no longer stretched wide and zoomed in; a wide tablet shows more of each room.
- Bottom tab bars and the School / Buddy home / Do the job buttons stay a comfortable size in the middle instead of running edge to edge. The Friends and Bring panels in Town are narrower too.
- Phones look exactly the same as before. No store or protocol change and no new APK needed.

## 2026-11-08 (school)

- **New School building** on the street, next to the corner shop. Inside: a big **chalkboard** you draw or write on with your finger (or several fingers at once), with white, yellow, pink, blue and orange chalk, an eraser and a Wipe button. A teacher's desk with a bell to ring, three pupils' desks with chairs, a number line and things to move around (pencils, books, ruler, scissors, backpack).
- **Shared chalkboard:** on a Community visit everyone draws on the same board and sees each other's lines appear live. A friend who joins later sees what is already on it.
- **Color corner:** an easel, a crayon table and kids' pictures on the wall, ready for coloring games later. Tap the easel: "Coloring games coming soon!"
- **School job:** "Teacher asks" sums at your grade (kindergarten only adds). The 🏫 School button on the street now walks you into the school, and **Learn how** is a button inside it.
- The **corner shop and its checkout job stay** as they were, so the street now has five buildings (it scrolls a little further).
- **Needs the new APK on every phone** (protocol v8). A phone that hasn't updated is asked to update before it can visit the Community.

## 2026-11-08 (park playground)

- **Play on the park things.** In the Park, drag yourself (or one of your buddies) onto a **swing** and you sit on it and swing. Drop yourself at the **slide** and you climb the ladder and slide down ("Wheee!"). Lift yourself into the **tree** to sit on a branch, or drop into the **pond** to swim. Drag yourself off to stop. Only one person fits on each swing.
- Works on a Nearby visit too: friends see you swinging, climbing and sliding. No new APK needed.

## 2026-11-08 (library books)

- **Read the library books.** Tap any book on the library shelves to open it. One big page at a time with large words and a picture, ◀ ▶ buttons to turn pages, and **🔊 Read to me** to hear the page. Dragging a book still moves it.
- **18 easy stories** for young readers (The Big Red Bus, Pip the Pup, Frog Can Hop, Ducks at the Pond, Ten Red Apples, My Rocket, Turtle Wins the Race and more), some with counting in them.
- **9 books hide secret bakery recipes.** They start like a story, then a "Shh!" page leads to a **Secret recipe** page that shows exactly what to put in the bakery bowl, then mix and bake. All 15 bakery recipes are hidden somewhere, three books in each bookcase.
- The open book on the reading rug is a short guide to the library.
- Reading is just on your own phone, so no store or protocol change and no new APK needed.

## 2026-11-08 (don't chase older phones)

- A host no longer gives way to a phone that hasn't updated yet. Older phones start over every 20-30 seconds and then join a host they find, so the updated phone stays the host and lets them come, instead of the two chasing each other.

## 2026-11-08 (stay the host)

- **Join or host, then stay.** Community and Several phones now work the same way: when you open them, the phone looks once for someone already hosting and joins them. If nobody is, it hosts and **stays the host**, with no more restarting every 20-30 seconds.
- **Two hosts become one.** If two phones open at the same moment and both end up hosting, they find each other and merge: the host nobody has joined yet gives way and joins the other one. A host that already has friends never gives way.
- **Several phones** no longer has Host and Join buttons: it joins a game nearby, or hosts one if there isn't one. You can still tap a game in the list while it's looking.
- Works with the current app, no new APK needed. Hosting phones put a short tag in their name so two hosts can agree which one gives way.

## 2026-11-08 (free people avatars)

- **12 free human avatars:** boys and girls, kids, teens and grown-ups, in all six skin tones and a mix of hair (Ava, Leo, Mia, Sam, Zoe, Max, Nia, Jay, Ivy, Ben, Rosa, Omar). They're drawn the same way as the people buddies, show up in the Shop's "Free avatars" row, and are also on the new-player picker. No coins needed, and they show in the Community and on visits like any other avatar. No store or protocol change.

## 2026-11-08 (later)

- **Several fingers at once in the Community buildings and street**, like the buddy home: hold something with one finger and slide the room along with another, carry two things at once, or hold a thing at the side of the screen to scroll that way. Works for your person, your buddies and every movable thing.

- **The mixer mixes.** Put the bowl on the pink stand mixer and tap the mixer (or the bowl): it whirrs, and after a moment the food turns into batter (the bowl fills with batter and says "Mixed!"). Only mixed batter bakes into a real treat; food that goes in the oven unmixed comes out as a **lumpy mess**. Adding more food after mixing means mixing again.
- **Friends' phones no longer undo your bowl.** When a phone joins a friend's visit, the things it changed in the last 10 minutes are put back the way it had them, instead of the friend's older room winning. While connected, each phone keeps up with every change, so a short drop in the connection doesn't bring back old things either.

- **Bakery bowl works the way Justin asked:** drop food on the bowl and it goes *into* the bowl (small icons on top of it) while the food itself goes straight back to its shelf to use again. The bowl keeps what's in it until it's baked or tapped to tip it out, and carrying the bowl carries it all. The big "Drop food in" and "Bake it in the oven" labels are gone; treat names are small.

- **Community things no longer reset by themselves.** A phone with no friends nearby keeps restarting its visit every 20-30 seconds to look for them, and each restart used to put everything in the buildings back on the shelves. Now the room stays as you left it, and a restarted visit starts from it. The bowl's hint is smaller ("Drop food in"), and once something is in the bowl it says "Bake it in the oven ➡️" (the oven is to the right, past the counter).

- **Bakery fixes after the first phone test:** ingredients now stay where you put them (no more springing back to the shelf); whatever sits on the bowl is in it, and carrying the bowl carries them along. They go back to their shelves only when they're used up in the oven or when you tap the bowl to tip it out. A wrong mix no longer gives a nice pudding: chocolate with the wrong things makes a **spaghetti chocolate mess** 🍝, other fruit and sweet mixes make **sticky fruit gloop**, and anything else is **weird gloop**. Salt with sweet things is always a wrong mix.

## 2026-11-08

**Bakery baking**
- In the Community **Bakery** you can now make your own treats. Drag ingredients (egg, milk, butter, strawberry, honey, salt, jam, chocolate, plus new flour, sugar, banana and apple on the wall shelf) onto the **mixing bowl** on the counter; each one springs back to its shelf and shows up above the bowl. Slide the bowl into the oven, turn the oven on, and after a few seconds out comes a treat: cakes, cookies, pies, bread, pancakes, waffles, cupcakes, croissants, pretzels, custard or fudge, depending on what you put in (flour plus butter and sugar makes cookies, add chocolate for chocolate chip). Anything else gives a yummy pudding. The treat sits on the rack with its name; tap it to eat it. Tap the bowl to tip it out and start again.
- Works on a visit: everyone sees the same bowl and treats, and anyone can add to the bowl. No protocol change (it uses the same shared pieces and switches as the oven), so phones on an older version still connect.

## 2026-11-07

**Community (the town)**
- New **Community** area: a street with a Corner shop, Bakery, Library and Park, each with a short daily job that pays coins or buddy hearts, plus a School that links to the lessons (#39).
- Community is now a **full-screen, side-view street** with doors into drawn building interiors: bakery counter and oven, shop shelves and fridge, library bookcases, park pond and tree. The street scrolls sideways like the buddy home (#44, this round).
- **Visiting friends over Nearby (up to 8 phones):** everyone in the same building stands in the same room as their character, and everyone moves their own character live (#42, #43, #44; protocol v5 and v6).
- Opening Community **connects by itself**: it joins a visit someone is already hosting, otherwise it hosts one. No Host/Join buttons.
- **Bring your buddies** (choose any of the ones you own, up to 3, from the 🐾 Bring button; nobody comes until you pick) and **wear an accessory** (hats, glasses); friends see them. You can only move your own person and buddies, never other players'.
- Money jobs are interactive: in the **Shop and Bakery** a customer pays, "Give back: ?" shows what's owed, and you tap green US dollar bills ($1, $5, $10, $20, plus $50 and $100 for older grades; no $2, no coins) onto the counter until it's the right change. Wrong answers get a gentle hint (count up for little ones, subtract for bigger kids) and a second try; kindergarten keeps the simpler add-it-up questions.
- **Bigger, hands-on buildings:** the Shop, Bakery and Library are now 3 screens long and the Park 3.4. Over 100 things can be picked up and moved, and they drop onto the shelf or counter under them. In the **Shop** you move cans, snacks, fruit and drinks between the shelves, the fridge (tap to open it), the fruit stand and the till (tap it: Ka-ching!). The **Bakery** has a mixer that whirrs when tapped, and an oven you tap on: put batter or dough inside and it bakes into a cake, cupcake or bread. In the **Library** you move books between three bookcases, there's a reading corner with a lamp, and a **computer corner** where each screen shows a quick math question (tap to see the answer, tap again for a new one). The **Park** has swings you push, a slide, a sandbox, a duck pond, a tree with apples and a squirrel, a picnic blanket, a ball, a dog, and a kite, balloon and butterfly that stay up in the sky.
- On a visit, anyone can move the things in a building and every phone sees it; the oven, mixer, swings, lamp, fridge and till are shared too.
- **Visit a friend's buddy home:** on a visit, open 👫 Friends and tap a friend's home. Their phone sends it over Nearby and you can look around every room and move things to play. Nothing you move is saved, on your phone or theirs.
- Customers pay like real people: the smallest single bill that covers the price (like $10 for $8, never $20), or the fewest bills that cover it (like $10 + $5), never exactly the price and never an extra bill they didn't need. The bubble says what it adds up to ("That's $15").
- The Community street now has the bottom tab bar (Home, Buddy, Town, Shop, Me), so you can always get back out of it.
- Jobs always pay something: the first play of the day pays full (2 coins per right answer, or hearts for your buddy at the Park) plus a bonus of 5 coins or 2 hearts; playing again the same day pays 1 coin per right answer as practice.

**Buddy home**
- Buy **extra rooms** with coins: Backyard, Study, Bedroom 2, Bedroom 3, Garage (#41).
- Socks and shoes on people no longer show a bare leg poking out (#38).

**Content**
- New **backgrounds** (including red ones), **Stitch and Bluey toys** for the buddy home, and **holiday-themed cards** (#40).
- Kindergarten **daily challenge is addition only**; Hard is double-digit addition (#37).

**Under the hood**
- Nearby protocol is now v7 (v4 phones can still play matches; homes need v7 on both phones). Profile store is v13.
